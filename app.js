// Pictogram library: lists every entry in pictograms/manifest.json, plays its
// Lottie on hover (or focus / tap) and offers the JSON as a download.
(() => {
  const BASE = "pictograms/";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const grid = document.getElementById("grid");
  const tpl = document.getElementById("card-tpl");
  const q = document.getElementById("q");
  const filtersEl = document.getElementById("filters");
  const countEl = document.getElementById("count");
  const emptyEl = document.getElementById("empty");

  let items = [];
  let category = "Tümü";
  const textCache = new Map(); // file -> Promise<string>

  const getText = (file) => {
    if (!textCache.has(file)) {
      textCache.set(file, fetch(BASE + file).then((r) => {
        if (!r.ok) throw new Error(r.status + " " + file);
        return r.text();
      }));
    }
    return textCache.get(file);
  };

  // Load the animation only when the card scrolls into view.
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      loadAnim(e.target);
    }
  }, { rootMargin: "200px" });

  async function loadAnim(card) {
    const item = card._item;
    try {
      const text = await getText(item.file);
      const anim = lottie.loadAnimation({
        container: card.querySelector(".anim"),
        renderer: "svg",
        loop: false,
        autoplay: false,
        animationData: JSON.parse(text), // fresh copy per card: lottie mutates its data
      });
      // At rest, show the final frame (= the original pictogram).
      anim.addEventListener("DOMLoaded", () => anim.goToAndStop(anim.totalFrames - 1, true));
      card._anim = anim;
    } catch (err) {
      card.querySelector(".anim").textContent = "Yüklenemedi";
      console.error(err);
    }
  }

  function play(card) {
    const a = card._anim;
    if (!a || reduceMotion) return;
    if (a.isPaused || a.currentFrame >= a.totalFrames - 1) a.goToAndPlay(0, true);
  }

  // When the site runs as a claude.ai artifact, downloads go through its
  // "downloads" capability; everywhere else a normal <a download> link is used.
  let claudeDownloads = null;
  const getClaudeDownloads = () => {
    if (!claudeDownloads && window.claude?.use) claudeDownloads = window.claude.use("downloads").catch(() => null);
    return claudeDownloads || Promise.resolve(null);
  };
  getClaudeDownloads(); // start early where available

  async function saveFile(filename, text) {
    const api = await getClaudeDownloads();
    if (api) {
      await api.save({ filename, data: text });
      return;
    }
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function download(item, btn) {
    const label = btn.textContent;
    try {
      await saveFile(item.id + ".json", await getText(item.file));
      btn.textContent = "İndirildi";
    } catch (err) {
      btn.textContent = err && err.code === "declined" ? "İptal" : "Hata";
      console.error(err);
    }
    setTimeout(() => (btn.textContent = label), 1500);
  }

  function makeCard(item) {
    const card = tpl.content.firstElementChild.cloneNode(true);
    card._item = item;
    card.dataset.id = item.id;
    card.querySelector(".name").textContent = item.name;
    card.querySelector(".name").title = item.name;
    card.querySelector(".stage .sr").textContent = item.name + " animasyonunu oynat";
    card.querySelector(".tag").hidden = !item.placeholder;
    const dl = card.querySelector(".dl");
    dl.setAttribute("aria-label", item.name + " Lottie JSON indir");
    dl.addEventListener("click", () => download(item, dl));
    card.addEventListener("mouseenter", () => play(card));
    card.querySelector(".stage").addEventListener("click", () => play(card)); // tap / keyboard
    io.observe(card);
    return card;
  }

  // Lower-case, drop Turkish/other accents and treat "-" "_" as spaces,
  // so "yilbasi" finds "Yılbaşı" and "thumbs up" finds "thumbs-up".
  const fold = (s) => String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  const haystack = (it) => it._search ??= fold([it.name, it.id, it.category, ...(it.tags || [])].join(" "));

  function render() {
    const term = fold(q.value);
    let shown = 0;
    for (const card of grid.children) {
      const it = card._item;
      const ok = (category === "Tümü" || it.category === category) &&
        (!term || haystack(it).includes(term));
      card.hidden = !ok;
      if (ok) shown++;
    }
    countEl.textContent = `${shown} / ${items.length} pictogram`;
    emptyEl.hidden = shown > 0;
  }

  function renderFilters() {
    const cats = ["Tümü", ...new Set(items.map((i) => i.category).filter(Boolean))];
    filtersEl.replaceChildren(...cats.map((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = c;
      b.setAttribute("aria-pressed", String(c === category));
      b.addEventListener("click", () => {
        category = c;
        for (const x of filtersEl.children) x.setAttribute("aria-pressed", String(x === b));
        render();
      });
      return b;
    }));
    filtersEl.hidden = cats.length < 3; // only "Tümü" + one category: no need for filters
  }

  q.addEventListener("input", render);

  fetch(BASE + "manifest.json")
    .then((r) => r.json())
    .then((data) => {
      items = data.pictograms || [];
      grid.replaceChildren(...items.map(makeCard));
      renderFilters();
      render();
    })
    .catch((err) => {
      document.getElementById("error").hidden = false;
      console.error(err);
    });
})();
