# Figma MUI-first variables runbook

Date: 2026-03-18  
Owner: UX + Frontend  
Library file: [UAX-DS — Core Component Library, Styles, and Variables](https://www.figma.com/design/3ZH2uUGxYtIItgBpwjz4NC/UAX-DS---Core-Component-Library--Styles--and-Variables) (`3ZH2uUGxYtIItgBpwjz4NC`)

## Goal

Bring Figma variable structure in line with how Material UI themes work in code, so designers can theme by switching collection modes (Material UI vs PP RE / Research Exchange) and components stay bound to tokens instead of hard-coded sizes and colors.

This is **separate from Code Connect** ([figma-code-connect-runbook.md](figma-code-connect-runbook.md)). Code Connect maps props → React. This work maps **themeable values → Figma variables** with an MUI-first naming and layering model.

## Status tracker

| Component | Figma node | Tokens collection | Done | Notes |
| --- | --- | --- | --- | --- |
| Button | `6543:36744` | `MuiButton/*` | Yes | Shape: `borderRadius`→shape. Color: `MuiButton/color/*`→palette. Padding / type / icon metrics. |
| IconButton | `6557:38545` | `MuiIconButton/*` | Yes | Shape: `borderRadius`→full. Color aliases. Icon **Inherit**; owns 18/24/28 `iconSize`. |
| Icon / SvgIcon | `6594:47648` | `MuiSvgIcon/*` | Yes | fontSize S/M/L. Color: `MuiSvgIcon/color/*`. Inherit unbound. |
| Fab | `6556:38264` | `MuiFab/*` | Yes | Circular radius→full; extended `size*/radius` literals. Color aliases. Icon Inherit. |
| Avatar | `6587:47403` | `MuiAvatar/*` | Yes | No size tokens. Shape sub-tokens; `color/fill`→`_components/avatar/fill`. Icon Inherit; auto-layout CENTER. |
| Checkbox | `6543:43052` | `MuiCheckbox/*` | Yes | SwitchBase-aligned: `padding`=9, `borderRadius`→full. Color aliases. S/M/L icon boxes literal (Large library-only). FCL\|Checkbox no longer double-pads. |
| Radio | `6558:39273` | `MuiRadio/*` | Yes | Same SwitchBase pattern as Checkbox (38/42/46). Color aliases. FCL\|Radio pad fixed. |
| Switch | `6564:39128` | `MuiSwitch/*` | Yes | Sizes already MUI (58×38 / 40×24). `size*/padding`, `switchBasePadding`, track/thumb radius; color aliases (incl. knob/slide fills). |
| Chip | `6588:47683` | `MuiChip/*` | Yes | Neutral axis **removed from Figma** (kept in coded themes). Height 32/24; radius→full; library padding; `color/*`→palette. |
| LoadingButton | `1634:70207` | *(reuses `MuiButton/*`)* | Yes | Inherits Button padding/radius/color aliases. Size×Variant only (9 variants). No separate `MuiLoadingButton` group. |
| TextField / Select / Autocomplete | `6570:48313` / `6570:41424` / `6570:49856` | `MuiOutlinedInput/*`, `MuiFilledInput/*`, `MuiInput/*`, `MuiInputLabel/*` | Yes | ReX outlined external label; filled/standard stock; kitchen-sink verified. |
| Alert | `6595:48211` | `MuiAlert/*` | Yes | ReX colors + Wiley UAEDS overrides; title wrap mb; typography LH/weight fixed. |
| Snackbar / SnackbarContent | `11501:188958` / `6586:47085` | `MuiSnackbarContent/*` | Yes | Stock MUI; bg mode-specific (#303030 PP RE / #323232 UAEDS); Content owns fill. |
| *(next)* | — | — | No | Denser composites (e.g. DataGrid), or next feedback atom. |

Coded themes used as references: Research Exchange and Wiley ([`src/themes/researchexchange`](../../src/themes/researchexchange/index.ts), [`src/themes/wiley`](../../src/themes/wiley/index.ts)). Neither invents button-specific color tokens; they change `palette` / `typography` / `shape` and light `MuiButton` styleOverrides.

## Architecture decisions

### Mirror the MUI theme object

Figma variable **collections** should track the default MUI `createTheme` branches — not invent a parallel taxonomy:

| MUI theme key | Figma collection | Owns |
| --- | --- | --- |
| `palette` | `palette` | Color primitives + `palette/_components/*` extensions (e.g. `Avatar.defaultBg`, Alert channels) |
| `typography` | `typography` | `fontFamily`, type-scale / text-style metrics (`Text styles/…`), including component-named styles that still live under **theme.typography** in code (e.g. `alert/title`) |
| `shape` | `shape` | `borderRadius`, `full`, `none` |
| `spacing` | `spacing` | Spacing scale |
| `breakpoints` | `breakpoints` | Breakpoint values |
| `components` | `components` | `Mui{Component}/…` structural metrics **and** interim aliases (shape + color) — mirrors `theme.components` |

**Typography stays in `typography`.** MUI usually changes type under `theme.typography` (or shared text styles), not under `theme.components.MuiAlert.styleOverrides` for fontFamily/size/weight. Only move a type token into `components` when the coded theme actually overrides it on the **component** (e.g. a one-off `MuiAlert-message` fontWeight in `styleOverrides`). Default: alias text styles → `typography/*` (and `typography.fontFamily` → brand sans, e.g. PP RE → `PP UX Global Tokens` / `font-family/sans serif`).

**Do not hard-code color *values* on `components`.** Component color tokens **alias** `palette` (same idea as shape sub-tokens). Switching `palette` mode still updates brand color through the alias; a theme that needs one component to diverge **breaks that component’s alias** without changing global `primary/main`.

### Full theme switch

To preview a complete theme in Figma, set matching modes together, for example:

- `palette` → PP RE (Light)
- `components` → PP RE
- `typography` → PP RE
- `shape` → PP RE

Sizing often has no Light/Dark; color schemes live on `palette`. When auditing text, **resolve styles under the target typography mode** — raw `fontName` on a node can still show the last-applied family; bound `fontFamily` is the SoT.

### Auto-layout gap vs scoped CSS spacing

Figma `itemSpacing` (gap) applies **between every pair of children**, like flex/grid `gap` — not like CSS `margin-bottom` on one child.

- If kitchen-sink CSS scopes space to two nodes (e.g. `AlertTitle` `margin-bottom`), **do not** put that distance on the parent Text frame’s gap when other siblings exist or when only title→message should separate.
- Prefer the CSS convention: wrap or pad the first node (e.g. title layer `paddingBottom` / a title wrapper) so the space is scoped.
- Any such **layer structure** change must be applied **identically on every variant** of the set for parity.

### Naming

Prefer MUI-oriented paths under `components`:

- `MuiButton/sizeMedium/paddingX`
- `MuiIconButton/sizeSmall/iconSize`
- `MuiSvgIcon/fontSizeLarge`
- `MuiFab/circular/sizeLarge`

Set explicit **scopes** (`GAP`, `FONT_SIZE`, `WIDTH_HEIGHT`, `CORNER_RADIUS`, …) — never leave `ALL_SCOPES`.  
Set **WEB codeSyntax** to a short MUI pointer (these are usually styleOverride / component metrics, not auto `--mui-*` CSS vars).

### Only tokenize what MUI themeates

Figma may expose **library size variants** for designer consistency (e.g. Avatar 40/32/24/18). That does **not** mean each size becomes a `components` token.

- Tokenize when MUI (or our theme `styleOverrides`) owns the metric — e.g. Button `minWidth: 64`, SvgIcon `fontSize` Small/Medium/Large, Fab circular sizes.
- Leave **literals** when the value is just “this variant is Npx” and MUI has no prescribed scale (Avatar: default `width`/`height` 40 only; **no** `minWidth`).
- If MUI later adds a single shared metric (e.g. a real Avatar `minWidth`), add **one** token and bind it on every variant — do not invent a size ladder.

### Component shape + color sub-tokens (interim aliases)

**Never bind a component instance directly to `shape` or raw `palette` primitives.** Always go through a `components` interim token that aliases the foundation. Break the alias on that token to diverge per theme/mode.

**Shape** (when MUI uses `theme.shape.*` or `50%` / `0` stand-ins):

| Token | Aliases | MUI |
| --- | --- | --- |
| `MuiButton/borderRadius` | `shape/borderRadius` | `theme.shape.borderRadius` |
| `MuiIconButton/borderRadius` | `shape/full` | `'50%'` |
| `MuiFab/circular/borderRadius` | `shape/full` | `'50%'` |
| `MuiFab/extended/size*/radius` | *(literal half-height)* | Fab extended size/2 — not theme.shape |
| `MuiAvatar/rounded/borderRadius` | `shape/borderRadius` | `theme.shape.borderRadius` |
| `MuiAvatar/circular/borderRadius` | `shape/full` | `'50%'` |
| `MuiAvatar/square/borderRadius` | `shape/none` | `0` |

**Color** (mirror the palette path under the component):

- `MuiButton/color/primary/main` → aliases `palette/primary/main`
- `MuiSvgIcon/color/action/active` → aliases `palette/action/active`
- `MuiAvatar/color/fill` → aliases `palette/_components/avatar/fill` (`palette.Avatar.defaultBg`)
- Same for IconButton / Fab / every paint used on the set (root + nested)

Keep inventing **values** on `palette` (and `palette/_components/*` when MUI has a palette extension). `components` only holds the breakable alias layer.

### Icons: Inherit vs fixed sizes

Figma has **no CSS `inherit`**. The library’s Icon **Size=Inherit** is a stand-in: parent sets a fixed box; the glyph **FILLs**.

| Parent | Icon Size | Parent box token | MUI analogue |
| --- | --- | --- | --- |
| IconButton | Inherit | `MuiIconButton/*/iconSize` (18/24/28) | IconButton `fontSize` + child `fontSize="inherit"` |
| Fab | Inherit | `MuiFab/iconSize` (24) | Default SvgIcon medium; Fab does not scale icon by size |
| Avatar | Inherit | Literal box (35/24/20/16) | No Avatar size tokens; parent frame is literal px |
| Icon alone | Small/Medium/Large | `MuiSvgIcon/fontSize*` (20/24/35) | SvgIcon / Icon `fontSize` prop |

Do **not** set nested Icon to Small/Medium/Large inside IconButton, Fab, or Avatar — that scale is SvgIcon’s own (20/24/35), not the parent’s.

### Instance-swap gotcha (Fab)

If a set-level INSTANCE_SWAP property (`↳ Icon`) is linked to a nested instance’s `mainComponent`, swapping that instance updates the **shared** property and can force every variant onto the last swap target.  

For wrappers like `<Icon>` whose **Color** must differ per Fab variant: clear `componentPropertyReferences.mainComponent`, keep per-variant `swapComponent` to the right Inherit color, and expose glyph swaps on the Icon’s own `Icon Instance` (or rename layers for Code Connect `figma.children`).

## Per-component process

Use this for each new component. Prefer one component (or one family) per session.

### 1. Audit MUI source of truth

- Read the component implementation (e.g. `Fab.js`, `IconButton.js`) for default padding, sizes, fontSize, radius, shadows.
- Check Research Exchange / Wiley (and RPM if relevant) for `styleOverrides` / `defaultProps` that diverge from stock MUI.
- Note what is **palette-driven** vs **structural**.

### 1b. Paint-channel dump (required before any color bind)

**Kitchen-sink computed CSS is SoT** — not palette intuition, not “severity = main.”

For the target theme in `/kitchen-sink`, dump **each paint role separately** before designing tokens:

| Role | What to capture | Example (Alert success, ReX) |
| --- | --- | --- |
| Message / title `color` | computed `color` on `.MuiAlert-message` / title | `#3b5828` = `--mui-palette-Alert-successColor` |
| Icon `color` | computed `color` on `.MuiAlert-icon` | `#237804` = `--mui-palette-Alert-successIconColor` |
| Root `background-color` | standard / filled fills | `#f4fbef` = `--mui-palette-Alert-successStandardBg` |
| Root `border-color` | outlined stroke | `#95de64` = `success.light` |

Also list `--mui-palette-{Component}-*` (or theme `palette.{Component}.*`) CSS variables when MUI generates them.

**Gate:** if any two roles resolve to **different hex**, they get **different** `components` tokens (and usually different `palette/_components/*` values). Never collapse text+icon+border+bg into one `…/color` → `main` alias.

Apply the same gate to every multi-surface component (Alert, Snackbar, Chip variants, Badge, etc.).

### 2. Audit Figma

- Open the component set (Code Connect URL / node id in `src/components/mui/**/*.figma.tsx`).
- Record variant axes, current hard-coded metrics, existing variable bindings, nested Icon usage.
- Inventory `components` collection for any existing tokens for that component.
- Diff current Figma bindings against the **paint-channel dump** — flag any role still sharing a token with a different hex.

### 3. Design the token set

- Structural tokens under `Mui{Component}/…` (padding, sizes, gaps, …).
- **Shape sub-tokens** aliasing `shape/*` (or literals when MUI hardcodes size-based radius).
- **Color sub-tokens** one interim alias **per paint role** from the dump (`…/text`, `…/icon`, `…/background`, `…/border`, …) — not one token per severity.
- Ensure **Material UI** and **PP RE** modes exist on `components`.
- Document Inherit / icon nesting rules if the component hosts icons.

### 4. Mutate Figma

- Create or rename variables (rename preserves bindings by id).
- Bind padding, width/height, radius, gaps via component tokens — never bind instances straight to `shape` / raw `palette`.
- Bind paints **only** after the paint-channel dump is written into the session notes / set description.
- For icon hosts: nested `<Icon>` → Size=Inherit; parent binds the box size.
- Write a short **component-set description** (mode pairing + token map + pitfalls + hex table for multi-channel colors).

### 5. Align Code Connect if structure changed

- If instance-swap or layer names changed, update the matching `*.figma.tsx` (see Fab: `figma.children("<Icon>")` / `↳ Start Icon`).
- Do not change mappings only because tokens were added.

### 6. Acceptance checks

- Switching `components` Material UI ↔ PP RE changes structure (and any broken color/shape aliases) without retargeting instances.
- Switching `palette` modes still flows through color aliases into component chrome.
- Nested icons use Inherit where the parent owns the em-box.
- No direct instance bindings to `shape/*` or raw `palette/*` on completed sets.
- Component description documents mode pairing.
- **Color gate:** resolved Figma hex per role matches the kitchen-sink dump (text ≠ icon when CSS says so); paste the comparison table into the changelog note.

## What was created (summary)

### `components` modes

Includes **PP RE** alongside Material UI (and legacy UAEDS / RPM). RPM may intentionally diverge (e.g. IconButton padding `0`).

### Token groups in place

- **MuiButton** — padding / type / minWidth / icon metrics; `borderRadius`→shape; `color/*`→palette (also used by LoadingButton)  
- **MuiLoadingButton** — none (reuses `MuiButton/*`)
- **MuiIconButton** — padding, iconSize, edge\* margins; `borderRadius`→full; `color/*`→palette  
- **MuiSvgIcon** — fontSizeSmall/Medium/Large; `color/*`→palette  
- **MuiFab** — circular + extended metrics; `circular/borderRadius`→full; extended radius literals; `color/*`→palette  
- **MuiAvatar** — no size tokens; `circular|rounded|square/borderRadius`; `color/fill`→`_components/avatar/fill`
- **MuiCheckbox** — `padding` (9), `borderRadius`→`shape/full`; `color/*`→palette (unchecked `text/secondary`)
- **MuiRadio** — same SwitchBase pair as Checkbox; `color/*`→palette
- **MuiSwitch** — `sizeMedium|Small/padding` (12/7), `switchBasePadding` (9/4), `trackBorderRadius` (7/5), `thumb/borderRadius`→full; `color/*`→palette
- **MuiChip** — `sizeMedium|Small/height` (32/24), `borderRadius`→full, library `paddingX|Y`; `color/*`→palette. Figma has no Neutral color (themes may still).
- **MuiInputLabel** — `outlined/marginBottom` (8); `color/*`→palette. Shared external-label gap for TextField/Select.
- **MuiOutlinedInput** — `borderRadius`→shape; `sizeMedium|Small/height` (56/40), `paddingX` (14), `paddingY` (16/8); `focused/borderWidth` (2); `color/*`→palette. Outlined TextField/Select only.
- **MuiFilledInput** — `borderRadius`→`shape/borderRadius` (top), `borderRadiusBottom`→`shape/none` (0); `sizeMedium|Small/height` (56/48); `paddingX` (12); `size*/paddingTop|Bottom` (25/8, 21/4); `color/input/filled/*`→palette. No hardcoded corner radii.
- **MuiInput** (standard) — `formControl/marginTop` (16); `sizeMedium|Small/height` (32/29); `size*/paddingTop` (4/1); `paddingBottom` (5); `underline/borderWidth` (1), `underline/focused/borderWidth` (2); `color/*`→palette.
- **MuiFormHelperText** — `color/*`→palette aliases only (layout owned by instance).
- **shape/none** — `0` corner radius foundation (filled bottom corners, square Avatar, etc.).
- **MuiAlert** — `borderRadius`→shape; `paddingX`→`spacing/2`; `paddingY` 6 (literal); `icon/paddingY` 7; `icon/marginRight` 12; `message/paddingY`→`spacing/1`; `outlined/borderWidth` 1; `title/marginBottom` 6 (title **wrapper** `paddingBottom`, Text `itemSpacing` 0); `filled/fontWeight`→`_fontWeights/fontWeightMedium`. **Color channels:** `text` (standard; UAEDS→`text.primary`, PP RE→Alert-*Color); `outlinedText` (UAEDS→main, PP RE→same as text); `border` (UAEDS→main, PP RE→light); `icon`→main; `background`→standardBg / *Lightest; `color`→filled fill; `filled/contrastText`→white. **Typography (in `typography`):** `alert/title` weight Medium 500 (PP RE/UAEDS); `alert/description` LH 21 (PP RE/UAEDS). **Close:** IconButton small + `CloseFilled`; std→`text`, outlined→`outlinedText`, filled→contrast.
- **MuiSnackbarContent** — `borderRadius`→shape; `paddingX`→`spacing/2`; `paddingY` 6; `minWidth` 288; `message/paddingY`→`spacing/1`; `action/paddingLeft`→`spacing/2`; `color/bg`→`palette/_components/snackbar/fill` (PP RE `#303030`, UAEDS/MUI `#323232`); `color/text`→`_components/snackbar/color`→`common/white`. Snackbar host Paper fill cleared so Content owns bg. No theme `MuiSnackbar*` overrides (stock MUI).

### Code Connect touchpoints

- [`src/components/mui/inputs/Fab.figma.tsx`](../../src/components/mui/inputs/Fab.figma.tsx) — children-based icon slots after Fab moved to `<Icon>`.
- [`src/components/mui/data-display/Avatar.figma.tsx`](../../src/components/mui/data-display/Avatar.figma.tsx) — Inherit + literal Avatar-owned icon box; no size tokens.

## Suggested next components

Small / high leverage:

1. **DataGrid** / denser composites — after feedback atoms stay stable across republish.
2. Other feedback atoms (Dialog, Backdrop, etc.) as needed.

### Input fields (TextField / Select / Autocomplete)

**Theme precedent for library layout: Research Exchange (PP RE), not stock MUI.**

ReX changes outlined labels from MUI’s absolute float-on-notch to an external stacked label:

- `MuiInputLabel` `defaultProps.shrink: true`
- outlined: `position: relative`, `transform: none`, `marginBottom: spacing(1)`
- `MuiOutlinedInput` hides `legend` (no notch); `MuiFormControl` is column flex

Wiley uses a different “always shrunk” approach (still absolute + notch). One Figma structure cannot be both ReX and stock MUI via mode switch.

**Layout rule = follow the coded theme (Research Exchange), not one label model for all variants.**

- **Outlined:** ReX external label — `Label Container` (AUTO, `marginBottom` 8) → `Input` → helper.
- **Filled / Standard:** stock MUI absolute shrunk labels — ReX does not override these; Figma must match kitchen-sink, not force external labels.

Layer **names/order** stay `Label Container` → `Input` → `<FormHelperText>` (+ Select `<Menu>`); `layoutPositioning` differs by variant (AUTO vs ABSOLUTE).

**Applied in UAX-DS (nodes `6570:48313` TextField, `6570:41424` Select, `6570:49856` Autocomplete):**

| Check | Figma (current) | ReX / kitchen-sink |
| --- | --- | --- |
| Outlined label | External AUTO, gap 8, font 14 | `position:relative`, `marginBottom:8` |
| Outlined field | height 56/40, padX 14, padY 16/8, focus stroke 2 | 56/40, pad 14 × 16.5/8.5, focus border 2 |
| Filled label | ABSOLUTE at (12,7)/(12,4), font 12 | absolute + `scale(0.75)` (~12px) inside field |
| Filled field | height/pad/radius via `MuiFilledInput/*` (top→shape, bottom→none) | stock MUI filled metrics |
| Standard label | ABSOLUTE `y=-1.5`, font 12 (CSS `scale(0.75)` of 16) | absolute; `transform: scale(0.75) translate(0,-1.5)` |
| Standard field | variant `padTop` 16 (= `MuiInput` margin-top) + field 32/29; content pad `4\|1 / 0 / 5`; underline at bottom 1/2 | same computed CSS |
| Autocomplete | Nested `<Select>` | Inherits Select layouts |
| Radius / colors (outlined) | `MuiOutlinedInput/*` interim aliases | theme `shape.borderRadius` 4 in PP RE |

**Do not invent a Material UI float-on-notch mode for Outlined** in this set — Outlined stays ReX-external. Do not “unify” Filled/Standard to external labels unless the coded theme gains matching overrides.

**Browser verification (2026-03-19)** — `/kitchen-sink` Theme = Research Exchange (Variants + Select Filled/Standard rows added):

| Check | Figma | Live ReX | Verdict |
| --- | --- | --- | --- |
| Outlined composition/metrics | External, gap 8, 56/40, pad 14, focus 2 | Same | Match |
| Filled composition/metrics | Absolute label in field, 56/48, pad 25/12/8/12 | Same | Match |
| Standard composition | Absolute shrink above underline | Same | Match |
| Label line-box (outlined) | text 14 → container 22 | ~20px label box | Minor totalH 78 vs ~84 |

## Related docs

- [Figma Code Connect Runbook](figma-code-connect-runbook.md) — prop → React mappings  
- [Figma MCP Guidance](../FIGMA_MCP_GUIDANCE.md) — do not hard-code Figma visuals past the theme  
- [Theme Guide](theme-guide.md) — coded theme copy/paste  
- [MUI Best Practices](MUI_BEST_PRACTICES.md) — prefer theme tokens in app code  

## Change log

- **2026-03-19** — Alert close: swapped StarSharp→`CloseFilled`; IconButton Inherit / Inherit (white); fills→`MuiAlert/color/{sev}/text` or `filled/contrastText` (MUI `color="inherit"` + internal Close icon).
- **2026-03-19** — SnackbarContent (`6586:47085`): `MuiSnackbarContent/*` tokens; palette `_components/snackbar/fill` mode-corrected (ReX `#303030` ≠ old `#313130`); `color`→white; Message wrapper padY 8; action padL 16; Snackbar Paper fill cleared. Kitchen-sink gained static SnackbarContent demos.
- **2026-03-19** — Optional alias cleanup: `MuiAlert/paddingX`→`spacing/2`, `message/paddingY`→`spacing/1`; `_components/switch/slideFill` UAEDS→`common/black`. Left literal: padY 6, icon padY 7, title mb 6, borderWidth 1, icon mr 12 (no `spacing/1.5`).
- **2026-03-19** — Alert `_components/alert/*/border`: PP RE/MUI alias `{sev}/light` (was stamped hex e.g. `#95DE64`); UAEDS stays `{sev}/main` (Wiley).
- **2026-03-19** — Alert audit fixes applied: typography `alert/title`→Medium 500 + `alert/description` LH 21 (PP RE/UAEDS); UAEDS Wiley colors (`text`→text.primary, `outlinedText`/`border`→main); Title wrapper `paddingBottom`→`MuiAlert/title/marginBottom` (Text gap 0) on all 12 variants; filled description weight 500.
- **2026-03-19** — Architecture: collections mirror MUI theme keys (`palette` / `typography` / `shape` / `spacing` / `components`); text styles stay in `typography` unless `theme.components` owns the override; document auto-layout gap ≠ scoped CSS margin (pad/wrap; same layers on every variant). Audit correction: Alert `fontFamily` does mode-switch (PP RE→Inter via PP UX Global Tokens).
- **2026-03-19** — Process: added **§1b Paint-channel dump** + acceptance color gate (dump each role’s computed CSS / `--mui-palette-*` before binding; never collapse differing hexes into one severity `main` token).
- **2026-03-19** — Alert colors: text was wrongly bound to `main` (icon). Split to MUI Alert CSS vars — text=`darken(light,0.6)`, icon=`main`, standardBg=`Alert-*StandardBg`, outlined border=`light`. Added palette `_components/alert/{sev}/text|border`; component `MuiAlert/color/{sev}/text|icon|background|border`.
- **2026-03-19** — Alert icon/message CSS: bound `MuiAlert/icon/paddingY`=7 + `marginRight`=12; `MuiAlert/message/paddingY`=8 (from `.MuiAlert-icon` / `.MuiAlert-message` computed styles).
- **2026-03-19** — Alert (`6595:48211`): kitchen-sink ReX = MUI defaults (`MuiAlert` overrides commented out). Created `MuiAlert/*` tokens; fixed Standard fills from `common/white` → severity backgrounds; rebound radius/pad off raw shape/spacing; filled contrast text white; outlined stroke 1 / no fill.
- **2026-03-19** — Added `MuiFilledInput/*` + `MuiInput/*` tokens; bound TextField/Select Filled+Standard (no hardcoded filled top radii — `borderRadius`→shape, `borderRadiusBottom`→`shape/none`). Ensured `shape/none`=0.
- **2026-03-19** — Standard TextField/Select CSS-matched from kitchen-sink computed styles: `MuiInput` margin-top 16 → variant padTop; label absolute `y=-1.5` font 12; field 32/29 with content pad 4|1/0/5; underline pinned to bottom.
- **2026-03-19** — Figma TextField/Select Filled+Standard restored to match ReX kitchen-sink (absolute shrunk labels; filled pad 25/12/8/12, heights 56/48). Outlined stays ReX-external. Dropped “one label model for all variants.”
- **2026-03-19** — Verified vs `/kitchen-sink` Research Exchange; added Variants + Select Filled/Standard demo rows.
- **2026-03-19** — TextField / Select / Autocomplete: Outlined ReX-external + padX 14 / focus 2 / `MuiOutlinedInput/*` tokens; Filled/Standard aligned to stock theme metrics.
- **2026-03-19** — Input fields audit (superseded by apply pass above): documented ReX as layout precedent; noted prior gaps (stroke 3, pad 12, Filled absolute).
- **2026-03-19** — LoadingButton: rebound to `MuiButton/borderRadius` + `MuiButton/color/*` (no separate token group).
- **2026-03-19** — Chip: removed Figma Color=Neutral (20 variants); kept Neutral in coded themes. Added `MuiChip` height/radius/padding + color aliases. Code Connect Neutral mapping removed.
- **2026-03-19** — Radio + Switch: Radio SwitchBase-aligned like Checkbox; Switch padding/track/thumb tokens + color aliases; FCL\|Radio double-pad removed (Switch FCL already clean).
- **2026-03-19** — Checkbox: SwitchBase structure (`padding` 9 + circular radius); color/shape aliases; unchecked→`text.secondary`; FormControlLabel\|Checkbox vertical pad removed to avoid double-counting.
- **2026-03-19** — Retrofit completed set: shape + color interim aliases on Button, IconButton, SvgIcon, Fab, Avatar (no direct instance→`shape`/`palette` binds). Runbook: alias layer lives on `components`; values stay on foundations.
- **2026-03-19** — Avatar: removed size tokens; added shape sub-tokens; “only tokenize what MUI themeates.” Nested Icon → Inherit; auto-layout CENTER.
- **2026-03-18** — Initial runbook. Completed Button, IconButton, Icon/SvgIcon, Fab pilots in UAX-DS Figma library; documented process and decisions for later components.
