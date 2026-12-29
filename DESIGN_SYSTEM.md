# DESIGN_SYSTEM.md — ProTools Studio

Design system defined in `shared/design-system.css` and synchronized with `shared/theme.js`.

## 1. Visual Direction
- **Style:** Modern minimal SaaS productivity platform inspired by clean editorial hierarchy and generous whitespace.
- **Avoided:** Heavy gradients, neon accents, excessive glassmorphism, emoji UI icons, cluttered badges, fake statistics, and oversized disabled grids.

## 2. Color Tokens

| Token | Light Theme (Default) | Dark Theme |
|---|---|---|
| `--pt-bg` | `#F8FAFC` | `#0B1120` |
| `--pt-surface` | `#FFFFFF` | `#151E30` |
| `--pt-surface-subtle` | `#F1F5F9` | `#1E293B` |
| `--pt-primary` | `#2563EB` | `#60A5FA` |
| `--pt-primary-hover` | `#1D4ED8` | `#93C5FD` |
| `--pt-heading` | `#0F172A` | `#F8FAFC` |
| `--pt-body` | `#475569` | `#CBD5E1` |
| `--pt-border` | `#E2E8F0` | `#293548` |
| `--pt-success` | `#15803D` | `#4ADE80` |

## 3. Layout, Spacing & Motion
- **Max Content Width:** `1200px` (`.pt-container`)
- **Spacing Scale:** 8px base (`8, 16, 24, 32, 40, 48, 64, 80px`)
- **Border Radius:** Cards `16px`, Medium surfaces `12px`, Buttons `10px`, Inputs/Nav items `8px`, Pills `9999px`
- **Card Padding:** `24px`, Grid Gap `24px`
- **Interactive Touch Target:** Minimum `44px` height/width for buttons, nav links, mobile toggle, and filter pills
- **Transitions:** `180ms cubic-bezier(0.2, 0, 0, 1)` with `@media (prefers-reduced-motion: reduce)` override

## 4. Bilingual Typography Rules

### English (`html[lang="en"]`)
- Font stack: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Body size: `16px`, line-height `1.65`

### Khmer (`html[lang="km"]`)
- Headings: `'Kantumruy Pro', 'Noto Sans Khmer', sans-serif`
- Body: `'Noto Sans Khmer', 'Kantumruy Pro', sans-serif`
- Body size: `16.5px`, line-height `1.9`
- **Strict Khmer rendering safeguards:**
  - `letter-spacing: 0 !important`
  - `text-transform: none !important`
  - `text-align: left` (never justified)
  - `word-break: normal; overflow-wrap: break-word`
  - Flexible button & card widths/heights so translated labels never clip vowels or stacked subscripts

## 5. Theme Modes & Persistence
- Modes: **Light** (initial default), **Dark**, **System** (`prefers-color-scheme`)
- Storage keys: `protools_theme_mode` + synchronized legacy key `executive_cv_studio_theme`
- `shared/theme.js` executes synchronously in `<head>` before stylesheets render to prevent theme flashing (FOUC).
