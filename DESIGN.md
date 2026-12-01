# DESIGN.md: QuestUI Adaptation for Global Video Game BI Dashboard

## Visual Direction & Dial
- **Identity**: QuestUI Fantasy RPG Ledger adapted for Business Intelligence analytics (ornate dark brown parchment palette, dual-serif typography with Cinzel headings and Spectral body, angular 2px/4px/6px radii, and Fira Code tabular figures).
- **Design Read**: Executive BI dashboard styled with QuestUI dark warm parchment aesthetics, dial `ENERGY 2 / RHYTHM 2 / MOTION 2`.

## Color Tokens (R-25 WCAG AA Verified)
- **Background**: `#1A0F0A` (deep warm umber)
- **Surface Default (Cards)**: `#2C1A10`
- **Surface Elevated (Filter Bar, Table Header, Modal, Tooltip)**: `#3D2517`
- **Text Primary (Parchment)**: `#F5E6D3` (`13.58:1` on `#2C1A10`)
- **Text Muted**: `#BFA98A` (`7.33:1` on `#2C1A10`)
- **Primary Gold**: `#CA8A04` (`5.66:1` on `#2C1A10`, `#1A0F0A` button ink `6.40:1`, hover `#B8780A` `5.13:1`, light gold `#DAA520` `6.36:1` on `#3D2517`)
- **Success Green**: `#22C55E` (`7.30:1` on `#2C1A10`)
- **Accessible Crimson (from Secondary Deep Red `#991B1B`)**: `#EF4444` for non-text chart fills (`4.42:1` on `#2C1A10`), `#F87171` for error/alert text (`6.01:1` on `#2C1A10`), `#7F1D1D` surface with `#F5E6D3` text (`8.18:1`)
- **Accessible Royal Purple (from Tertiary `#581C87`)**: `#A855F7` for non-text chart fills (`4.20:1` on `#2C1A10`), `#C084FC` for text accents (`6.30:1` on `#2C1A10`), `#581C87` surface with `#F5E6D3` text (`8.88:1`)
- **Borders**: `#5C3D2E` for decorative card hairlines; `#8B6F56` / `#9E7B56` for interactive control borders (`3.57:1` to `4.29:1` non-text contrast >= `3.0:1`)

## Typography
- **Headlines & UI Labels**: `Cinzel` (serif)
- **Body & Analytical Insights**: `Spectral` (serif)
- **Tabular Figures & Code**: `Fira Code` (monospace)

## Radii & Spacing (Rounded Rectangle Override)
- `4px - 6px` (`rounded-sm` / `rounded-md`): swatches, checkboxes, chips, tags, mode toggle pills
- `8px` (`rounded-lg`): buttons, inputs, selects, pagination controls
- `12px` (`rounded-xl`): inner callout panels, tooltips, popover menus, sub-cards
- `16px` (`rounded-2xl`): outer cards, chart frames, tables, and modal dialogs

## Antislop Conflict Resolutions (Recorded)
- **R-11 (Border Radius Override)**: Per explicit owner request, sharp QuestUI `2px`/`4px` corners are updated to a clear rounded-rectangle hierarchy (`6px` chips -> `8px` controls -> `12px` inner panels -> `16px` cards/modals) without collapsing everything into `rounded-full` pills.
- **R-13 (Glow Dose Cap)**: Gold glow (`#CA8A04`) is applied only as a focus accent on 1-2 focal elements (the Hero KPI card and active primary action/focus), rather than all cards and panels simultaneously.
- **R-06 (Wide-Tracked Uppercase Labels)**: Chips and small labels use `Cinzel` in natural title/sentence case without forced uppercase or wide letter-spacing.
- **R-25 (WCAG AA Contrast Hard Gate)**: `#991B1B` (`2.00:1`), `#581C87` (`1.53:1`), and `#5C3D2E` interactive borders (`1.71:1`) on `#2C1A10` are upgraded in luminance (`#EF4444`/`#F87171`, `#A855F7`/`#C084FC`, `#8B6F56`/`#9E7B56`) so all text meets `4.5:1` and non-text UI/charts meet `3.0:1`.
