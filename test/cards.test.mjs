import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const sr = load();
const { cards } = sr;
const json = (v) => JSON.parse(JSON.stringify(v));

// A card whose shadow root answers every selector with nodes recording their click listeners.
const make = (tag, config = {}, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card._nodes = nodes;
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  return card;
};

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["solar-roof-card", "solar-roof-mini-card"]) {
    assert.ok(sr.customElements.get(tag), tag);
    assert.ok(sr.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(sr.window.customCards.map((c) => c.type)), ["solar-roof-card", "solar-roof-mini-card"]);
});

test("discovery: the DC inputs of each inverter in natural order, grouped by device; not the AC totals", () => {
  const p = sr.srPanels(makeHass({ enphase: true }));
  assert.equal(p.length, 16);
  assert.deepEqual(json(p.slice(0, 2).map((x) => [x.id, x.label, x.string])), [
    ["sensor.hm_a_ch1_power", "P1", "String A"],
    ["sensor.hm_a_ch2_power", "P2", "String A"],
  ]);
  assert.ok(!p.some((x) => x.id.includes("_ch0_")), "the AC total is not a panel");
  assert.ok(p.some((x) => x.id === "sensor.inverter_122101"), "Enphase micro-inverters");
  // `panels` in YAML wins, with names and strings.
  const own = sr.srPanels(makeHass(), ["sensor.hm_a_ch1_power", { entity: "sensor.hm_a_ch2_power", name: "East 2", string: "East" }]);
  assert.deepEqual(json(own.map((x) => [x.label, x.string])), [
    ["P1", ""],
    ["East 2", "East"],
  ]);
});

test("discovery: a micro-inverter that is a device of its own is grouped under its gateway, else with its peers (#6)", () => {
  // Envoy known: the micro-inverters' devices point to it.
  const h = makeHass({ enphase: true });
  h.devices = { ...h.devices, envoy: { name: "Envoy 1234" } };
  for (let i = 1; i <= 4; i++) h.devices[`env${i}`] = { name: `Inverter 12210${i}`, via_device_id: "envoy" };
  const strings = [...new Set(sr.srPanels(h).filter((p) => p.id.startsWith("sensor.inverter_")).map((p) => p.string))];
  assert.deepEqual(strings, ["Envoy 1234"], "one group, not one per micro-inverter");
  // No gateway known: still one group for them all; the Hoymiles strings are left as they are.
  const p = sr.srPanels(makeHass({ enphase: true }));
  assert.deepEqual([...new Set(p.filter((x) => x.id.startsWith("sensor.inverter_")).map((x) => x.string))], [""]);
  assert.equal(p.find((x) => x.id === "sensor.hm_a_ch1_power").string, "String A");
  // Inverters with several inputs behind a DTU (OpenDTU's via_device) keep their own groups.
  const d = makeHass();
  d.devices = { ...d.devices, dtu: { name: "OpenDTU" } };
  d.devices.hm_a = { ...d.devices.hm_a, via_device_id: "dtu" };
  d.devices.hm_b = { ...d.devices.hm_b, via_device_id: "dtu" };
  assert.deepEqual([...new Set(sr.srPanels(d).map((x) => x.string))], ["String A", "String B"]);
});

test("exclude: an unused string is left out of the panels found and of `panels` (#3)", () => {
  const p = sr.srPanels(makeHass(), undefined, ["sensor.hm_b_ch6_power"]);
  assert.equal(p.length, 11);
  assert.ok(!p.some((x) => x.id === "sensor.hm_b_ch6_power"));
  assert.equal(sr.srPanels(makeHass(), ["sensor.hm_a_ch1_power", "sensor.hm_a_ch2_power"], "sensor.hm_a_ch2_power").length, 1);
});

test("orientation: a panel is compared with the panels of its string facing the same way (#3)", () => {
  // Six south panels at ~300 W and three east panels at ~90 W on one string, in the afternoon.
  const powers = [300, 305, 298, 302, 296, 301, 92, 88, 90];
  const h = makeHass({ powers });
  const ids = powers.map((_, i) => `sensor.${i < 6 ? "hm_a" : "hm_b"}_ch${(i % 6) + 1}_power`);
  const mixed = ids.map((entity) => ({ entity, string: "Roof" }));
  assert.equal(sr.srAssess(h, sr.srPanels(h, mixed)).issues.length, 3, "without orientations the east panels look shaded");
  const oriented = ids.map((entity, i) => ({ entity, string: "Roof", orientation: i < 6 ? "South" : "East" }));
  const a = sr.srAssess(h, sr.srPanels(h, oriented));
  assert.equal(a.issues.length, 0, "each compared with its own side");
  assert.equal(a.strings.length, 1, "still shown as one string");
  // A shaded east panel is still caught among the east ones.
  const shaded = sr.srAssess(makeHass({ powers: [300, 305, 298, 302, 296, 301, 92, 20, 90] }), sr.srPanels(h, oriented));
  assert.deepEqual(json(shaded.issues.map((c) => c.id)), ["sensor.hm_b_ch2_power"]);
});

test("discovery: an MQTT sensor is a panel only on a Hoymiles or TSUN micro-inverter's device", () => {
  const h = makeHass();
  h.entities["sensor.shelly_pro_4pm_ch1_power"] = { device_id: "shelly", platform: "mqtt" };
  h.states["sensor.shelly_pro_4pm_ch1_power"] = { entity_id: "sensor.shelly_pro_4pm_ch1_power", state: "40", attributes: {} };
  h.devices.shelly = { name: "Shelly Pro 4PM", manufacturer: "Shelly", model: "SPSW-104PE16EU" };
  const ids = sr.srPanels(h).map((p) => p.id);
  assert.ok(!ids.includes("sensor.shelly_pro_4pm_ch1_power"), "a relay's channel is not a panel");
  assert.equal(ids.length, 12);
  h.devices.hm_b = { name: "String B", model: "HMS-2000-4T" };
  assert.equal(sr.srPanels(h).length, 12, "a Hoymiles model alone is enough");
});

test("power: W, kW and MW", () => {
  const w = (state, unit) => sr.srWatts({ state, attributes: { unit_of_measurement: unit } });
  assert.equal(w("310", "W"), 310);
  assert.equal(w("1.2", "kW"), 1200);
  assert.equal(w("0.004", "MW"), 4000);
  assert.equal(w("unavailable", "W"), null);
});

test("assessment: nothing is flagged while the sun is low", () => {
  const h = makeHass();
  h.states["sun.sun"].attributes = { elevation: 6.5 };
  assert.equal(sr.srAssess(h, sr.srPanels(h)).issues.length, 0, "at sunrise the panels wake up one by one");
  h.states["sun.sun"].attributes = { elevation: 24 };
  assert.equal(sr.srAssess(h, sr.srPanels(h)).issues.length, 2);
});

test("assessment: a panel far below its string's median is low, an unavailable one silent; nothing by night", () => {
  const h = makeHass();
  const a = sr.srAssess(h, sr.srPanels(h), 50);
  assert.deepEqual(json(a.issues.map((c) => [c.label, c.state])), [
    ["P7", "low"],
    ["P11", "silent"],
  ]);
  assert.equal(Math.round(a.total), 312 + 318 + 309 + 301 + 296 + 288 + 41 + 205 + 297 + 305 + 290);
  assert.equal(a.cells[0].level, 4);
  assert.equal(a.cells[6].level, 1);
  assert.equal(a.strings.length, 2);
  const n = makeHass({ sun: "below_horizon" });
  assert.equal(sr.srAssess(n, sr.srPanels(n)).issues.length, 0, "micro-inverters asleep are not silent panels");
  // A higher threshold flags the weaker P8 too.
  assert.ok(sr.srAssess(h, sr.srPanels(h), 75).issues.some((c) => c.label === "P8"));
});

test("assessment: a dead panel is low while its string still produces, even under 30 W (#22)", () => {
  const ids = ["sensor.hm_a_ch1_power", "sensor.hm_a_ch2_power", "sensor.hm_a_ch3_power", "sensor.hm_a_ch4_power", "sensor.hm_a_ch5_power", "sensor.hm_a_ch6_power"];
  const panels = ids.map((entity) => ({ entity, string: "Roof" }));
  const at = (powers, sun) => {
    const h = makeHass({ powers: [...powers, 0, 0, 0, 0, 0, 0], sun });
    return sr.srAssess(h, sr.srPanels(h, panels));
  };
  const winter = at([29, 27, 27, 29, 29, 0]);
  assert.deepEqual(json(winter.issues.map((c) => [c.label, c.state])), [["P6", "low"]], "the panel at 0 W is flagged");
  assert.equal(at([29, 27, 27, 29, 29, 14]).issues.length, 0, "a weaker panel under 30 W is not flagged");
  assert.equal(at([8, 7, 9, 8, 8, 0]).issues.length, 0, "in very low light (median 8 W) nothing is flagged");
  assert.equal(at([0, 0, 0, 0, 0, 0]).issues.length, 0, "all at 0 W: nothing is flagged");
  assert.equal(at([29, 27, 27, 29, 29, 0], "below_horizon").issues.length, 0, "nothing by night");
});

test("full card: the banner, the grid by string, the alert and the tiles", () => {
  const card = make("solar-roof-card", { energy: "sensor.solar_energy_today", peak_power: 3840 });
  const m = card._items;
  assert.equal(m.state, "alert");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="banner"/);
  assert.match(html, /<span class="bpt">2 to check<\/span>/);
  assert.match(html, /<div class="subt">2\.96 kW now · panels: 12<\/div>/);
  assert.match(html, /<div class="sh"><span>String A<\/span><span>1\.82 kW<\/span><\/div>/);
  assert.equal((html.match(/class="pc /g) || []).length, 12);
  assert.match(html, /class="pc l1 low" data-id="sensor\.hm_b_ch1_power"/);
  assert.match(html, /class="pc l0 silent" data-id="sensor\.hm_b_ch5_power"/);
  assert.match(html, /role="alert"><svg[\s\S]*<b>P7<\/b> at 14% of its neighbours since [^<]+ \(shade\?\) · <b>P11<\/b> silent since /);
  assert.match(html, /<span class="xv">14\.2 kWh<\/span>/);
  assert.match(html, /<span class="xs">of 3\.84 kWp<\/span>/);
  assert.match(html, /<button class="xt bad"><span class="xl">Check<\/span><span class="xv">P7, P11<\/span><span class="xs">low · no data<\/span>/);
});

test("all fine, night, and no panels", () => {
  const ok = make("solar-roof-card", {}, makeHass({ powers: [300, 310, 305, 298] }));
  assert.equal(ok._items.state, "ok");
  assert.match(ok.shadowRoot.innerHTML, /<span class="bpt">All fine<\/span>/);
  assert.doesNotMatch(ok.shadowRoot.innerHTML, /role="alert"/);
  const night = make("solar-roof-card", {}, makeHass({ sun: "below_horizon" }));
  assert.equal(night._items.state, "night");
  assert.match(night.shadowRoot.innerHTML, /asleep until sunrise/);
  const none = make("solar-roof-card", {}, makeHass({ powers: [] }));
  assert.equal(none._items.state, "none");
  assert.match(none.shadowRoot.innerHTML, /No panels found/);
});

test("a cell opens its sensor's details", () => {
  const card = make("solar-roof-card");
  const events = [];
  card.dispatchEvent = (e) => events.push(e.detail?.entityId);
  const buttons = [{ dataset: { id: "sensor.hm_a_ch1_power" } }];
  for (const b of buttons)
    b.addEventListener = (_type, fn) => {
      b.fn = fn;
    };
  card.shadowRoot.querySelectorAll = () => buttons;
  card._bindAfter(card.shadowRoot);
  buttons[0].fn();
  assert.deepEqual(events, ["sensor.hm_a_ch1_power"]);
});

test("mini card: the ring, the power chip and one strip cell per panel; the zoom shows the grid", () => {
  const card = make("solar-roof-mini-card");
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-alert bn">/);
  assert.match(html, /class="ringb"/);
  assert.match(html, /<span class="r"><span>2\.96 kW<\/span><\/span>/);
  assert.equal((html.match(/<i class="l/g) || []).length, 12);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="cells"/);
});

test("mini card: illustration false is plain collapsed and zoomed, true or omitted keeps the banner", async () => {
  for (const extra of [{}, { illustration: true }]) {
    const c = await make("solar-roof-mini-card", extra);
    assert.match(c.shadowRoot.innerHTML, /class="banner/, JSON.stringify(extra));
  }
  const card = await make("solar-roof-mini-card", { illustration: false });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/, "no banner collapsed");
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<span class="st" title="2 to check">/);
  assert.match(html, /<div class="badge" title="2 to check"><svg class="ringb"/, "the ring around the badge");
  assert.equal((html.match(/<i class="l/g) || []).length, 12, "the strip kept");
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="banner/, "no banner zoomed");
  assert.match(card.shadowRoot.innerHTML, /class="cells"/);
});

test("the dark theme darkens the cells and the banner", () => {
  const card = make("solar-roof-card", {}, makeHass({ themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-alert dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner night"/);
});

test("translations: every language has every English key", () => {
  const en = Object.keys(sr.SR_I18N.en);
  for (const [lang, table] of Object.entries(sr.SR_I18N)) {
    const missing = en.filter((k) => !(k in table));
    assert.deepEqual(missing, [], lang);
  }
  assert.equal(Object.keys(sr.SR_I18N).length, 22);
});

test("the editor writes only what differs from the defaults", () => {
  const ed = new (sr.customElements.get("solar-roof-card-editor"))();
  ed.setConfig({ type: "custom:solar-roof-card" });
  ed.hass = makeHass();
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["peak_power", "energy", "threshold", "show_alerts", "show_tiles", "illustration_theme", "panels", "language"]) assert.ok(names.includes(n), n);
  let out;
  ed.dispatchEvent = (e) => {
    out = e.detail.config;
  };
  form.listeners["value-changed"]({ detail: { value: { type: "custom:solar-roof-card", threshold: 50, show_alerts: true, peak_power: 3840 } } });
  assert.deepEqual(json(out), { type: "custom:solar-roof-card", peak_power: 3840 });
});

test("the editor sets its schema and labels again once the language's translations are in", () => {
  // Until its file has loaded, a language reads the English texts (scripts/i18n-split.mjs).
  const fr = { ...sr.SR_I18N.fr };
  for (const k of Object.keys(fr)) sr.SR_I18N.fr[k] = sr.SR_I18N.en[k];
  try {
    const ed = new (sr.customElements.get("solar-roof-card-editor"))();
    const config = { type: "custom:solar-roof-card", language: "fr" };
    ed.setConfig(config);
    ed.hass = makeHass();
    const form = ed.children[0];
    const [schema, label] = [form.schema, form.computeLabel];
    assert.equal(label({ name: "threshold" }), sr.SR_I18N.en.ed_threshold);
    Object.assign(sr.SR_I18N.fr, fr);
    // The redraw the translations loader asks for once the file is in.
    ed.setConfig(config);
    assert.notEqual(form.schema, schema);
    assert.notEqual(form.computeLabel, label);
    assert.equal(form.computeLabel({ name: "threshold" }), fr.ed_threshold);
    assert.ok(JSON.stringify(form.schema).includes(JSON.stringify(fr.ed_theme_auto)), "the option labels are translated");
    // Nothing changed: the form keeps its schema.
    const kept = form.schema;
    ed.setConfig(config);
    ed.hass = makeHass();
    assert.equal(form.schema, kept);
  } finally {
    Object.assign(sr.SR_I18N.fr, fr);
  }
});

test("charter: no filled button — the frosted zoom button of the banner kept, tiles with a 10 px radius", () => {
  for (const tag of ["solar-roof-card", "solar-roof-mini-card"]) {
    const card = make(tag);
    const css = card.shadowRoot.innerHTML.match(/<style>([\s\S]*?)<\/style>/)[1];
    // Every rule that styles a button (outside of hover) leaves its face see-through.
    for (const [, sel, body] of css.matchAll(/([^{}]*(?:button|\.btn|\.zoom)[^{}]*)\{([^}]*)\}/g)) {
      if (/:hover/.test(sel)) continue;
      const bg = body.match(/background(?:-color)?:\s*([^;]+)/);
      if (!bg) continue;
      // The mini card's zoom button sits on the illustrated banner: its frosted face stays.
      if (/\.banner/.test(sel) && /^rgba\(255,\s*255,\s*255,\s*\.\d+\)$/.test(bg[1].trim())) continue;
      assert.equal(bg[1].trim(), "transparent", `${sel.trim()} is filled: ${bg[1]}`);
    }
    assert.match(css, /\.tile \{[^}]*border-radius: 10px/);
    if (tag === "solar-roof-card") assert.match(css, /\.xt \{[^}]*border-radius: 10px/);
  }
});
