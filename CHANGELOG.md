# Changelog

## 1.2.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.2.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.2.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.2.0 - 2026-12-22

### Features
- The illustrated header is redrawn as a tiled roof seen up close, day and night: the ten panels are large, the ones to check in red with an exclamation mark.
- While the panels produce, the sun's rays turn, a glint sweeps over them and sparkles twinkle; the moon takes the sun's place once it has set.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.1.5 - 2026-12-13

### Fixes
- A dead panel (0 W) is flagged as low again when its string still produces but stays under 30 W — a winter day, a failed micro-inverter at 0 W passed for "All good". It is flagged once the string's median is over 10 W; under that (very low light) and by night nothing is flagged, as before (#22).

## 1.1.4 - 2026-12-13

### Fixes
- Mini card: `illustration: false` now applies to the collapsed view too. Only the expanded view honoured it: the collapsed card kept the illustrated header. It now shows the plain compact header — the ring of panels in line around the state badge, the title, the status, the power chip and the panels' strip — and the zoom button works as before.

## 1.1.3 - 2026-12-12

### Fixes
- Translations: a card built while its language was still loading — not yet in the page (masonry view, a view kept in cache, a cold start of the iOS app) — is now redrawn in its language once the file is in, instead of staying in English. A language file that fails to load is fetched again after 1, 2, 4, 8 then 16 s, and the language picked in Home Assistant is fetched at once along with the page's.
- Visual editor: the option labels are translated again once the language's file is in.
- The figures under the roof (now, today, check) are tiles with the 10 px radius of the ha-* cards, like the others.

## 1.1.2 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.1.1 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.1.0 - 2026-11-24

### Features
- `orientation` for the panels listed under `panels` (#3): a panel is compared only with the panels of its string facing the same way (fewer than three: with every panel facing that way), so east panels in the afternoon are no longer flagged next to south ones. Shown in the cell's tooltip; the grid stays grouped by string.
- `exclude` (YAML): power sensors to leave out — an unused string or inverter input (Fox ESS PV2, say) — whether found or listed under `panels` (#3).

### Fixes
- Micro-inverters that are devices of their own (Enphase) are no longer one group per panel, a column of single cells (#6): they are grouped under their gateway (the Envoy), else all together, the cells wrapping into a compact grid.

## 1.0.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.0 - 2026-11-22

### Features
- First release: `solar-roof-card` and `solar-roof-mini-card`. Each panel as a cell coloured by its production, grouped by string; a panel far below its string's median flagged low, a silent one flagged, with an alert saying since when; the power now, today's energy and the panels to check in three tiles; an illustrated header whose roof greys the panels to check. Enphase Envoy, OpenDTU / AhoyDTU, Hoymiles, APsystems, Huawei Solar, SolarEdge Optimizers and Fox ESS found automatically, or any power sensors listed under `panels`.
