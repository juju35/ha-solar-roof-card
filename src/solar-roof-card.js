/**
 * solar-roof-card / solar-roof-mini-card: the solar panels, panel by panel. Each micro-inverter, optimiser or string as a
 * cell coloured by its production, grouped by string; a shaded or silent panel flagged, with since when.
 * https://github.com/juju35/ha-solar-roof-card
 */

const SR_ICONS = { ok: "mdi:solar-panel-large", alert: "mdi:solar-panel-large", night: "mdi:weather-night", none: "mdi:solar-panel-large" };
// One loop of the banner's animations (s): the sun's rays turn by one step, a glint sweeps over the panels.
const SR_LOOP = 3;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: a tiled roof seen up close with its ten panels, 230 × 80 (x 200 to 430), drawn from the
// banner's right edge and fading in after the text. The panels to check are red (as many tenths as there are panels to
// check, at least one). While the panels produce, the sun's rays turn, a glint sweeps over them and sparkles twinkle. The
// picture's night (`night`: the dark theme) darkens the sky, the roof and the panels; the real night (`moon`: the sun set)
// puts the moon in place of the sun. No ids, so that two cards on a page never share one.
const srScene = ({ night, moon, bad, producing, animate }) => {
  const k = (day, dark) => (night ? dark : day);
  const loop = animate && producing;
  // The panels to check: from the middle of the lower row, so that one alone shows at a glance.
  const order = [7, 6, 8, 2, 5, 9, 1, 3, 0, 4];
  const flagged = new Set(order.slice(0, bad));
  const line = k("#cfe0ff", "#5b7fc0");
  const panels = Array.from({ length: 10 }, (_, i) => {
    const col = i % 5;
    const x = (i < 5 ? 304 : 291) + col * 24;
    const y = i < 5 ? 22 : 44;
    const shape = `M${x} ${y}h22l-12 20h-22Z`;
    if (flagged.has(i))
      return `<path class="check" d="${shape}" fill="${k("#ef4b55", "#d8434d")}" stroke="#ffd0d2" stroke-width="1.1"/><text x="${x + 5}" y="${y + 14}" text-anchor="middle" font-size="12" font-weight="700" font-family="Roboto, Arial, sans-serif" fill="#fff">!</text>`;
    const glint = loop ? `<path d="${shape}" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;.45;0;0" keyTimes="0;.12;.3;1" dur="${SR_LOOP}s" begin="${(-SR_LOOP + col * 0.25 + (i < 5 ? 0.12 : 0)).toFixed(2)}s" repeatCount="indefinite"/></path>` : "";
    return `<path d="${shape}" fill="${k("#1f5cc4", "#16387a")}" stroke="${line}" stroke-width="1.1"/><path d="M${x + 11} ${y}l-12 20M${x - 6} ${y + 10}h22" stroke="${line}" stroke-width=".6"/>${glint}`;
  }).join("");
  const sparkles = producing
    ? [[318, 30, 0.8], [392, 24, 0.9], [372, 56, 0.7]]
        .map(([x, y, z], i) => `<path transform="translate(${x} ${y}) scale(${z})" d="M0 -5q.8 4.2 5 5q-4.2 .8 -5 5q-.8 -4.2 -5 -5q4.2 -.8 5 -5" fill="#ffd257">${loop ? `<animate attributeName="opacity" values="1;.1;1" dur="${SR_LOOP}s" begin="-${i}s" repeatCount="indefinite"/>` : ""}</path>`)
        .join("")
    : "";
  const spin = loop ? `<animateTransform attributeName="transform" type="rotate" from="0 222 16" to="45 222 16" dur="${SR_LOOP}s" repeatCount="indefinite"/>` : "";
  const rays = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M222 5v-3.5" transform="rotate(${i * 45} 222 16)"/>`).join("");
  const sky = moon
    ? `<circle cx="222" cy="16" r="19.5" fill="${k("#7f9cc8", "#dfe8ff")}" opacity="${k(".32", ".14")}"/><circle cx="222" cy="16" r="6.5" fill="${k("#fffbe8", "#f1ecd2")}"/><g fill="#d6cfae" opacity=".8"><circle cx="220" cy="14.5" r="1.5"/><circle cx="224.2" cy="18.4" r="1.9"/></g>`
    : `<circle cx="222" cy="16" r="19.5" fill="#ffdf70" opacity=".28"/><circle cx="222" cy="16" r="7.5" fill="#ffb400"/><g stroke="#ffb400" stroke-width="1.8" stroke-linecap="round">${rays}${spin}</g>`;
  const stars = night ? [[208, 40], [236, 34], [250, 8], [276, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#fff" opacity=".8"/>`).join("") : "";
  // The rows of tiles, following the slope.
  const tiles = [18, 24, 30, 36, 42, 48, 54, 60, 66].map((y) => `M${(282 - (38 * (y - 12)) / 62).toFixed(1)} ${y}H430`).join("");
  return `${stars}${sky}<g transform="translate(258 24) scale(0.6)"><g fill="${k("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${k("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${k("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><rect x="262" y="70" width="168" height="10" fill="${k("#f1e5d2", "#424d61")}"/>
    <path d="M282 12H430V74H244Z" fill="${k("#c9633c", "#6b3629")}"/><path d="${tiles}" stroke="${k("#8f3a1c", "#3d1c14")}" stroke-width="1" opacity=".35"/>
    <rect x="300" y="4" width="14" height="18" fill="${k("#c96f4b", "#6b4a45")}"/><rect x="297" y="2" width="20" height="4" fill="${k("#8b98a8", "#59616c")}" rx="1"/><path d="M282 12H430" stroke="${k("#e58a63", "#8c4c3a")}" stroke-width="2"/><rect x="242" y="73" width="188" height="4" fill="${k("#fff", "#4a5568")}"/>
    ${panels}${sparkles}`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".room")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const srTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const srPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? srTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (srTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class SolarRoofCard extends RcCard {
  static tag = "solar-roof-card";
  static i18n = SR_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, show_alerts: true, show_tiles: true, animations: true, threshold: 50 };

  // The panels are found by the card: nothing to set.
  static getStubConfig() {
    return {};
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback?.();
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _fmt(v, digits) {
    try {
      return srIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  // A share (0–1) as a percentage, the way the language writes it.
  _pct(v) {
    try {
      return srIntl(Intl.NumberFormat, this._lang(), { style: "percent", maximumFractionDigits: 0 }).format(v);
    } catch {
      return `${Math.round(v * 100)} %`;
    }
  }

  _watts(v) {
    if (v == null) return "—";
    return v >= 1000 ? `${this._fmt(v / 1000, 2)} kW` : `${this._fmt(v, 0)} W`;
  }

  _hm(t) {
    try {
      return srIntl(Intl.DateTimeFormat, this._lang(), { hour: "numeric", minute: "2-digit" }).format(new Date(t));
    } catch {
      return new Date(t).toTimeString().slice(0, 5);
    }
  }

  // The panels, their states and the totals.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const panels = rcMemo((this._memo ||= {}), "panels", [c.panels, c.exclude, h.entities, h.devices], () => srPanels(h, c.panels, c.exclude));
    const threshold = Math.min(95, Math.max(5, Number(c.threshold) || 50));
    const a = srAssess(h, panels, threshold);
    const state = !panels.length ? "none" : a.night ? "night" : a.issues.length ? "alert" : "ok";
    const energySt = c.energy ? h.states[c.energy] : undefined;
    const e = Number(energySt?.state);
    const unitE = energySt?.attributes?.unit_of_measurement || "kWh";
    return {
      ...a,
      none: state === "none",
      state,
      name: c.title || this._t("title"),
      count: panels.length,
      peak: Number(c.peak_power) || null,
      energy: energySt && Number.isFinite(e) ? (/^Wh$/i.test(unitE) ? e / 1000 : e) : null,
      energyId: c.energy || null,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone (a light theme keeps the
  // day picture after sunset).
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _status(m) {
    return m.state === "alert" ? this._t("st_alert", { n: m.issues.length }) : this._t(`st_${m.state}`);
  }

  // The illustrated header: the badge (the state's icon, in the state's colour), the title and `sub` on the sky at
  // the left, the roof and its panels at the right, a 10 px grass strip edge to edge. `ring`: the mini card's share
  // of panels in line, around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const bad = m.issues?.length ? Math.max(1, Math.round((m.issues.length / m.count) * 10)) : 0;
    const scene = srScene({ night, moon: m.state === "night", bad, producing: m.state === "ok" || m.state === "alert", animate: this._animate() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="${SR_ICONS[m.state]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see srPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      srPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
    fitScene(this.shadowRoot, ".head :is(.title, .subt, .bpill, .r, .strip i)", 0.55);
  }

  // One cell per panel: its label and power, coloured by its share of the strongest panel; low: pale red ringed in red,
  // silent: red.
  _cell(p) {
    const title = [p.name, p.orientation, p.w != null ? this._watts(p.w) : this._t("silent"), p.state === "low" ? this._t("low") : ""].filter(Boolean).join(" · ");
    const value = p.w == null ? "—" : p.w >= 1000 ? `${this._fmt(p.w / 1000, 1)}<small> kW</small>` : `${this._fmt(p.w, 0)}<small> W</small>`;
    return `<button class="pc l${p.level} ${p.state}" data-id="${rcEsc(p.id)}" title="${rcEsc(title)}"><span class="pl">${rcEsc(p.label)}</span><span class="pv">${value}</span></button>`;
  }

  _grid(m) {
    return `<div class="box grid2">${m.strings
      .map(
        (s) =>
          `<div class="sh"><span>${rcEsc(s.name || this._t("panels_group"))}</span><span>${rcEsc(this._watts(s.w))}</span></div><div class="cells">${s.cells.map((p) => this._cell(p)).join("")}</div>`,
      )
      .join("")}</div>`;
  }

  // What to check: each low panel at its share of its neighbours, each silent one, since when.
  _alerts(m) {
    if (this._config.show_alerts === false || !m.issues.length) return "";
    const msg = m.issues
      .map((p) =>
        p.state === "low"
          ? `${this._t("low_msg", { p: `<b>${rcEsc(p.label)}</b>`, n: this._pct(p.ratio || 0), t: p.since ? this._hm(p.since) : "—" })} (${rcEsc(this._t("shade"))})`
          : this._t("silent_msg", { p: `<b>${rcEsc(p.label)}</b>`, t: p.since ? this._hm(p.since) : "—" }),
      )
      .join(" · ");
    return `<div class="box alert" role="alert"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z"/></svg><span>${msg}</span></div>`;
  }

  _tileRow(m) {
    if (this._config.show_tiles === false) return "";
    const tile = (label, value, sub, id, cls = "") =>
      `<button class="xt${cls}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="xl">${rcEsc(this._t(label))}</span><span class="xv">${rcEsc(value)}</span>${sub ? `<span class="xs">${rcEsc(sub)}</span>` : ""}</button>`;
    const now = tile("t_now", this._watts(m.total), m.peak ? this._t("of_peak", { v: m.peak >= 1000 ? `${this._fmt(m.peak / 1000, 2)} kWp` : `${this._fmt(m.peak, 0)} Wp` }) : "");
    const second = m.energy != null ? tile("t_today", `${this._fmt(m.energy, 1)} kWh`, "", m.energyId) : tile("t_panels", String(m.count), "");
    const kinds = [...new Set(m.issues.map((p) => this._t(p.state === "low" ? "low" : "silent")))].join(" · ");
    const check = tile("t_check", m.issues.length ? m.issues.map((p) => p.label).join(", ") : this._t("t_none"), kinds, "", m.issues.length ? " bad" : "");
    return `<div class="tiles">${now}${second}${check}</div>`;
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [m.state, m.cells.map((p) => [p.w, p.state, p.since]), m.total, m.energy, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = !m.none && c.show_subtitle !== false ? `<div class="subt">${rcEsc(this._t("sub_now", { p: this._watts(m.total), n: m.count }))}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, sub, "", m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${SR_ICONS[m.state]}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${sub}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none) {
      if (this._paint("none", `${head}<div class="box empty">${rcEsc(this._t("no_panels"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    const night = m.state === "night" && c.show_alerts !== false ? `<div class="box calm">${rcEsc(this._t("night_msg"))}</div>` : "";
    if (this._paint(m.state, head + this._grid(m) + this._alerts(m) + night + this._tileRow(m), "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll(".pc[data-id], .xt[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
  }

  static styles = `
    :host { --sr-l0: rgba(127,127,127,.18); --sr-l1: #ffe3a3; --sr-l2: #ffc94d; --sr-l3: #ffa94d; --sr-l4: #f08c00;
            --sr-low: #f6cfcf; --sr-silent: #e5484d; --sr-ink: #3d2a00; }
    ha-card.dk { --sr-l1: #4a3d1f; --sr-l2: #7a5a1c; --sr-l3: #b07818; --sr-l4: #e08a18; --sr-low: #522a2e; --sr-silent: #b3261e; --sr-ink: #fff6e6; }
    ha-card.lvl-ok { --c: #1c7ed6; }
    ha-card.lvl-alert { --c: #e8590c; }
    ha-card.lvl-night, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { margin-top: 10px; border-radius: 12px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .empty, .calm { font-size: 13px; color: var(--secondary-text-color); }
    .grid2 { display: flex; flex-direction: column; gap: 8px; }
    .sh { display: flex; justify-content: space-between; gap: 8px; font-size: 13px; color: var(--secondary-text-color); }
    .sh span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cells { display: grid; grid-template-columns: repeat(auto-fill, minmax(56px, 1fr)); gap: 6px; }
    .pc { all: unset; box-sizing: border-box; cursor: pointer; min-width: 0; border-radius: 10px; padding: 7px 8px; display: flex; flex-direction: column; gap: 1px;
          background: var(--sr-l0); color: var(--primary-text-color); }
    .pc.l1 { background: var(--sr-l1); color: var(--sr-ink); } .pc.l2 { background: var(--sr-l2); color: var(--sr-ink); }
    .pc.l3 { background: var(--sr-l3); color: var(--sr-ink); } .pc.l4 { background: var(--sr-l4); color: var(--sr-ink); }
    .pc.low { background: var(--sr-low); color: var(--primary-text-color); box-shadow: inset 0 0 0 2px #c92a2a; }
    .pc.silent { background: var(--sr-silent); color: #fff; box-shadow: inset 0 0 0 2px #c92a2a; }
    .pc:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .pl { font-size: 11px; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pv { font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pv small { font-size: 10px; font-weight: 400; }
    .alert { display: flex; align-items: flex-start; gap: 10px; font-size: 13px; line-height: 1.35;
             background: color-mix(in srgb, #e8590c 12%, var(--card-background-color, #fff)); color: color-mix(in srgb, #c92a2a 55%, var(--primary-text-color, #212121)); }
    .alert svg { flex: none; width: 20px; height: 20px; fill: #c92a2a; }
    .alert b { font-weight: 500; }
    .tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 10px; }
    .xt { all: unset; box-sizing: border-box; min-width: 0; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 3px;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .xt[data-id] { cursor: pointer; }
    .xt:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .xl { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .xv { font-size: 18px; font-weight: 500; line-height: 1.15; color: var(--primary-text-color); overflow-wrap: anywhere; }
    .xt.bad .xv { color: color-mix(in srgb, #c92a2a 70%, var(--primary-text-color, #212121)); }
    .xs { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    @container (max-width: 300px) {
      .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .tiles > :nth-child(3):last-child { grid-column: 1 / -1; }
    }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky, the house and its roof of panels at the right,
       a 10 px grass strip at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: linear-gradient(#e3f2fd, #9fd0f5);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: linear-gradient(#14233f, #294468); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-night .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-night .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    /* --sw is the width the text leaves the picture, which fades in after it; --sk its scale. */
    .banner .room { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: hidden;
                    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
    .banner:has(.zoom) .room { right: 26px; --sf2: 14px; }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: repeating-linear-gradient(90deg, #6fbf4b 0 22px, #5fb03e 22px 44px); }
    .banner.night .ground { background: repeating-linear-gradient(90deg, #2a5f3d 0 22px, #245433 22px 44px); }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see srPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the sky. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the scene is drawn smaller (75 %, then 55 % of its height). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .75; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .55; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner span.r { cursor: default; }
    .banner span.r:hover { background: rgba(255,255,255,.62); }
    .banner.night span.r:hover { background: rgba(10,20,40,.4); }
    .banner .ringb { position: absolute; inset: 0; }
    /* The mini card's strip: one small cell per panel, in its colour. */
    :is(.banner, .mini) .strip { display: flex; flex-wrap: wrap; gap: 2px; height: 10px; overflow: hidden; margin-top: 4px; }
    :is(.banner, .mini) .strip i { width: 9px; height: 10px; border-radius: 2px; background: var(--sr-l0); }
    .strip i.l1 { background: var(--sr-l1); } .strip i.l2 { background: var(--sr-l2); }
    .strip i.l3 { background: var(--sr-l3); } .strip i.l4 { background: var(--sr-l4); }
    .strip i.low { background: var(--sr-low); box-shadow: inset 0 0 0 1px #c92a2a; } .strip i.silent { background: var(--sr-silent); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const srSchema = (booleans) => (lang) => [
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "peak_power", selector: { number: { min: 0, max: 100000, step: 10, mode: "box", unit_of_measurement: "Wp" } } },
  { name: "energy", selector: { entity: { domain: "sensor", device_class: "energy" } } },
  { name: "threshold", selector: { number: { min: 5, max: 95, step: 5, mode: "box", unit_of_measurement: "%" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(SR_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(SR_I18N, lang, "panels", "language"),
];

const SR_HELPERS = ["title", "peak_power", "energy", "threshold", "zoom", "panels", "language"];

const SolarRoofCardEditor = rcEditor({
  card: SolarRoofCard,
  helpers: SR_HELPERS,
  schema: srSchema(["show_title", "show_subtitle", "illustration", "show_alerts", "show_tiles", "animations"]),
});

rcRegister(SolarRoofCard, SolarRoofCardEditor, "Solar Roof Card", "The solar panels, panel by panel: each one coloured by its production, a shaded or silent panel flagged");

// ── Mini card ────────────────────────────────────────────────────────────────
// The panels on two lines: a ring with the share of panels in line as the badge, the title and the state, then the
// power now as a chip and one small cell per panel; the zoom button opens the full card in place.
class SolarRoofMiniCard extends rcMini(
  SolarRoofCard,
  "solar-roof-mini-card",
  `
    .mini > .badge { position: relative; background: none; }
    .ringb { width: 40px; height: 40px; }
    .mini > .badge .ringb { position: absolute; inset: 0; pointer-events: none; }
    .mini .rs > .strip { flex: 1 1 0; min-width: 0; align-self: center; margin: 0 0 0 4px; }
  `,
) {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    // Rebuilt only when what it shows changes: the power as written, not every watt.
    if (!this._changed(["mini", m.state, this._watts(m.total), m.cells.map((p) => [p.level, p.state]), night, this._dark()])) return;
    const status = this._status(m);
    // The chip is plain text: it opens nothing.
    const chips = `<span class="r"><span>${rcEsc(m.none ? this._t("no_panels") : this._watts(m.total))}</span></span>`;
    const strip = m.none ? "" : `<div class="strip" aria-hidden="true">${m.cells.map((p) => `<i class="l${p.level} ${p.state}"></i>`).join("")}</div>`;
    // The ring around the badge: the share of panels in line.
    const pct = m.count ? ((m.count - m.issues.length) / m.count) * 100 : 0;
    const L = 2 * Math.PI * 17;
    const ring = `<svg class="ringb" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="color-mix(in srgb, var(--c) 18%, transparent)" stroke-width="4"/><circle cx="20" cy="20" r="17" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${((L * pct) / 100).toFixed(1)} 999" transform="rotate(-90 20 20)"/></svg>`;
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header, the ring around its badge and the
    // panels' strip beside the chip.
    if (c.illustration === false) {
      this._paintMini({ level: m.state, icon: SR_ICONS[m.state], status: m.none ? "" : status, chips: chips + strip, cls: this._dark() ? " dk" : "", ring });
      return;
    }
    if (!this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, `<div class="rs">${chips}</div>${strip}`, ring, m.none ? "" : status))) return;
    if (c.navigation_path) rcBindNav(this.shadowRoot.querySelector(".head"), c.navigation_path);
    this._fitPill();
  }
}

const SolarRoofMiniCardEditor = rcEditor({
  card: SolarRoofMiniCard,
  helpers: SR_HELPERS,
  schema: srSchema(["show_title", "show_subtitle", "illustration", "show_alerts", "show_tiles", "animations", "zoom"]),
});

rcRegister(SolarRoofMiniCard, SolarRoofMiniCardEditor, "Solar Roof Mini Card", "The solar panels on two lines: the power now and one cell per panel, with a zoom to the full card");
