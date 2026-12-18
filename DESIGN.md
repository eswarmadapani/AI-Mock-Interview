# AI Mocker — Grok-Inspired Design System (`DESIGN.md`)

> **Aesthetic Philosophy:** "Radical calm" & utilitarian engineering minimalism. Zero-clutter canvas, centered command/composer-style focal points, flat hoverable list rows instead of noisy gradient cards, dark-mode-first feel (`#1e1d1d`) with a crisp warm-ivory light mode (`#f9f8f7`).

---

## 1. Color Palette & Semantic Tokens

All tokens are defined as CSS custom properties in `app/globals.css` under `:root` (Light Mode) and `.dark` (Dark Mode), and mapped into Tailwind v4 `@theme inline` so standard Tailwind/shadcn utilities (`bg-background`, `text-foreground`, `bg-card`, `border-border`, `bg-primary`, etc.) automatically resolve to these values.

### Surface & Canvas Tokens

| Token | Dark Mode (`.dark`) | Light Mode (`:root`) | Usage |
| :--- | :--- | :--- | :--- |
| `--grok-bg` | `#1e1d1d` | `#f9f8f7` | Main page canvas background |
| `--grok-surface-elevated` | `#191919` | `#fefefc` | Command/composer bars, elevated input surfaces |
| `--grok-surface-card` | `#282726` | `#fefefc` | Cards, panels, sidebars, dialog surfaces |
| `--grok-surface-popover` | `#282726` | `#fefefc` | Dropdowns, popovers, toasts |
| `--grok-surface-glass` | `rgba(40, 39, 38, 0.66)` | `rgba(254, 254, 252, 0.82)` | Sticky top navigation / translucent headers (`backdrop-filter: blur(16px)`) |
| `--grok-surface-hover` | `rgba(255, 255, 255, 0.06)` | `rgba(44, 44, 43, 0.04)` | Flat row hover, ghost button hover |
| `--grok-surface-active` | `rgba(255, 255, 255, 0.10)` | `rgba(44, 44, 43, 0.08)` | Active nav pill / selected row background |

### Border Tokens

| Token | Dark Mode (`.dark`) | Light Mode (`:root`) | Usage |
| :--- | :--- | :--- | :--- |
| `--grok-border-primary` | `#5f5e59` | `#d4d3cf` | Focused inputs, active interactive borders |
| `--grok-border-secondary` | `#383836` | `#e6e5e3` | Standard `1px` card, panel, and button outlines |
| `--grok-border-tertiary` | `rgba(255, 255, 255, 0.06)` | `#f0efed` | Hairline dividers (`0.5px`–`1px`) between list rows |

### Text Tokens

| Token | Dark Mode (`.dark`) | Light Mode (`:root`) | Usage |
| :--- | :--- | :--- | :--- |
| `--grok-text-primary` | `#e6e5e3` | `#2c2c2b` | Headings, body copy, primary labels |
| `--grok-text-secondary` | `rgba(230, 229, 227, 0.65)` | `rgba(44, 44, 43, 0.62)` | Subtitles, metadata, descriptions |
| `--grok-text-tertiary` | `rgba(230, 229, 227, 0.47)` | `rgba(44, 44, 43, 0.44)` | Placeholders, timestamps, kbd hints |
| `--grok-text-inverted` | `#1e1d1d` | `#ffffff` | Text inside primary solid buttons |

### Action & Semantic Status Tokens

| Token | Dark Mode (`.dark`) | Light Mode (`:root`) | Usage |
| :--- | :--- | :--- | :--- |
| `--grok-btn-primary-bg` | `#e6e5e3` | `#2c2c2b` | Primary solid CTA button fill |
| `--grok-btn-primary-hover` | `#f8f8f7` | `#40403e` | Primary solid CTA button hover |
| `--grok-btn-primary-text` | `#1e1d1d` | `#ffffff` | Primary solid CTA button label |
| `--grok-btn-secondary-border` | `#383836` | `#e6e5e3` | Secondary outline button border |
| `--grok-btn-secondary-hover` | `rgba(255, 255, 255, 0.06)` | `rgba(44, 44, 43, 0.05)` | Secondary outline button hover |
| `--grok-accent` | `#1084fe` | `#1084fe` | Active focus rings, links, live indicators, AI highlights |
| `--grok-accent-hover` | `#4b9bff` | `#006fe6` | Hover state for accent actions |
| `--grok-success` | `#00c972` | `#05a95f` | Completed interviews, passing scores, ready states |
| `--grok-warn` | `#ff9800` | `#d77f02` | Mid-range scores, timers under threshold, hints |
| `--grok-danger` | `#ff263c` | `#ff263c` | Recording active pulse, destructive actions, errors |

---

## 2. Typography & Scale

- **Font Families**:
  - Sans: `var(--font-geist-sans)` (`Geist`, system fallback)
  - Mono: `var(--font-geist-mono)` (`Geist Mono`, monospace fallback)
- **Type Scale**:
  - **Hero / Display**: `28px`–`36px` (`text-[28px] sm:text-[36px]`), weight `500`–`600`, `tracking-[-0.025em]`, `leading-[1.15]`, `text-wrap: balance`.
  - **Page / Section Heading**: `20px`–`24px`, weight `500`–`600`, `tracking-[-0.02em]`.
  - **Card / Panel Title**: `16px`–`18px`, weight `500`–`600`, `tracking-[-0.01em]`.
  - **Body**: `15px` (`text-[15px]`), weight `400`–`500`, `leading-[24px]`.
  - **Toolbar / Menu / Button Label**: `13px`–`14px`, weight `500`.
  - **Hint / Caption / Micro-label**: `12px`, `--grok-text-tertiary`.
  - **Monospace (`font-mono`)**: Strictly used for interview timers, numeric scores/rubrics, question indices (`01 / 05`), keyboard shortcuts, and technical scratchpads.

---

## 3. Radii, Borders & Elevation

- **Border Radii**:
  - `--grok-radius-pill`: `999px` (`rounded-full`) — Primary/secondary buttons, status pills, filter chips, theme toggle.
  - `--grok-radius-composer`: `28px` — Centered prompt/command-style composer bars & hero interactive containers.
  - `--grok-radius-overlay`: `20px` — Modals, dialogs, floating popovers.
  - `--grok-radius-card`: `18px` — Feature cards, interview cards, rubric summary cards.
  - `--grok-radius-panel`: `16px` — Studio panes (video/webcam frame, question panel, scratchpad).
  - `--grok-radius-control`: `10px` — Flat hoverable list rows, dropdown menu items, compact inputs.
- **Borders**:
  - Standard containers use `1px solid var(--grok-border-secondary)`.
  - Internal dividers and row separators use `1px solid var(--grok-border-tertiary)` (or `.grok-hairline`).
  - Interactive focus uses `1px solid var(--grok-border-primary)` or subtle `0 0 0 2px rgba(16, 132, 254, 0.22)`.
- **Elevation / Shadows**:
  - Minimal shadows; rely on surface contrast and `1px` borders rather than heavy drop shadows.
  - Dark mode shadow: `0 2px 6px rgba(0, 0, 0, 0.12), 0 8px 12px rgba(0, 0, 0, 0.10)` (`--grok-shadow-md`).
  - Light mode shadow: `0 2px 8px rgba(44, 44, 43, 0.06), 0 6px 16px rgba(44, 44, 43, 0.04)` (`--grok-shadow-md`).

---

## 4. Utility Classes Available in `app/globals.css`

Workers can use CSS variables directly (e.g. `bg-[var(--grok-bg)] text-[var(--grok-text-primary)]`) or these semantic classes:

- `.grok-card`: `background: var(--grok-surface-card); border: 1px solid var(--grok-border-secondary); border-radius: var(--grok-radius-card);`
- `.grok-panel`: `background: var(--grok-surface-card); border: 1px solid var(--grok-border-secondary); border-radius: var(--grok-radius-panel);`
- `.grok-composer`: `background: var(--grok-surface-elevated); border: 1px solid var(--grok-border-secondary); border-radius: var(--grok-radius-composer); box-shadow: var(--grok-shadow-md);`
- `.grok-glass`: `background: var(--grok-surface-glass); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border-bottom: 1px solid var(--grok-border-tertiary);`
- `.grok-row`: Flat list row with `border-radius: var(--grok-radius-control)` and hover background `var(--grok-surface-hover)`.
- `.grok-btn-primary`: Pill-shaped (`999px`) solid button using `--grok-btn-primary-bg` / `--grok-btn-primary-text` with smooth hover to `--grok-btn-primary-hover`.
- `.grok-btn-secondary`: Pill-shaped (`999px`) transparent outline button with `1px solid var(--grok-btn-secondary-border)` and hover `--grok-btn-secondary-hover`.
- `.grok-pill`: Compact pill badge/chip (`999px`) with `1px solid var(--grok-border-secondary)`.
- `.grok-kbd`: Monospace keyboard shortcut badge (`6px` radius, `var(--grok-surface-hover)`, `var(--grok-border-secondary)`).

---

## 5. Layout & Component Rules

1. **No Rainbow Gradients or Glassmorphism Overload**:
   - Eliminate decorative multi-color gradient backgrounds (`from-purple-600 to-blue-600`, neon blobs, etc.).
   - Reserve color strictly for semantic status (`--grok-accent`, `--grok-success`, `--grok-warn`, `--grok-danger`) and the existing brand SVG logo.
2. **Centered Command-Style Focal Points**:
   - Landing hero and Dashboard "New Interview" entry should feel like a calm, centered command/composer workspace with generous whitespace (`max-w-5xl` or `max-w-6xl` containers).
3. **Flat Hoverable Lists Over Noisy Cards**:
   - Question banks, interview lists, and rubric breakdowns should favor clean `1px` bordered containers or flat hoverable rows (`.grok-row`) with crisp typographic hierarchy and monospace metadata.
4. **Sticky Translucent Header**:
   - Top navigation uses `.grok-glass` (`h-14` / `56px`), minimal pill navigation links, and a compact pill theme toggle + user control.
5. **Interview Studio**:
   - Split-pane utilitarian layout: clean `16px`-radius panels (`--grok-surface-card` / `--grok-surface-elevated`), monospace countdown timer, subtle recording pulse (`--grok-danger`), and distraction-free scratchpad.
6. **Dark-First, Dual-Theme Parity**:
   - `app/layout.js` initializes `<html className="dark">` so SSR renders dark-first; `ThemeProvider` handles toggling `.dark` cleanly. Every component must look crisp in both `.dark` (`#1e1d1d`) and `:root` light (`#f9f8f7`) using the semantic tokens above.
