# Design System & Visual Style Guide

A flat, border-driven SaaS / enterprise design system built with **Tailwind CSS**, **Radix UI**, and **Lucide React**. Copy this file into any new project (or reference it directly when prompting an AI coding assistant) to reproduce the exact visual language, color palette, typography, and component styling.

---

## 1. Design Philosophy

* **Flat & Border-Driven (Zero Shadows):** Drop shadows are disabled globally (`box-shadow: none !important`). Depth and hierarchy are communicated through **surface contrast** (`#F8FAFC` canvas vs. `#FFFFFF` cards/chrome) and crisp **1px hairline borders** (`#E2E8F0` / `#CBD5E1`).
* **Indigo + Cool Slate Palette:** A focused indigo `brand` scale paired exclusively with cool Tailwind `slate` neutrals (never warm grays or pure `#000000`).
* **Consistent Tinted Semantics:** All status badges, priority indicators, alerts, and KPI icon tiles follow the same formula: `bg-{color}-50`, `text-{color}-700`, `border-{color}-200`.
* **Minimal Chrome:** Scrollbars are visually hidden globally while preserving native scroll behavior.
* **Clean Typography:** `Inter` with tight tracking on headings, tabular/clear hierarchy, and crisp uppercase micro-labels for table headers and section eyebrows.

---

## 2. Color Palette

### Primary Brand Scale (Indigo)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `brand-50` | `#F0F4FF` | Tinted badges, active/unread row backgrounds, icon containers |
| `brand-100` | `#E0E9FF` | Active count pills, soft pill highlights |
| `brand-200` | `#C7D5FE` | Tinted badge borders, `::selection` highlight background |
| `brand-300` | `#A4B6FC` | Soft decorative accents |
| `brand-400` | `#8093F8` | Search input focus border |
| `brand-500` | `#5D6DF1` | Focus rings (`ring-brand-500/30`), unread indicator dots |
| `brand-600` | `#4449E0` | **Primary buttons**, links, active tab underline, checkboxes |
| `brand-700` | `#3838C1` | Primary button hover, eyebrow labels, tinted badge text |
| `brand-800` | `#30309C` | Link hover states |
| `brand-900` | `#2C2F7A` | `::selection` text |
| `brand-950` | `#1C1D4D` | Deepest brand accent |

### Semantic CSS Variables (`:root`)

| CSS Variable | HSL | Hex Equivalent | Role |
| :--- | :--- | :--- | :--- |
| `--background` | `0 0% 100%` | `#FFFFFF` | Card, modal, popover, and panel surfaces |
| `--foreground` | `222 47% 11%` | `#0F1729` | Primary headings & text |
| `--card` / `--popover` | `0 0% 100%` | `#FFFFFF` | Elevated flat surfaces |
| `--primary` | `241 52% 57%` | `#5A58CA` | Theme primary accent |
| `--primary-foreground` | `0 0% 100%` | `#FFFFFF` | Text on primary backgrounds |
| `--secondary` / `--muted` / `--accent` | `210 40% 96%` | `#F1F5F9` | Subtle muted fills (`slate-100`) |
| `--muted-foreground` | `215 16% 47%` | `#65758B` | Secondary descriptions & metadata |
| `--destructive` | `0 84% 60%` | `#EF4343` | Errors & destructive actions |
| `--destructive-foreground` | `0 0% 98%` | `#FAFAFA` | Text on destructive fills |
| `--border` / `--input` | `214 32% 88%` | `#D7DFEA` | Default hairline borders |
| `--ring` | `241 52% 57%` | `#5A58CA` | Focus ring token |
| `--sidebar-background` | `0 0% 100%` | `#FFFFFF` | Sidebar background |
| `--sidebar-foreground` | `222 47% 11%` | `#0F1729` | Sidebar text |
| `--sidebar-accent` | `214 32% 95%` | `#EEF2F6` | Sidebar active/hover item fill |
| `--sidebar-border` | `214 32% 91%` | `#E1E7EF` | Sidebar divider border |

### Neutral Surfaces & Text Hierarchy (Tailwind `slate`)

| Role | Tailwind Class | Hex |
| :--- | :--- | :--- |
| Page Canvas (`body`) | `bg-slate-50` | `#F8FAFC` |
| Cards / Sidebar / Header / Modals | `bg-white` | `#FFFFFF` |
| Table Headers / Subtle Surfaces | `bg-slate-50/80` or `bg-slate-100` | `#F8FAFC` / `#F1F5F9` |
| Structural Borders (Cards, Tables, Header) | `border-slate-200` | `#E2E8F0` |
| Control Borders (Inputs, Outline Buttons) | `border-slate-300` | `#CBD5E1` |
| Row / List Dividers | `divide-slate-100` / `border-slate-100` | `#F1F5F9` |
| Primary Text & Headings | `text-slate-900` | `#0F172A` |
| Body Text & Form Labels | `text-slate-700` / `text-slate-600` | `#334155` / `#475569` |
| Muted Text, Descriptions, Table Headers | `text-slate-500` | `#64748B` |
| Placeholders, Icons, Timestamps | `text-slate-400` | `#94A3B8` |
| Modal Backdrop | `bg-slate-900/40 backdrop-blur-[2px]` | `rgba(15, 23, 42, 0.4)` |

### Semantic Status, Feedback & Badge Tones

| Semantic Role | Tinted Badge / Alert Classes | Solid Accent (Toasts / Actions / Dots) |
| :--- | :--- | :--- |
| **Brand / Default** | `bg-brand-50 text-brand-700 border-brand-200` | `bg-brand-600` (`hover:bg-brand-700`) |
| **Success / Positive** | `bg-emerald-50 text-emerald-700 border-emerald-200` | `bg-emerald-500` / `text-emerald-600` |
| **Info / Active** | `bg-blue-50 text-blue-700 border-blue-200` | `bg-blue-500` / `text-blue-600` |
| **Warning / Caution** | `bg-amber-50 text-amber-700 border-amber-200` | `bg-amber-500` / `text-amber-600` |
| **Danger / Error / Urgent** | `bg-rose-50 text-rose-700 border-rose-200` | `bg-rose-600` (`hover:bg-rose-700`) / `bg-rose-500` |
| **Secondary Positive** | `bg-teal-50 text-teal-700 border-teal-200` | `bg-teal-600` |
| **Neutral / Archived** | `bg-slate-100 text-slate-700 border-slate-200` | `bg-slate-500` |
| **Categorical Accents** | `purple`, `indigo`, `orange` (`-50` / `-700` / `-200`) | `bg-*-600` |

### Avatar Colors

```ts
export const AVATAR_COLORS = [
  'bg-brand-600',
  'bg-emerald-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-purple-600',
  'bg-cyan-600',
  'bg-indigo-600',
  'bg-pink-600',
  'bg-teal-600',
  'bg-orange-600',
];
```

---

## 3. Typography

* **Font Family:** `Inter`, fallback `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
* **Weights Loaded:** `400` (Regular), `500` (Medium), `600` (Semibold), `700` (Bold)
* **Rendering:** `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;`

| Element | Tailwind Classes |
| :--- | :--- |
| **Page Title (`<h1>`)** | `text-xl sm:text-2xl font-semibold tracking-tight text-slate-900` |
| **KPI Stat Value** | `text-2xl font-semibold tracking-tight text-slate-900` |
| **Card / Modal Title** | `text-base font-semibold text-slate-900` |
| **Body / Table Cell / Input** | `text-sm text-slate-700` (or `text-slate-900` for primary values) |
| **Form Label** | `text-sm font-medium text-slate-700 mb-1.5` |
| **Subtitle / Description** | `text-sm text-slate-500` |
| **Eyebrow / Section Heading** | `text-[11px] font-semibold uppercase tracking-wider text-brand-700` (or `text-slate-500`) |
| **Table Column Header** | `text-[11px] font-semibold uppercase tracking-[0.04em] text-slate-500` |
| **Badges / Hints / Validation** | `text-xs` (`12px`) |
| **Micro Metadata / Timestamps** | `text-[11px] text-slate-400` |

---

## 4. Layout & Spacing

### Application Shell
* **Sidebar:** Collapsible left navigation rail — `16rem` (`256px`) expanded, `3rem` (`48px`) icon-only collapsed, `18rem` (`288px`) mobile slide-over sheet. White background (`bg-sidebar`) with `1px` right border (`border-sidebar-border`).
* **Top Header:** `h-16` (`64px`), `sticky top-0 z-20`, `border-b border-slate-200/80 bg-white/95 backdrop-blur`. Left side holds mobile menu trigger + `max-w-xl` global search input; right side holds utility icon buttons, notifications popover, and user menu trigger pill.
* **Main Content Area:** Centered responsive container on `bg-slate-50`:
  ```html
  <main class="min-w-0 flex-1 overflow-y-auto px-4 sm:px-6 py-6 max-w-[1600px] w-full mx-auto">
  ```
* **Page Header Rhythm:** `mb-6` bottom margin, optional breadcrumb trail (`text-xs text-slate-500`), title/description on left, action buttons wrapped on right (`flex items-center gap-2 flex-wrap`).

### Authentication Pages
* Full-viewport centered layout on `bg-slate-50 px-6 py-12`.
* Single card container: `w-full max-w-[26rem] rounded-2xl border border-slate-200 bg-white p-8 sm:p-10`.

---

## 5. Border Radius & Component Recipes

Base radius token: `--radius: 0.5rem` (`8px`).

| Surface / Control | Radius | Key Tailwind Recipe |
| :--- | :--- | :--- |
| **Buttons** | `rounded-md` | `inline-flex items-center justify-center rounded-md border font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1` <br>Sizes: `sm: h-8 px-3 text-xs`, `md: h-10 px-4 text-sm`, `lg: h-11 px-5 text-sm` |
| **Primary Button** | `rounded-md` | `bg-brand-600 hover:bg-brand-700 text-white border-brand-600` |
| **Secondary Button** | `rounded-md` | `bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-200` |
| **Outline Button** | `rounded-md` | `bg-white hover:bg-slate-50 text-slate-700 border-slate-300` |
| **Ghost Button** | `rounded-md` | `bg-transparent hover:bg-slate-100 text-slate-700 border-transparent` |
| **Danger Button** | `rounded-md` | `bg-rose-600 hover:bg-rose-700 text-white border-rose-600` |
| **Inputs & Textareas** | `rounded-md` | `h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 disabled:bg-slate-50 disabled:text-slate-500` |
| **Header Search Input** | `rounded-lg` | `h-10 rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-3 text-sm focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-500/15` |
| **Cards** | `rounded-lg` | `bg-white border border-slate-200 rounded-lg p-5` |
| **KPI Stat Cards** | `rounded-lg` | Card (`p-4 sm:p-5`) with `text-xs font-medium text-slate-500` label, `text-2xl font-semibold text-slate-900` value, and a `h-9 w-9 rounded-lg border` tinted icon tile on the top right |
| **Tables** | `rounded-lg` | Wrapper: `overflow-x-auto border border-slate-200 rounded-lg bg-white` <br>Head: `bg-slate-50/80 border-b border-slate-200` <br>Body: `divide-y divide-slate-100`, row hover `hover:bg-slate-50`, cells `px-4 py-3 text-sm text-slate-700` |
| **Status Badges** | `rounded-md` | `inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium` with leading `<span class="w-1.5 h-1.5 rounded-full bg-current opacity-70" />` |
| **Tabs (Underline)** | — | Container `border-b border-slate-200`; active `border-b-2 -mb-px border-brand-600 text-brand-700`; inactive `border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300` |
| **Tabs (Pill)** | `rounded-md` | Container `bg-slate-100 p-1 rounded-md gap-1`; active `bg-white text-slate-900 border border-slate-200`; inactive `text-slate-600 hover:text-slate-900 border border-transparent` |
| **Popovers / Dropdowns** | `rounded-xl` | `overflow-hidden rounded-xl border border-slate-200 bg-white` |
| **Modals** | `rounded-[2px]` or `rounded-lg` | Backdrop `bg-slate-900/40 backdrop-blur-[2px]`; surface `bg-white border border-slate-200 max-h-[90vh]`; footer `px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end gap-2` |
| **Toasts** | `rounded-lg` | Top-right stack (`w-[360px]`); `bg-white border border-slate-200 rounded-lg overflow-hidden flex` with `w-1 shrink-0` left semantic color bar |
| **Avatars** | `rounded-full` | `inline-flex items-center justify-center rounded-full text-white font-semibold` (`xs: 20px`, `sm: 28px`, `md: 36px`, `lg: 44px`, `xl: 56px`) |

---

## 6. Starter Setup (Copy-Paste)

### Recommended Stack
* **Icons:** `lucide-react` (standard stroke icons, `h-4 w-4` inside buttons/inputs, `h-5 w-5` in top bar/toasts)
* **Class merging:** `clsx` + `tailwind-merge` (`cn(...)` helper)
* **Accessible primitives:** `@radix-ui/react-dialog`, `@radix-ui/react-tooltip`, `@radix-ui/react-separator`, `@radix-ui/react-slot`

### `index.html` (Google Fonts)
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### `src/index.css` (Tailwind v3)
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222 47% 11%;
    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;
    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;
    --primary: 241 52% 57%;
    --primary-foreground: 0 0% 100%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222 47% 11%;
    --muted: 210 40% 96%;
    --muted-foreground: 215 16% 47%;
    --accent: 210 40% 96%;
    --accent-foreground: 222 47% 11%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 98%;
    --border: 214 32% 88%;
    --input: 214 32% 88%;
    --ring: 241 52% 57%;
    --radius: 0.5rem;

    --sidebar-background: 0 0% 100%;
    --sidebar-foreground: 222 47% 11%;
    --sidebar-primary: 241 52% 57%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 214 32% 95%;
    --sidebar-accent-foreground: 222 47% 11%;
    --sidebar-border: 214 32% 91%;
    --sidebar-ring: 241 52% 57%;
  }

  html {
    font-family: 'Inter', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  html,
  body,
  #root {
    width: 100%;
    max-width: 100%;
    overflow-x: clip;
  }

  #root {
    min-height: 100vh;
    min-height: 100dvh;
  }

  body {
    @apply bg-slate-50 text-slate-900;
  }

  *,
  *::before,
  *::after {
    border-color: hsl(var(--border));
    box-shadow: none !important;
    -webkit-box-shadow: none !important;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }

  *::-webkit-scrollbar,
  *::before::-webkit-scrollbar,
  *::after::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
    background: transparent;
  }

  ::selection {
    @apply bg-brand-200 text-brand-900;
  }
}
```

### `tailwind.config.js` (Tailwind v3)
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        sidebar: {
          DEFAULT: 'hsl(var(--sidebar-background))',
          foreground: 'hsl(var(--sidebar-foreground))',
          primary: 'hsl(var(--sidebar-primary))',
          'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
          accent: 'hsl(var(--sidebar-accent))',
          'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
          border: 'hsl(var(--sidebar-border))',
          ring: 'hsl(var(--sidebar-ring))',
        },
        brand: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d5fe',
          300: '#a4b6fc',
          400: '#8093f8',
          500: '#5d6df1',
          600: '#4449e0',
          700: '#3838c1',
          800: '#30309c',
          900: '#2c2f7a',
          950: '#1c1d4d',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
```

### Tailwind v4 Alternative (`src/index.css` with `@theme`)
If a new project uses **Tailwind CSS v4**, drop this into your main CSS file instead of `tailwind.config.js`:

```css
@import "tailwindcss";

@theme {
  --font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;

  --color-brand-50: #f0f4ff;
  --color-brand-100: #e0e9ff;
  --color-brand-200: #c7d5fe;
  --color-brand-300: #a4b6fc;
  --color-brand-400: #8093f8;
  --color-brand-500: #5d6df1;
  --color-brand-600: #4449e0;
  --color-brand-700: #3838c1;
  --color-brand-800: #30309c;
  --color-brand-900: #2c2f7a;
  --color-brand-950: #1c1d4d;

  --color-background: #ffffff;
  --color-foreground: #0f1729;
  --color-primary: #5a58ca;
  --color-primary-foreground: #ffffff;
  --color-secondary: #f1f5f9;
  --color-secondary-foreground: #0f1729;
  --color-muted: #f1f5f9;
  --color-muted-foreground: #65758b;
  --color-destructive: #ef4343;
  --color-destructive-foreground: #fafafa;
  --color-border: #d7dfea;
  --color-input: #d7dfea;
  --color-ring: #5a58ca;

  --color-sidebar: #ffffff;
  --color-sidebar-foreground: #0f1729;
  --color-sidebar-accent: #eef2f6;
  --color-sidebar-border: #e1e7ef;

  --radius-lg: 0.5rem;
  --radius-md: 0.375rem;
  --radius-sm: 0.25rem;
}
```
