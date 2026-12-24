(() => {
  // Discord usuwa window.localStorage po starcie, więc łapiemy je od razu.
  const store = window.localStorage;
  const DEF = { effect: "off", count: 150, wall: "", accent: "#c9b6ff", text: "#ffffff", tint: "#141624", glass: true, alpha: 0.45, radius: 24, gap: 6, blur: 14, dim: 0.2, css: "", preset: "Zorza", eco: false, compact: false, streamer: false, size: 16 };
  const cfg = { ...DEF };
  try { Object.assign(cfg, JSON.parse(store.getItem("mycord") || "{}")); } catch {}
  const save = () => { try { store.setItem("mycord", JSON.stringify(cfg)); } catch { alert("Za mało miejsca, wybierz mniejszy obraz"); } };
  const EFFECTS = { off: "Wyłączony", snieg: "Śnieg", deszcz: "Deszcz", serca: "Serca", liscie: "Liście", gwiazdy: "Gwiazdy" };
  const WALL = {
    Zorza: "radial-gradient(60% 70% at 15% 10%,#7c5cff,transparent),radial-gradient(50% 60% at 90% 20%,#ff7eb6,transparent),radial-gradient(70% 60% at 70% 100%,#1fb6a6,transparent),linear-gradient(#15132e,#15132e)",
    Zmierzch: "radial-gradient(60% 60% at 80% 0%,#a3a7c4,transparent),radial-gradient(50% 60% at 25% 20%,#8a4f55,transparent),radial-gradient(60% 70% at 0% 100%,#3d3773,transparent),linear-gradient(#12152a,#12152a)",
    Ocean: "radial-gradient(70% 70% at 80% 80%,#0a84a8,transparent),radial-gradient(60% 60% at 10% 0%,#2b59c3,transparent),linear-gradient(#07172b,#07172b)",
    Zachód: "radial-gradient(80% 70% at 50% 100%,#ff9a62,transparent),radial-gradient(60% 60% at 10% 30%,#b8467a,transparent),linear-gradient(#261438,#261438)",
  };
  const GLYPH = { deszcz: "|", serca: "♥", liscie: "🍂", gwiazdy: "✦" };
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  document.addEventListener("DOMContentLoaded", () => {
    const style = el("style");
    const canvas = el("canvas", { id: "mc-fx" });
    const body = el("div", { id: "mc-body" });
    const tabs = el("nav", { id: "mc-tabs" });
    const panel = el("div", { id: "mc-panel", hidden: true }, tabs, body);
    const dot = el("button", { id: "mc-dot", textContent: "✦", title: "Ustawienia MyCord (Ctrl+Shift+M)" });
    let timer = 0;
    const parts = [];

    let apply = () => {
      const a = cfg.accent, hex = Math.round(cfg.alpha * 255).toString(16).padStart(2, "0"), shade = `rgba(0,0,0,${cfg.dim})`;
      const bg = cfg.wall ? `url("${cfg.wall}")` : WALL[cfg.preset] || WALL.Zorza;
      const glass = `
        body{background:linear-gradient(${shade},${shade}),${bg}!important;background-size:cover!important;background-position:center!important}
        #app-mount,[class*="appMount"],[class*="app_"],[class*="bg_"],[class*="layers_"],[class*="layer_"],[class*="base_"],[class*="content_"],[class*="container_"],[class*="chat_"],[class*="chatContent_"],[class*="page_"],[class*="members_"],[class*="scroller_"],[class*="form_"]{background:transparent!important}
        nav[class*="guilds"],[class*="sidebarList"],main[class*="chatContent"],[class*="membersWrap"],section[class*="panels"]{background:${cfg.tint}${hex}!important;border:1px solid #ffffff26;border-radius:${cfg.radius}px!important;margin:${cfg.gap}px;overflow:hidden;${cfg.eco ? "" : "backdrop-filter:blur(28px) saturate(1.4)"}}
        [class*="message_"]{border-radius:14px}[class*="message_"]:hover{background:#ffffff12!important}
        :root,.theme-dark{--text-normal:${cfg.text}!important;--text-default:${cfg.text}!important}`;
      style.textContent = `
        :root,.theme-dark{--brand-500:${a}!important;--brand-experiment:${a}!important}
        ${cfg.glass ? glass : ""}
        html{font-size:${(cfg.size / 16) * 62.5}%!important}
        ${cfg.compact ? '[class*="message_"]{padding-top:0!important;padding-bottom:0!important;margin-top:2px!important;min-height:0!important}' : ""}
        ${cfg.streamer ? '[class*="username_"],[class*="nameTag_"],[class*="name__"]{filter:blur(5px)}' : ""}
        #mc-fx{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999}
        #mc-dot{position:fixed;right:4px;bottom:4px;z-index:10001;width:20px;height:20px;padding:0;border:0;border-radius:50%;background:${a};color:#14172a;opacity:.15;cursor:pointer}
        #mc-dot:hover{opacity:1}
        #mc-panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;width:min(560px,92vw);height:min(460px,86vh);display:flex;border-radius:22px;overflow:hidden;background:#181a2af5;border:1px solid #ffffff26;box-shadow:0 24px 70px #000a;color:#fff;font:13px "Segoe UI",system-ui,sans-serif}
        #mc-panel[hidden]{display:none}
        #mc-tabs{width:130px;padding:14px 10px;background:#ffffff0a;display:flex;flex-direction:column;gap:4px}
        #mc-body{flex:1;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:12px}
        #mc-body>*{flex-shrink:0}
        #mc-panel button,#mc-panel select,#mc-panel textarea,#mc-panel input[type=text]{background:#ffffff12;color:#fff;border:1px solid #ffffff1f;border-radius:12px;padding:8px 10px;font:inherit;cursor:pointer}
        #mc-panel button.on,#mc-panel button.main{background:${a};color:#14172a}
        #mc-panel option{background:#181a2a}
        #mc-panel label{display:flex;justify-content:space-between;align-items:center;gap:12px}
        #mc-panel input{accent-color:${a}}`;
    };

    const set = (key, value) => { cfg[key] = value; save(); apply(); run(); };
    const row = (name, input) => el("label", {}, el("span", { textContent: name }), input);
    const input = (name, key, type, extra = {}) => {
      const i = el("input", { type, ...extra });
      if (type === "checkbox") i.checked = cfg[key]; else i.value = cfg[key];
      i.oninput = () => set(key, type === "checkbox" ? i.checked : i.value);
      return row(name, i);
    };
    const btn = (text, onclick, className = "") => el("button", { textContent: text, onclick, className });

    const pages = {
      Mody() {
        const V = typeof Vencord !== "undefined" ? Vencord : window.Vencord;
        if (!V) return [el("div", { textContent: "Vencord jeszcze się nie załadował." })];
        const list = el("div");
        const search = el("input", { type: "text", placeholder: "Szukaj moda…" });
        const draw = () => list.replaceChildren(...Object.values(V.Plugins.plugins)
          .filter(p => !p.hidden && p.name.toLowerCase().includes(search.value.toLowerCase()))
          .sort((x, y) => x.name.localeCompare(y.name))
          .map(p => {
            const box = el("input", { type: "checkbox", checked: p.required || !!V.Settings.plugins[p.name]?.enabled, disabled: !!p.required });
            box.onchange = () => (V.Settings.plugins[p.name].enabled = box.checked);
            const r = row(p.name, box);
            r.title = p.description || "";
            r.style.padding = "6px 0";
            return r;
          }));
        search.oninput = draw;
        draw();
        return [search, btn("Zastosuj zmiany (przeładuj)", () => location.reload(), "main"), list];
      },
      Motyw: () => [
        input("Szklany motyw", "glass", "checkbox"),
        input("Kolor akcentu", "accent", "color"),
        input("Kolor tekstu", "text", "color"),
        input("Kolor paneli", "tint", "color"),
        input("Krycie paneli", "alpha", "range", { min: 0.1, max: 1, step: 0.05 }),
        input("Zaokrąglenie", "radius", "range", { min: 0, max: 30 }),
        input("Odstępy", "gap", "range", { min: 0, max: 14 }),
        input("Własny CSS", "css", "text", { placeholder: "np. * { font-family: serif }" }),
        btn("Przywróć domyślne", () => { Object.assign(cfg, DEF); save(); apply(); run(); show("Motyw"); }),
      ],
      Tło() {
        const file = el("input", { type: "file", accept: "image/*" });
        file.onchange = async () => {
          if (!file.files[0]) return;
          const img = await createImageBitmap(file.files[0]);
          const k = Math.min(1, 1600 / img.width);
          const c = el("canvas", { width: img.width * k, height: img.height * k });
          const g = c.getContext("2d");
          g.filter = `blur(${cfg.blur}px)`;
          g.drawImage(img, -40, -40, c.width + 80, c.height + 80);
          img.close();
          set("wall", c.toDataURL("image/jpeg", 0.8));
        };
        return [input("Rozmycie (ustaw przed wyborem)", "blur", "range", { min: 0, max: 40 }), row("Zdjęcie", file),
          input("Przyciemnienie", "dim", "range", { min: 0, max: 0.8, step: 0.05 }), btn("Usuń zdjęcie", () => set("wall", "")), ...Object.keys(WALL).map(n => btn(n, () => { cfg.wall = ""; set("preset", n); }))];
      },
      Wydajność() {
        const m = performance.memory;
        return [input("Tryb oszczędny (bez rozmycia i efektów)", "eco", "checkbox"), input("Widok kompaktowy", "compact", "checkbox"),
          input("Tryb streamera", "streamer", "checkbox"), input("Rozmiar tekstu", "size", "range", { min: 12, max: 20 }),
          el("div", { textContent: m ? `Pamięć JS: ${(m.usedJSHeapSize / 1048576).toFixed(0)} MB (całość sprawdź w Menedżerze zadań)` : "Pamięć sprawdź w Menedżerze zadań" })];
      },
      Efekty() {
        const s = el("select");
        for (const k in EFFECTS) s.add(new Option(EFFECTS[k], k));
        s.value = cfg.effect;
        s.onchange = () => set("effect", s.value);
        return [row("Efekt", s), input("Ilość", "count", "range", { min: 20, max: 400 })];
      },
    };
    // style.textContent dopisuje własny CSS użytkownika na końcu
    const base = apply;
    const applyAll = () => { base(); style.textContent += cfg.css; };
    const show = name => {
      body.replaceChildren(...pages[name]());
      for (const b of tabs.children) b.className = b.textContent === name ? "on" : "";
    };
    for (const name in pages) tabs.append(btn(name, () => show(name)));

    const ctx = canvas.getContext("2d");
    const draw = () => {
      if (canvas.width !== innerWidth || canvas.height !== innerHeight) { canvas.width = innerWidth; canvas.height = innerHeight; }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      while (parts.length < cfg.count) parts.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, s: 8 + Math.random() * 12, p: Math.random() * 6 });
      parts.length = +cfg.count;
      const rain = cfg.effect === "deszcz";
      ctx.fillStyle = { serca: "#ff6b8a", deszcz: "#8ab4ff", gwiazdy: "#ffe27a" }[cfg.effect] || "#fff";
      for (const f of parts) {
        f.y += (f.s / 10) * (rain ? 16 : 2);
        if (!rain) f.x += Math.sin((f.p += 0.04));
        if (f.y > innerHeight) { f.y = -20; f.x = Math.random() * innerWidth; }
        ctx.globalAlpha = f.s / 28;
        if (cfg.effect === "snieg") { ctx.beginPath(); ctx.arc(f.x, f.y, f.s / 7, 0, 7); ctx.fill(); }
        else { ctx.font = `${f.s}px sans-serif`; ctx.fillText(GLYPH[cfg.effect], f.x, f.y); }
      }
    };
    function run() {
      const on = cfg.effect !== "off" && !cfg.eco && !document.hidden;
      canvas.style.display = on ? "block" : "none";
      if (on && !timer) timer = setInterval(draw, 33);
      if (!on) { clearInterval(timer); timer = 0; parts.length = 0; canvas.width = canvas.height = 0; }
    }
    const toggle = () => { panel.hidden = !panel.hidden; if (!panel.hidden) show("Mody"); };
    dot.onclick = toggle;
    addEventListener("keydown", e => {
      if (e.ctrlKey && e.shiftKey && e.code === "KeyM") toggle();
      if (e.key === "Escape") panel.hidden = true;
    });
    document.addEventListener("visibilitychange", run);
    document.head.append(style);
    document.body.append(canvas, panel, dot);
    apply = applyAll;
    apply();
    run();
  });
})();
