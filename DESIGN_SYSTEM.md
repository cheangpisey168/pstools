# DESIGN_SYSTEM.md — ProTools Studio V2.0

Implemented via CSS variables in `src/styles/theme.css`, `src/styles/typography.css`, and Tailwind CSS v4 in `src/styles/global.css`.

## Color Tokens
| Token | Light Theme (Default) | Dark Theme |
|---|---|---|
| `--bg` | `#F8FAFC` | `#0B1120` |
| `--surface` | `#FFFFFF` | `#151E30` |
| `--surface-elevated` | `#F1F5F9` | `#1E293B` |
| `--primary` | `#2563EB` | `#60A5FA` |
| `--primary-hover` | `#1D4ED8` | `#93C5FD` |
| `--heading` | `#0F172A` | `#F8FAFC` |
| `--body` | `#475569` | `#CBD5E1` |
| `--muted` | `#64748B` | `#94A3B8` |
| `--border` | `#E2E8F0` | `#293548` |
| `--success` | `#15803D` | `#4ADE80` |
| `--danger` | `#DC2626` | `#F87171` |

## Layout & Accessibility
- Max container width: `1200px` (`.pt-container`)
- 8px spacing scale, `12px–16px` card radii, `10px` button radius
- Minimum `44px` interactive touch targets across header, buttons, and mobile navigation
- Synchronous pre-paint theme script in `BaseLayout.astro` prevents Light/Dark/System FOUC
- Reduced motion respected via `@media (prefers-reduced-motion: reduce)`

## Typography
- **English:** `Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` (16px body, 1.65 line-height)
- **Khmer (`html[lang="km"]`):** Headings `Kantumruy Pro`, Body `Noto Sans Khmer` (16.5px body, 1.9 line-height, `letter-spacing: 0`, `text-transform: none`, left-aligned, flexible wrapping)
