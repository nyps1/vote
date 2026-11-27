# Page Override: Kaohsiung Qingxiang 2026 Voter Guide (`voter-guide.md`)

> Overrides `design-system/kaohsiung-qingxiang-2026-voter-guide/MASTER.md` color tokens to satisfy the user's explicit aesthetic specification (**warm beige background + dark charcoal gray typography**) while preserving `ui-ux-pro-max` Accessible & Ethical Civic Editorial standards (WCAG 2.2 AA/AAA contrast, 44x44px touch targets, SVG-only iconography, subtle motion with `prefers-reduced-motion`).

## 1. Custom Warm Beige & Dark Charcoal Token Palette

| Token | Hex | Contrast vs. `#F5F0E6` | Role |
| :--- | :--- | :---: | :--- |
| `--color-bg-canvas` | `#F5F0E6` | 1.0:1 | Warm Paper Beige main page background |
| `--color-bg-surface` | `#FBF8F1` | — | Soft Ivory Cream card and panel background |
| `--color-bg-muted` | `#EAE2D3` | — | Sandstone Beige subtle surface (filters, tracks, tables) |
| `--color-bg-hover` | `#E3D9C6` | — | Interactive hover surface |
| `--color-border` | `#D8CEBC` | — | Warm Linen 1px structural dividers |
| `--color-border-strong` | `#AEA28C` | 2.1:1 | Emphasized borders & input outlines |
| `--color-text-primary` | `#2D2B28` | **12.2:1 (AAA)** | Deep Warm Charcoal Gray headings & body text |
| `--color-text-secondary` | `#4F4B45` | **7.6:1 (AAA)** | Secondary descriptions, metadata, candidate bios |
| `--color-text-muted` | `#635E56` | **5.6:1 (AA+)** | Captions, legal footnotes, subtle labels |
| `--color-accent-charcoal` | `#35322E` | **10.9:1 (AAA)** | Active tabs, primary buttons (with `#FBF8F1` text) |
| `--color-accent-terracotta` | `#8F4F24` | **5.3:1 (AA)** | Highlighted interactive accents & active indicators |
| `--color-pro-bg` / `--color-pro-text` | `#E5ECE7` / `#2E4D3B` | **8.1:1 (AAA)** | Referendum Pro argument semantic badge (calm editorial sage) |
| `--color-con-bg` / `--color-con-text` | `#F1E3DE` / `#703828` | **7.8:1 (AAA)** | Referendum Con argument semantic badge (calm editorial clay) |

## 2. Official Ballot Paper Swatches (Informational Visual Encoding + Text Label)

- **Mayor Ballot (淺黃色)**: Fill `#F3E2A0`, Border `#BFA75A`, Text `#2D2B28`
- **District 4 Councilor Ballot (白色)**: Fill `#FFFFFF`, Border `#AEA28C`, Text `#2D2B28`
- **Qingxiang Li Chief Ballot (粉紅色)**: Fill `#F2CED4`, Border `#BA868F`, Text `#2D2B28`
- **Referendum Case 22 Ballot (白色)**: Fill `#FFFFFF`, Border `#AEA28C`, Text `#2D2B28`

## 3. Typography & Rhythm

- **Headings**: `'Noto Serif TC', 'Newsreader', Georgia, serif` (Civic Gazette editorial clarity)
- **Body & Controls**: `'Noto Sans TC', 'Atkinson Hyperlegible', system-ui, sans-serif` (Base 16px, line-height 1.7)
- **Tabular Data & Codes**: `'JetBrains Mono', ui-monospace, monospace` (`font-variant-numeric: tabular-nums`)
- **Spacing Rhythm**: 4px / 8px scale (`--space-xs` 4px through `--space-3xl` 64px)

## 4. Accessibility & Interaction Contracts (`ui-ux-pro-max` Checklist)

- Visible 2px focus ring (`outline: 2px solid #2D2B28; outline-offset: 2px`) on every interactive control.
- Zero emojis as UI icons; all iconography rendered via `lucide-vue-next` (`stroke-width: 1.75`, `aria-hidden="true"` when paired with text).
- Native `<button>`, `<nav>`, `<main>`, `<section>`, WAI-ARIA `tablist`/`tab`/`tabpanel`, and `aria-pressed` states.
- Minimum 44px touch target height on all filter chips, tabs, buttons, and neighborhood buttons.
- `@media (prefers-reduced-motion: reduce)` disables all non-essential transitions and chart animations.
- Full-width horizontal overflow prevented at 375px, 768px, 1024px, and 1440px breakpoints.
