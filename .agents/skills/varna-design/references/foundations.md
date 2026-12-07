# Varna foundations

## Density, spacing, and sizing

Use CSS pixels for web and Adobe CEP layout. Check effective width at the host's UI scale. Native Apple and Android surfaces use the platform's points or dp. A 16 px icon is artwork within a larger control.

| Item | Dense desktop panel | Regular desktop | Touch |
| --- | --- | --- | --- |
| Button, select, text or number field | 32 px min height | 36 px min height | 44 CSS px min, 48 dp for Android |
| Icon-only button | 32 × 32 px hit area | 36 × 36 px hit area | 44 × 44 CSS px min |
| Menu item | 32 px min height | 36 px min height | 44 CSS px min |
| Table row | 32 px min, grow for wrapped text | 36 px min | 44 CSS px min for interactive rows |
| Sidebar or inspector | Stack below preview when space is tight | 240–320 px when content fits | Inline or full-width sheet |

Use a 4 px rhythm with 4, 8, 12, 16, 24, 32, 48, and 64 px steps. Use 4–8 px between related controls, 12–16 px within a group, and 24 px between distinct groups. Compact panels start with 8 px outer padding. Use 12–16 px for regular panels and 16–24 px on wider touch surfaces. Use 4 px for tightly nested radius, 8 px for controls, 12 px for cards, and 20 px for sheets. A pill fits toggles and chip-like values. Allow growing height for long control labels and stacked form fields.

## Responsive layout

Size against the actual content container. Place the primary action and status where they remain reachable when the panel shrinks.

- **Adobe panel, 240–399 CSS px.** One field column. Wrap a short group only when each item retains its label and target. Stack preview and inspector. The preview, table, or timeline may keep a dedicated scroll region for spatial data.
- **Adobe panel, 400–699 CSS px.** Allow two field columns where labels, values, units, and targets fit. Move the inspector beside the preview only when both remain usable.
- **Adobe panel, 700 CSS px and up.** Use a split view when the task benefits from a persistent inspector. Keep its divider keyboard-operable. Leave horizontal scrolling to inherently spatial regions or intentional navigation overflow.
- **Web or touch product.** Start with 4 layout columns below 600 CSS px, 8 from 600–1023, and 12 from 1024. Switch to a split view when both panes meet their minimum content width. Apply safe-area insets, dynamic text, and touch sizing independently of viewport width. A hybrid laptop still needs touch-sized controls when touch is used.
- Keep RTL direction in layout via logical properties. Mirror directional navigation. Keep numeric values and timecodes ordered correctly. At 200% zoom, verify controls and focus remain reachable. Check reflow at 320 CSS px where WCAG reflow applies.

## Typography and icons

Use Inter for Latin UI or the existing product's comparable system face, Vazirmatn for Persian, and tabular digits for times, dimensions, and numeric comparisons. Use 12 px for dense metadata or labels, 14 px for body, 16–18 px for panel section titles, and 24 or 32 px for page-level titles. For web forms on touch use 16 px when feasible, especially on iOS. Use 1.5 line-height for UI copy and around 1.6 for multiline Persian. Test connected letters, tall diacritics, mixed-script labels, and ZWNJ. Let primary labels wrap. Provide access to full names where a compact view elides secondary data.

Use one line-icon family per product surface, with consistent optical weight. Choose 16 px for panel glyphs, 20 px for regular toolbar glyphs, 24 px for touch glyphs, and an independent hit area. Use labels for unfamiliar icons. Give icon-only buttons a stable accessible name and avoid labeling decorative glyphs.

## Color and materials

Use semantic roles for surface, field, border, ink, muted text, accent, focus, success, warning, and danger. The palette in [tokens.json](tokens.json) covers light and dark defaults. Preserve existing project theme overrides. Check the actual composite background for translucent surfaces. Use 4.5:1 for normal text, 3:1 for WCAG-defined large text, and 3:1 for relevant component boundaries, indicators, and focus. Pair status colors with text or an icon with a name. Keep elevation limited to panels that need separation, and reserve translucency for surfaces with a stable contrast fallback.

## Motion and interaction

Start with 100–150 ms for feedback, 200–300 ms for a transition, and 300–500 ms for a complex change that benefits from visual continuity. Acknowledge a press immediately. Provide progress and cancellation for long work where the operation supports it. Keep transitions interruptible and draw from the current visual state. Prefer opacity and transform for routine motion. Respect reduced motion, and stop decorative preview loops when offscreen or idle. A drag needs an equivalent keyboard or button path if the operation is possible without continuous spatial input. Keep interface motion separate from authored animation, so accessibility settings do not alter project exports.

For platform guidance and exact accessibility definitions, see [official sources](sources.md).
