# GearboxSpecialist.com.my — Homepage Blueprint

> **Codename:** The Hook
> **Philosophy:** Data-driven authority meets Malaysian warmth. Not a workshop website — a transmission intelligence platform that happens to have the best workshop in Selangor.
> **Goal:** Within 5 seconds, any Malaysian car owner should think: *"These people actually know gearbox. Like, really know."*

---

## Table of Contents

1. [Design Principles](#1-design-principles)
2. [Tech Stack Recommendations](#2-tech-stack-recommendations)
3. [Homepage Sections — Full Blueprint](#3-homepage-sections--full-blueprint)
4. [Interactive Components Spec](#4-interactive-components-spec)
5. [Data Layer Architecture](#5-data-layer-architecture)
6. [SEO Architecture for Homepage](#6-seo-architecture-for-homepage)
7. [Performance & UX Targets](#7-performance--ux-targets)
8. [Mobile-First Behaviour](#8-mobile-first-behaviour)
9. [Conversion Architecture](#9-conversion-architecture)
10. [Schema & Structured Data](#10-schema--structured-data)

---

## 1. Design Principles

### The Feel

| Attribute | What It Means | Reference Vibe |
|---|---|---|
| **Intelligent** | Data visualizations, numbers, specs — not generic stock photos | Bloomberg Terminal meets automotive |
| **Clean** | Generous whitespace, system fonts, monospaced data elements | Linear.app, Vercel dashboard |
| **Warm** | Bahasa Melayu first, conversational copy, WhatsApp-native | Malaysian, not corporate |
| **Trustworthy** | Real data, real numbers, real repair costs — no vague promises | Transparent pricing like Carsome |
| **Fast** | Sub-2s load, no heavy frameworks on critical path | Static-first, hydrate on interaction |

### The Anti-Pattern

We are NOT building:
- ❌ A typical Malaysian workshop website (blurry photos, Comic Sans, "CALL NOW" banners)
- ❌ A Western corporate template (irrelevant stock images, generic copy)
- ❌ A wall of text (SEO content hidden behind interactions instead)

### Visual Language

```
Palette:
  Background:      #0A0A0B (near-black) — authority, tech, premium
  Surface:         #141416 (card backgrounds)
  Border:          #222226 (subtle dividers)
  Text Primary:    #F5F5F7 (high contrast on dark)
  Text Secondary:  #8E8E93 (muted labels)
  Accent:          #00D4AA (teal-green — transmission fluid color)
  Accent Warm:     #FF6B35 (warning/CTA orange)
  Accent Alert:    #FF3B30 (critical temperature red)
  Data Glow:       #00D4AA at 20% opacity (subtle glow on data elements)

Typography:
  Headlines:       Inter or Satoshi — Bold, tight tracking
  Body:            Inter — Regular, 1.6 line height
  Data/Numbers:    JetBrains Mono or IBM Plex Mono — monospaced for specs
  BM Copy:         Same family — Malay text reads beautifully in Inter

Spacing:
  Section gaps:    120px desktop / 80px mobile
  Card padding:    24px-32px
  Grid:            12-column, max-width 1280px
```

---

## 2. Tech Stack Recommendations

| Layer | Technology | Why |
|---|---|---|
| **Framework** | Next.js 14+ (App Router) or Astro 4+ | SSG for SEO, partial hydration for interactive components |
| **Styling** | Tailwind CSS 4 | Utility-first, dark theme easy, responsive breakpoints |
| **Animations** | Framer Motion (React) or GSAP | Scroll-triggered reveals, counter animations, gauge animations |
| **Data Layer** | JSON assets → build-time static props | Zero runtime data fetching for core content — instant |
| **Charts/Viz** | D3.js (lightweight) or Chart.js | Temperature gauges, transmission comparisons |
| **3D (optional)** | Three.js or Spline embed | Subtle rotating gearbox model in hero (lightweight) |
| **Interactive Tool** | React/Preact island (hydrate on visible) | Vehicle selector, symptom checker — lazy loaded |
| **CMS** | Headless (Sanity/Strapi) or MDX | Blog content management, quote form submissions |
| **Analytics** | Plausible or Umami (privacy-first) | PDPA-compliant, no cookie banner needed |
| **Forms** | WhatsApp API + Formspree/custom | Malaysian users prefer WhatsApp over forms |
| **Hosting** | Vercel or Cloudflare Pages | Edge-deployed, Malaysian CDN nodes |
| **Image Optimization** | Next/Image or Cloudflare Images | WebP/AVIF auto-serve, responsive sizes |

### Performance Budget

| Metric | Target |
|---|---|
| First Contentful Paint | < 1.2s |
| Largest Contentful Paint | < 2.0s |
| Total Blocking Time | < 150ms |
| Cumulative Layout Shift | < 0.05 |
| Total page weight (homepage) | < 400KB initial, < 1MB total |
| JavaScript payload | < 80KB gzipped (critical path) |
| Lighthouse score | 95+ on mobile |

---

## 3. Homepage Sections — Full Blueprint

The homepage is a **vertical scroll narrative** — each section reveals a deeper layer of competence, moving from emotional hook → data authority → vehicle-specific intelligence → social proof → conversion.

---

### SECTION 0: Navigation Bar (Sticky)

```
┌─────────────────────────────────────────────────────────────┐
│  [OneX Logo]   Kereta ▾   Gejala   Servis   Harga   Blog  │
│                                          [📞 WhatsApp Kami] │
└─────────────────────────────────────────────────────────────┘
```

**Behaviour:**
- Transparent on hero, transitions to solid #0A0A0B on scroll
- `Kereta ▾` dropdown reveals brand grid (Perodua, Proton, Toyota, Honda, Nissan, Mazda...)
- WhatsApp button: green pill, always visible, becomes sticky floating button on mobile
- Language toggle: 🇲🇾 BM | EN (subtle, top-right)
- Breadcrumb-ready for inner pages

**SEO:**
- Nav links are crawlable `<a>` tags (not JS-only dropdowns)
- Mega menu content renders in DOM for link equity

---

### SECTION 1: Hero — "The Intelligence Statement"

**Not** a stock photo of a mechanic. This is a **data-driven command center** feeling.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│          ┌──── animated subtle particle/mesh bg ────┐       │
│          │                                          │       │
│          │     GEARBOX SPECIALIST                   │       │
│          │                                          │       │
│          │     Kami Tak Sekadar Baiki Gearbox.      │       │
│          │     Kami Faham Gearbox Anda.             │       │
│          │                                          │       │
│          │     46 varian kereta. 22 profil          │       │
│          │     transmisi. Data bukan tekaan.        │       │
│          │                                          │       │
│          │  ┌─────────────────────────────────┐     │       │
│          │  │ 🔍 Pilih kereta anda ──────── ▾ │     │       │
│          │  └─────────────────────────────────┘     │       │
│          │                                          │       │
│          │  [Semak Gearbox Anda]  [WhatsApp Kami]   │       │
│          │                                          │       │
│          └──────────────────────────────────────────┘       │
│                                                             │
│  ─── scrolling ticker ──────────────────────────────────    │
│  "CVT Myvi: 65-105°C normal │ X50 DCT: shudder <20km/h    │
│   normal │ Vios CVT: tukar fluid setiap 40,000km" ...      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Copy (BM):**
```
Headline:    Kami Tak Sekadar Baiki Gearbox. Kami Faham Gearbox Anda.
Sub:         46 varian kereta Malaysia. 22 profil transmisi.
             50 masalah yang kami dah dokumentasikan. Data, bukan tekaan.
CTA 1:       Semak Gearbox Anda → (opens vehicle selector)
CTA 2:       WhatsApp Kami → (direct chat)
```

**Technical details:**
- Background: Animated subtle dark mesh/grid (CSS-only or lightweight canvas — NOT a heavy video)
- The vehicle selector dropdown is the hero interactive — appears inline, not a popup
- Scrolling data ticker at bottom of hero: real facts pulled from JSON assets at build time
- Counter animations visible just above fold: `12 jenama`, `46 varian`, `22 transmisi`, `50 isu didokumentasi`

**SEO on hero:**
- H1 tag: `Pakar Gearbox & Transmisi Malaysia — Data-Driven Overhaul Specialist`
- Hero text rendered as real HTML (not embedded in image/SVG)
- Vehicle selector links are crawlable (each option is an `<a>` to `/kereta/[brand]/[model]/`)

---

### SECTION 2: The Vehicle Intelligence Selector — "Cari Kereta Anda"

This is the **centrepiece interactive**. No competitor has anything like this. A Malaysian lands on this page, picks their car, and immediately sees data no other workshop shows.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   CARI KERETA ANDA                                         │
│   Pilih jenama dan model — kami tunjukkan apa yang          │
│   kami tahu tentang gearbox kereta anda.                    │
│                                                             │
│   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐         │
│   │ PERODUA │ │ PROTON  │ │ TOYOTA  │ │  HONDA  │         │
│   │  [logo] │ │  [logo] │ │  [logo] │ │  [logo] │         │
│   └────┬────┘ └─────────┘ └─────────┘ └─────────┘         │
│        │                                                    │
│   ┌────▼────────────────────────────────────────────┐       │
│   │ PERODUA                                         │       │
│   │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ │       │
│   │  │ Myvi │ │Bezza │ │ Axia │ │ Alza │ │Ativa │ │       │
│   │  └──┬───┘ └──────┘ └──────┘ └──────┘ └──────┘ │       │
│   │     │                                           │       │
│   │  ┌──▼──────────────────────────────────────┐    │       │
│   │  │ PERODUA MYVI                            │    │       │
│   │  │                                         │    │       │
│   │  │ ┌─ 1.3 4AT (2005-2017) ───────────┐    │    │       │
│   │  │ │ Gearbox: Daihatsu/Aisin 4sp      │    │    │       │
│   │  │ │ Fluid: Toyota ATF WS             │    │    │       │
│   │  │ │ Known Issues: 2 ⚠️               │    │    │       │
│   │  │ │ → Lihat penuh                    │    │    │       │
│   │  │ └──────────────────────────────────┘    │    │       │
│   │  │                                         │    │       │
│   │  │ ┌─ 1.5 CVT (2018+) ───────────────┐    │    │       │
│   │  │ │ Gearbox: Daihatsu Super CVT-i    │    │    │       │
│   │  │ │ Fluid: Toyota CVT Fluid FE       │    │    │       │
│   │  │ │ ⚠️ JANGAN guna ATF!              │    │    │       │
│   │  │ │ Known Issues: 4                  │    │    │       │
│   │  │ │ → Lihat penuh                    │    │    │       │
│   │  │ └──────────────────────────────────┘    │    │       │
│   │  └─────────────────────────────────────────┘    │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `vehicle_database.json` → All 12 brands, 27 models, 46 variants
**Render:** Statically generated at build time. Each brand/model/variant card is a link to its own page. Selection state uses lightweight client-side JS (accordion/tabs).

**What makes this jaw-dropping:**
1. User picks "Perodua" → sees all 7 Perodua models instantly
2. Picks "Myvi" → sees every variant with transmission type, fluid spec, and issue count
3. Sees "⚠️ JANGAN guna ATF!" on the CVT variant — instant trust signal
4. "Lihat penuh" links to `/kereta/perodua/myvi/` — full SEO-rich landing page

**SEO benefit:**
- All brand/model/variant text rendered in HTML with links
- Acts as a massive internal link hub — passes equity to every vehicle page
- Content is unique (no competitor has variant-level gearbox data on homepage)
- Section has its own `<h2>`: `Perpustakaan Gearbox — 46 Varian Kereta Malaysia`

---

### SECTION 3: Live Data Dashboard — "Kenapa Kami Berbeza"

A visual showcase that screams **"we are data-driven, not guessing."** This section shows real numbers from our transmission profiles.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   KENAPA KAMI BERBEZA                                       │
│   Workshop lain teka. Kami guna data.                       │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │                                                 │       │
│   │   ┌──────────────┐  ┌──────────────┐            │       │
│   │   │  🌡️ 105°C     │  │  🌡️ 130°C     │            │       │
│   │   │  ━━━━━━━━━━░░ │  │  ━━━━━━━━━━━━ │            │       │
│   │   │  NORMAL       │  │  BAHAYA       │            │       │
│   │   │  CVT Myvi     │  │  CVT Myvi     │            │       │
│   │   │  traffic KL   │  │  critical     │            │       │
│   │   └──────────────┘  └──────────────┘            │       │
│   │                                                 │       │
│   │   ┌──────────────┐  ┌──────────────┐            │       │
│   │   │  📊 40,000km  │  │  ⚡ 22        │            │       │
│   │   │  Interval     │  │  Transmission │            │       │
│   │   │  tukar CVT    │  │  Profiles in  │            │       │
│   │   │  fluid        │  │  Database     │            │       │
│   │   └──────────────┘  └──────────────┘            │       │
│   │                                                 │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
│   ┌── Comparison Strip ─────────────────────────────┐       │
│   │                                                 │       │
│   │  "Suhu normal CVT dalam traffic jam KL"         │       │
│   │                                                 │       │
│   │  Super CVT-i (Perodua)  ███████████░░ 80-110°C  │       │
│   │  Honda CVT              ██████████░░░ 78-108°C  │       │
│   │  Punch CVT (Proton)     ████████████░ 82-115°C  │       │
│   │  Jatco CVT7 (Nissan)    ███████████░░ 80-112°C  │       │
│   │  Jatco CVT8 (Nissan)    ██████████░░░ 78-110°C  │       │
│   │                                                 │       │
│   │  Data dikumpul dari profil diagnostik sebenar   │       │
│   │  untuk iklim tropika Malaysia (28-38°C)         │       │
│   │                                                 │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `transmission_profiles.json` → pid_baselines → transmission_fluid_temp
**Render:** Animated temperature gauges (SVG or Canvas), horizontal bar chart for comparison

**Technical implementation:**
- Temperature gauges animate on scroll-into-view (Intersection Observer)
- Bars are SVG with animated width transitions
- All numbers are real, pulled from JSON at build time
- Color coding: green (normal) → amber (concern) → red (critical) from the concern_temp/critical_temp fields
- Small note at bottom: *"Data berdasarkan profil diagnostik sebenar untuk iklim tropika Malaysia (suhu ambien 28-38°C)"*

**Why this is powerful:**
- No workshop in Malaysia (or the world) shows temperature baselines by transmission family
- A car owner who sees this immediately thinks: "These guys are on another level"
- Positions OneX as a knowledge authority, not just a grease monkey shop

---

### SECTION 4: Symptom Quick-Check — "Apa Yang Anda Rasa?"

An interactive symptom matcher. Users describe what they feel → we match to likely issues from our database.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   APA YANG ANDA RASA?                                       │
│   Klik simptom yang kereta anda alami.                      │
│                                                             │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│   │  ⟳ Gear      │ │  ↗ RPM naik  │ │  ◌ Gear tak  │       │
│   │  tersentak   │ │  kereta      │ │  masuk       │       │
│   │              │ │  lambat      │ │              │       │
│   │  [SELECTED]  │ │              │ │              │       │
│   └──────────────┘ └──────────────┘ └──────────────┘       │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│   │  ∿ Kereta    │ │  ♨ Gear      │ │  🔊 Gear     │       │
│   │  bergetar    │ │  panas /     │ │  bunyi       │       │
│   │              │ │  bau hangit  │ │  bising      │       │
│   └──────────────┘ └──────────────┘ └──────────────┘       │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│   │  ↕ Gear slip │ │  ◈ Gear      │ │  💧 Minyak   │       │
│   │  / gelincir  │ │  kasar /     │ │  gear bocor  │       │
│   │              │ │  berat       │ │              │       │
│   └──────────────┘ └──────────────┘ └──────────────┘       │
│                                                             │
│   ── after selecting symptoms: ──                           │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │  KEMUNGKINAN MASALAH ANDA:                      │       │
│   │                                                 │       │
│   │  ⚠️  CVT Valve Body / Solenoid Judder           │       │
│   │      Biasa pada: Myvi CVT, Vios CVT, City CVT  │       │
│   │      Kos anggaran: RM 800 – 2,500              │       │
│   │      → Baca lanjut                              │       │
│   │                                                 │       │
│   │  ⚠️  Torque Converter Shudder                   │       │
│   │      Biasa pada: Myvi 4AT, Axia 4AT, Bezza 4AT │       │
│   │      Kos anggaran: RM 150 – 3,000              │       │
│   │      → Baca lanjut                              │       │
│   │                                                 │       │
│   │  [WhatsApp: Hantar video/gambar simptom anda]   │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `known_issues.json` → match symptom tags to issues → show consumer_explanation + repair_cost_myr + affected variant_ids
**Logic:** Client-side matching (lightweight JS). Symptom chips map to known issue categories. Multiple selections refine results.

**Mapping table (built at compile time):**

| Symptom Chip | Maps To Category | Matching Known Issue IDs |
|---|---|---|
| Gear tersentak | transmission_gearbox + judder/shudder symptoms | KI-PER-4AT-SHIFT-DELAY, KI-PRO-PUNCH-CVT-JUDDER, KI-TOY-VIOS-CVT-JUDDER, KI-HON-CVT-JUDDER, KI-PRO-X50-DCT-SHUDDER, KI-NIS-JATCO-CVT7-JUDDER |
| RPM naik kereta lambat | rpm_oscillation + tc_slip symptoms | super-cvt-i-belt-wear, CVT belt slip issues |
| Gear tak masuk | gear_engagement failures | mechatronic issues, solenoid failures |
| Kereta bergetar | torque converter shudder, DCT judder | KI-PER-4AT-TORQUE-CONV, KI-MAZ-SKY-DRIVE-SHUDDER, KI-PRO-X50-DCT-SHUDDER |
| Gear panas / bau hangit | transmission_fluid_temp > concern | KI-PER-ARUZ-4AT-HEAT, KI-NIS-XTRAIL-CVT8-OVERHEAT |
| Gear bunyi bising | CVT whine, bearing noise | KI-NIS-JATCO-CVT8-WHINE |
| Gear slip / gelincir | belt slip, clutch slip | CVT belt wear, 7DCT clutch wear |
| Gear kasar / berat | harsh shift, solenoid wear | KI-TOY-AISIN-U340E-SHIFT, KI-MIT-XPANDER-4AT, aisin-4at-solenoid-wear |
| Minyak gear bocor | seal/gasket failure | General seal issues |

**SEO benefit:**
- Each result card links to the relevant `/gejala/[symptom]/` page
- Vehicle names link to `/kereta/[brand]/[model]/` pages
- Content is server-rendered with all possible results in HTML (JS only toggles visibility)
- Schema: `HowTo` — "How to identify gearbox problems"

---

### SECTION 5: The Fluid Intelligence Warning — "Minyak Yang Salah = Gearbox Musnah"

An impactful section exploiting the most shareable data asset: the NEVER_use warnings.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   ⚠️  MINYAK YANG SALAH = GEARBOX MUSNAH                   │
│                                                             │
│   Tahukah anda? Guna minyak ATF biasa dalam gearbox CVT    │
│   boleh ROSAKKAN belt dan pulley dalam masa beberapa        │
│   minggu. Ini kesilapan yang kami lihat SETIAP MINGGU.      │
│                                                             │
│   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐     │
│   │  PERODUA    │   │  HONDA      │   │  NISSAN     │     │
│   │  CVT        │   │  CVT        │   │  CVT        │     │
│   │             │   │             │   │             │     │
│   │  ✅ Toyota   │   │  ✅ Honda    │   │  ✅ Nissan   │     │
│   │  CVT Fluid  │   │  HCF-2     │   │  CVT NS-3  │     │
│   │  FE         │   │  SAHAJA    │   │  SAHAJA    │     │
│   │             │   │             │   │             │     │
│   │  ❌ ATF      │   │  ❌ Any      │   │  ❌ NS-2     │     │
│   │  Dexron     │   │  non-Honda  │   │  ❌ Generic  │     │
│   │  ❌ Gear oil │   │  CVT fluid  │   │  CVT fluid  │     │
│   │  ❌ Any non- │   │             │   │             │     │
│   │  CVT fluid  │   │             │   │             │     │
│   └─────────────┘   └─────────────┘   └─────────────┘     │
│                                                             │
│   ┌─────────────┐   ┌─────────────┐                        │
│   │  PROTON     │   │  PROTON     │                        │
│   │  CVT        │   │  X50/X70    │                        │
│   │  (Saga/     │   │  7DCT       │                        │
│   │  Persona)   │   │             │                        │
│   │             │   │  ✅ Geely    │                        │
│   │  ✅ Proton   │   │  DCT Fluid  │                        │
│   │  CVT Fluid  │   │  (wet)      │                        │
│   │             │   │             │                        │
│   │  ❌ ATF      │   │  ❌ ATF      │                        │
│   │  ❌ Gear oil │   │  ❌ CVT fluid│                        │
│   │             │   │  ❌ Dry DCT  │                        │
│   └─────────────┘   └─────────────┘                        │
│                                                             │
│   [Semak minyak yang betul untuk kereta anda →]             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `maintenance_specs.json` → transmission_fluid → type, oem_spec, NEVER_use
**This section goes viral.** Malaysian car forums, Facebook groups, and WhatsApp groups will share this.

---

### SECTION 6: Transmission Family Explorer — "Gearbox Anda Guna Teknologi Apa?"

Horizontal scrolling cards showing each transmission family. Positions OneX as the authority who actually understands transmission architecture.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   GEARBOX ANDA GUNA TEKNOLOGI APA?                          │
│   Di Malaysia ada 8+ jenis gearbox berbeza.                 │
│   Kami pakar dalam semua.                                   │
│                                                             │
│   ◀ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ▶    │
│     │ CVT     │ │ 4AT     │ │ 7DCT    │ │ 6AT/8AT │       │
│     │ Push-   │ │ Aisin   │ │ Getrag  │ │ Aisin   │       │
│     │ Belt    │ │ 4-Speed │ │ Wet DCT │ │ Multi   │       │
│     │         │ │         │ │         │ │ Speed   │       │
│     │ ─────── │ │ ─────── │ │ ─────── │ │ ─────── │       │
│     │ Myvi    │ │ Myvi    │ │ X50     │ │ Camry   │       │
│     │ Bezza   │ │ Axia    │ │ X70     │ │ X70 1.8 │       │
│     │ City    │ │ Bezza   │ │ S70     │ │ Hilux   │       │
│     │ Vios    │ │ Saga    │ │         │ │ Fortuner│       │
│     │ Almera  │ │ Alza    │ │         │ │         │       │
│     │ +more   │ │ Xpander │ │         │ │         │       │
│     │         │ │         │ │         │ │         │       │
│     │ [→]     │ │ [→]     │ │ [→]     │ │ [→]     │       │
│     └─────────┘ └─────────┘ └─────────┘ └─────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `transmission_profiles.json` → all 22 profiles grouped by type + `used_by_variants`
**Link targets:** Each card links to `/jenis-gearbox/[type]/`
**Render:** CSS scroll-snap horizontal carousel, no JS library needed

---

### SECTION 7: Real Known Issues — "Masalah Sebenar. Penyelesaian Sebenar."

A rotating showcase of real known issues from our database, presented as mini case-study cards. This is the **trust bomb** — showing we document actual problems with actual data.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   MASALAH SEBENAR. PENYELESAIAN SEBENAR.                    │
│   Dari 50 masalah yang kami dah dokumentasikan:             │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │  KI-PER-4AT-SHIFT-DELAY                        │       │
│   │  Perodua 4AT Lambat Tukar Gear Bila Panas       │       │
│   │                                                 │       │
│   │  "Gearbox 4AT Perodua anda mungkin lambat tukar │       │
│   │  dari gear 2 ke gear 3 bila cuaca panas atau    │       │
│   │  dalam traffic jam..."                           │       │
│   │                                                 │       │
│   │  Kereta:     Myvi, Axia, Bezza, Alza (4AT)     │       │
│   │  Severity:   ⚠️ Moderate                        │       │
│   │  Kos baiki:  RM 150 – 2,000                    │       │
│   │  Mileage:    120,000 – 200,000 km              │       │
│   │                                                 │       │
│   │  [Baca penuh →]                                 │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
│       ○ ● ○ ○ ○    (pagination dots — 5 featured issues)   │
│                                                             │
│   [Lihat semua 50 masalah yang didokumentasikan →]          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `known_issues.json` → curated top 5 highest-impact issues
**Featured issues (auto-rotates):**
1. KI-PER-4AT-SHIFT-DELAY (Perodua 4AT — massive audience)
2. KI-PRO-X50-DCT-SHUDDER (X50 — trending, high anxiety)
3. KI-HON-CVT-JUDDER (Honda CVT — premium audience)
4. KI-TOY-VIOS-CVT-JUDDER (Vios — huge install base)
5. KI-PRO-PUNCH-CVT-JUDDER (Proton CVT — budget audience)

**Why this is elite:**
- Each card uses the `consumer_explanation` field — already written for non-mechanics
- Shows `typical_mileage_km` — users can check "am I in the danger zone?"
- Shows `repair_cost_myr` — instant price transparency
- Links to full issue page → vehicle page → quote form (conversion funnel)

---

### SECTION 8: Pricing Transparency — "Harga Telus, Bukan Teka-Teki"

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   HARGA TELUS, BUKAN TEKA-TEKI                              │
│   Anggaran kos berdasarkan data sebenar.                    │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │  SERVIS             │  ANGGARAN KOS             │       │
│   │  ─────────────────  │  ─────────────            │       │
│   │  Tukar minyak CVT   │  RM 200 – 500            │       │
│   │  Tukar minyak ATF   │  RM 150 – 300            │       │
│   │  Valve body repair  │  RM 800 – 2,500          │       │
│   │  Solenoid replace   │  RM 500 – 1,500          │       │
│   │  CVT belt/pulley    │  RM 3,000 – 7,000        │       │
│   │  Torque converter   │  RM 150 – 3,000          │       │
│   │  DCT mechatronic    │  RM 3,000 – 8,000        │       │
│   │  DCT clutch pack    │  RM 2,000 – 5,000        │       │
│   │  Full overhaul      │  RM 2,500 – 8,000        │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
│   * Harga bergantung kepada model dan keadaan gearbox.      │
│     Quotation tepat diberikan selepas pemeriksaan.          │
│                                                             │
│   [Dapatkan Quotation Tepat → WhatsApp]                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Data source:** `known_issues.json` → repair_cost_myr aggregated across all issues
**SEO:** Table rendered in `<table>` with schema markup for pricing

---

### SECTION 9: Trust & Social Proof — "Apa Kata Pelanggan Kami"

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   APA KATA PELANGGAN KAMI                                   │
│                                                             │
│   ┌──────────────────┐  ┌──────────────────┐               │
│   │  ⭐⭐⭐⭐⭐           │  │  ⭐⭐⭐⭐⭐           │               │
│   │  "Myvi saya gear  │  │  "X50 DCT saya   │               │
│   │  tersentak, bawa  │  │  judder, ingat   │               │
│   │  ke OneX — diorang│  │  rosak besar.    │               │
│   │  terus tunjuk     │  │  OneX explain    │               │
│   │  data suhu gear-  │  │  normal behavior │               │
│   │  box, explain     │  │  + buat servis   │               │
│   │  punca. Profes-   │  │  fluid. Jimat    │               │
│   │  sional gila."    │  │  ribu-ribu."     │               │
│   │                   │  │                  │               │
│   │  — Amirul, PJ     │  │  — Sarah, SA     │               │
│   │  Myvi 1.5 CVT     │  │  X50 1.5T DCT    │               │
│   └──────────────────┘  └──────────────────┘               │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │  TRUST NUMBERS                                  │       │
│   │                                                 │       │
│   │  ┌────────┐  ┌────────┐  ┌────────┐  ┌───────┐ │       │
│   │  │ 2,400+ │  │  12    │  │  46    │  │ 4.9⭐ │ │       │
│   │  │ gearbox│  │ jenama │  │ varian │  │Google │ │       │
│   │  │dibaiki │  │kereta  │  │kereta  │  │Rating │ │       │
│   │  └────────┘  └────────┘  └────────┘  └───────┘ │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Counters animate on scroll-into-view** (number counting from 0 → target)
**Testimonials:** Curated Google Reviews, rotated. Each mentions the specific car model (for SEO keyword injection).

---

### SECTION 10: Location & CTA — "Jom Bawa Kereta Anda"

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   JOMM BAWA KERETA ANDA                                    │
│                                                             │
│   ┌─────────────────────────┬───────────────────────┐       │
│   │                         │                       │       │
│   │    [Google Maps Embed]  │   GEARBOX SPECIALIST  │       │
│   │    Interactive map      │   [Alamat penuh]      │       │
│   │    showing workshop     │   Shah Alam, Selangor │       │
│   │    location with        │                       │       │
│   │    radius overlay       │   ⏰ Isnin-Sabtu      │       │
│   │    showing service      │   9:00 AM - 6:00 PM   │       │
│   │    area coverage        │                       │       │
│   │                         │   📱 WhatsApp:         │       │
│   │                         │   +60XX-XXX-XXXX      │       │
│   │                         │                       │       │
│   │                         │   📍 Area servis:      │       │
│   │                         │   Shah Alam, Klang,   │       │
│   │                         │   PJ, Subang, Puchong │       │
│   │                         │   Cyberjaya, KL       │       │
│   │                         │                       │       │
│   └─────────────────────────┴───────────────────────┘       │
│                                                             │
│   ┌─────────────────────────────────────────────────┐       │
│   │                                                 │       │
│   │  [    📞 WhatsApp Sekarang    ] (large green)   │       │
│   │                                                 │       │
│   │  [    📋 Isi Borang Quotation  ] (outline)      │       │
│   │                                                 │       │
│   └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Location pages interlinked:** Each area name links to `/kawasan/[location]/`
**Google Maps:** Lazy loaded (placeholder image until scroll)

---

### SECTION 11: SEO Content Footer — "Perpustakaan Gearbox Malaysia"

The invisible SEO powerhouse. A dense link-rich section at the bottom that acts as a site-wide internal link hub.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   PERPUSTAKAAN GEARBOX MALAYSIA                              │
│                                                             │
│   Gearbox Mengikut Jenama                                   │
│   Perodua: Myvi · Bezza · Axia · Alza · Ativa · Aruz      │
│   Proton: Saga · Persona · Iriz · X50 · X70 · S70 · Exora │
│   Toyota: Vios · Yaris · Camry · Corolla · Hilux · Fortuner│
│   Honda: City · Civic · HR-V · CR-V                        │
│   Nissan: Almera · X-Trail · Serena                        │
│   Lain: Mazda 3 · CX-5 · Elantra · Cerato · Xpander      │
│                                                             │
│   Jenis Gearbox                                             │
│   CVT · 4AT Automatik · DCT Dual-Clutch · 6AT/8AT · Manual│
│                                                             │
│   Simptom Gearbox                                           │
│   Gear Tersentak · Gear Tak Masuk · Gear Slip · Gear Kasar │
│   RPM Naik · Gear Bunyi · Bergetar · Minyak Bocor          │
│                                                             │
│   Servis                                                    │
│   Overhaul · Tukar Minyak · Valve Body · Diagnostic        │
│                                                             │
│   Kawasan                                                   │
│   Shah Alam · Klang · PJ · Subang · Puchong · Selangor     │
│                                                             │
│   Panduan                                                   │
│   Tanda Gearbox Rosak · Cara Jaga Gearbox · Beza CVT & AT │
│   Bila Tukar Minyak · Overhaul vs Tukar · Pilih Bengkel    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Every single text item is a link.** This section alone contains 60+ internal links to hub pages.

---

### SECTION 12: Footer

```
┌─────────────────────────────────────────────────────────────┐
│  Gearbox Specialist © 2026                                  │
│  Pakar Gearbox & Transmisi — Shah Alam, Selangor            │
│                                                             │
│  Tentang Kami · Polisi Privasi · Terma & Syarat             │
│                                                             │
│  SSM: [registration no] | MOF: [if applicable]              │
│                                                             │
│  Built with 💚 and data.                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Interactive Components Spec

### Component 1: Vehicle Intelligence Selector

| Property | Spec |
|---|---|
| **Type** | Progressive disclosure accordion (Brand → Model → Variant) |
| **Data source** | `vehicle_database.json` — statically injected at build |
| **Render** | SSR/SSG with all HTML present. JS only toggles visibility (aria-expanded) |
| **Links** | Every variant links to `/kereta/[brand]/[model]/` |
| **Perf** | No external API calls. All data inline. < 5KB JS for interaction |
| **Accessibility** | Keyboard navigable, ARIA roles for accordion |
| **SEO** | All text in DOM (not behind JS rendering). Crawlable links |
| **Mobile** | Full-width accordion, touch-friendly tap targets (48px min) |

### Component 2: Symptom Quick-Check

| Property | Spec |
|---|---|
| **Type** | Multi-select chip grid → filtered result cards |
| **Data source** | Symptom-to-issue mapping table (built from `known_issues.json` at compile) |
| **Render** | All result cards pre-rendered in DOM with `display:none`. JS toggles based on selection |
| **Fallback** | Without JS: all results shown statically as a list (progressive enhancement) |
| **CTA** | Each result → WhatsApp deep link with pre-filled message: "Saya ada masalah [symptom] pada [car model]" |
| **Perf** | < 8KB JS. No network requests |

### Component 3: Temperature Gauges

| Property | Spec |
|---|---|
| **Type** | SVG arc gauges with animated fill |
| **Data source** | `transmission_profiles.json` → pid_baselines → transmission_fluid_temp |
| **Animation** | Triggered on Intersection Observer (scroll into view) |
| **Colour** | Gradient fill: green (#00D4AA) → amber (#FFB800) → red (#FF3B30) |
| **Perf** | Pure SVG + CSS animation. No canvas or heavy chart library |
| **Accessibility** | Numbers in `aria-label`, colour not sole indicator (text labels: NORMAL/AWAS/BAHAYA) |

### Component 4: Counter Animations

| Property | Spec |
|---|---|
| **Type** | Number counting animation (0 → target) |
| **Values** | 12 (brands), 46 (variants), 22 (transmission profiles), 50 (documented issues), 2400+ (gearboxes repaired) |
| **Animation** | CountUp.js or custom requestAnimationFrame (2s duration, ease-out) |
| **Trigger** | Intersection Observer |
| **Perf** | < 2KB JS |

### Component 5: Data Ticker (Hero bottom)

| Property | Spec |
|---|---|
| **Type** | CSS-only infinite horizontal scroll |
| **Data** | Build-time facts from all JSON assets |
| **Content** | `"CVT Myvi: 65-105°C normal"`, `"X50 DCT: shudder <20km/h = normal"`, `"Tukar CVT fluid setiap 40,000km"`, `"⚠️ JANGAN guna ATF dalam CVT"` etc |
| **Perf** | Pure CSS `@keyframes` translateX. No JS |
| **Pause** | Pauses on hover (CSS `animation-play-state`) |

---

## 5. Data Layer Architecture

### Build-Time Data Pipeline

```
┌──────────────────────┐
│  JSON Asset Files    │
│  (vehicle_database,  │
│   transmission_      │
│   profiles,          │
│   known_issues,      │
│   maintenance_specs, │
│   engine_profiles)   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  Build-Time          │
│  Data Transformer    │
│  (Node.js script)    │
│                      │
│  • Flatten variants  │
│  • Map issues to     │
│    vehicles          │
│  • Map fluids to     │
│    vehicles          │
│  • Build symptom     │
│    index             │
│  • Extract price     │
│    ranges            │
│  • Build temp        │
│    comparison data   │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  Static Props /      │
│  JSON Endpoints      │
│                      │
│  • /data/vehicles.json      (flattened for selector)
│  • /data/symptoms.json      (symptom → issue map)
│  • /data/prices.json        (aggregated pricing)
│  • /data/temps.json         (temperature comparisons)
│  • /data/fluids.json        (fluid compatibility)
│  • /data/facts.json         (ticker content)
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│  Homepage Components │
│  (SSG/SSR rendered)  │
│                      │
│  All data embedded   │
│  in HTML at build.   │
│  Zero runtime API    │
│  calls for content.  │
└──────────────────────┘
```

**Key principle:** Every piece of data visible on the homepage is embedded in the HTML at build time. There are ZERO client-side API calls for content. This means:
- Instant load (no loading spinners, no skeleton screens)
- Full SEO crawlability (all content in source HTML)
- Works without JavaScript (progressive enhancement)

---

## 6. SEO Architecture for Homepage

### Title Tag
```
Primary:   Pakar Gearbox & Transmisi #1 Malaysia | Gearbox Specialist Shah Alam
Fallback:  Gearbox Specialist Shah Alam — CVT, AT, DCT Repair | gearboxspecialist.com.my
```

### Meta Description
```
Pakar gearbox #1 di Selangor. Data-driven diagnosis untuk 46 varian kereta Malaysia — Perodua, Proton, Toyota, Honda, Nissan. CVT, 4AT, DCT overhaul & repair. Shah Alam.
```

### H-Tag Hierarchy

```
<h1> Pakar Gearbox & Transmisi Malaysia — Data-Driven Overhaul Specialist
  <h2> Perpustakaan Gearbox — 46 Varian Kereta Malaysia          [Section 2]
  <h2> Kenapa Kami Berbeza — Data Sebenar Transmisi               [Section 3]
  <h2> Apa Yang Anda Rasa? Semak Simptom Gearbox                  [Section 4]
  <h2> Minyak Yang Betul Untuk Gearbox Anda                       [Section 5]
  <h2> Jenis Teknologi Gearbox di Malaysia                         [Section 6]
  <h2> Masalah Sebenar, Penyelesaian Sebenar                      [Section 7]
  <h2> Harga Telus — Anggaran Kos Baiki Gearbox                   [Section 8]
  <h2> Apa Kata Pelanggan Kami                                     [Section 9]
  <h2> Lokasi & Hubungi Kami                                       [Section 10]
  <h2> Perpustakaan Gearbox Malaysia                               [Section 11]
```

### Internal Link Count from Homepage

| Target Hub | Number of Links | Through Section |
|---|---|---|
| Vehicle pages (`/kereta/...`) | 27+ (every model) | Sections 2, 4, 7, 11 |
| Symptom pages (`/gejala/...`) | 9+ (every symptom) | Sections 4, 11 |
| Transmission type pages (`/jenis-gearbox/...`) | 5 (all types) | Sections 6, 11 |
| Service pages (`/servis/...`) | 6 (all services) | Sections 8, 11 |
| Location pages (`/kawasan/...`) | 7 (all areas) | Sections 10, 11 |
| Guide pages (`/panduan/...`) | 6+ | Section 11 |
| Pricing pages (`/harga/...`) | 5+ | Sections 8, 11 |
| **Total internal links from homepage** | **65+** | |

### Crawl Depth from Homepage

```
Homepage (depth 0)
  ├── /kereta/perodua/ (depth 1)
  │   ├── /kereta/perodua/myvi/ (depth 2)
  │   └── ...
  ├── /gejala/gear-tersentak/ (depth 1)
  ├── /jenis-gearbox/cvt/ (depth 1)
  ├── /servis/overhaul-gearbox/ (depth 1)
  ├── /harga/overhaul-gearbox/ (depth 1)
  ├── /kawasan/shah-alam/ (depth 1)
  └── /panduan/tanda-gearbox-rosak/ (depth 1)
```

Every important page is **maximum 2 clicks from homepage.**

---

## 7. Performance & UX Targets

### Loading Strategy

```
CRITICAL PATH (above fold — 0-1.5s):
  ├── HTML shell + CSS (inlined critical CSS)
  ├── Hero section (text + background)
  ├── Navigation
  └── System fonts (Inter via CDN or self-hosted)

DEFERRED (below fold — loaded on scroll):
  ├── Vehicle selector JS (hydrate on visible)
  ├── Symptom checker JS (hydrate on visible)
  ├── Temperature gauge SVG animations
  ├── Counter animations
  ├── Google Maps embed (load on section visible)
  ├── Testimonial carousel JS
  └── Non-critical images (lazy loaded)

NEVER ON CRITICAL PATH:
  ├── Analytics (defer)
  ├── WhatsApp widget script (defer)
  └── Any third-party embed
```

### Image Strategy

| Image | Format | Loading | Size Target |
|---|---|---|---|
| Brand logos (Perodua, Proton, etc.) | SVG (inline) | Immediate | < 2KB each |
| Hero background | CSS gradient/mesh | Immediate | 0KB (pure CSS) |
| Workshop photos | WebP/AVIF | Lazy | < 50KB each |
| Google Maps | Placeholder → iframe | On scroll | 0KB initial |
| Icons (symptom chips) | Inline SVG or CSS shapes | Immediate | < 1KB each |

---

## 8. Mobile-First Behaviour

90%+ of Malaysian searches are mobile. The homepage is designed mobile-first.

### Mobile Layout Adaptations

| Section | Mobile Behaviour |
|---|---|
| **Hero** | Full-width. Vehicle selector becomes full-screen bottom sheet on tap |
| **Vehicle Selector** | Stacked accordion (not side-by-side). Brand logos in 2×3 grid |
| **Temperature Gauges** | Stack vertically. Swipe-able cards |
| **Symptom Checker** | Chips wrap to 2-column grid. Results stack below |
| **Fluid Warning** | Cards stack vertically. One card per screen width |
| **Transmission Explorer** | Horizontal swipe carousel (CSS scroll-snap) |
| **Known Issues** | Swipe cards (one at a time) |
| **Pricing Table** | Horizontal scroll with sticky first column |
| **Location** | Map on top, details below. Full-width CTA buttons |
| **SEO Footer** | Accordion groups (collapsed by default, expandable) |

### Sticky Mobile Elements

```
┌─────────────────────────┐
│  Content scrolls here   │
│                         │
│                         │
│                         │
│                         │
├─────────────────────────┤
│  [📞 WhatsApp]  [📋 Quote] │  ← sticky bottom bar (60px)
└─────────────────────────┘
```

- Bottom sticky bar with two CTA buttons
- Appears after scrolling past hero (not on initial load — avoids CLS)
- Transparent bg with backdrop-blur

---

## 9. Conversion Architecture

### Primary Conversion Paths

```
Path 1: Vehicle Selector → Vehicle Page → Quote Form
        "Pilih kereta anda" → full gearbox info → "Dapatkan quotation"

Path 2: Symptom Checker → Matched Issue → WhatsApp
        "Gear tersentak" → "CVT judder RM 800-2,500" → "Chat sekarang"

Path 3: Price Table → WhatsApp with Pre-filled Message
        Sees "CVT belt RM 3,000-7,000" → WhatsApp: "Saya nak tanya harga CVT belt untuk Myvi 2019"

Path 4: Known Issue Card → Vehicle Page → Quote Form
        Reads about X50 DCT problem → trusts expertise → requests quote

Path 5: Fluid Warning → Guide Page → Workshop Visit
        "My CVT needs the right fluid" → reads guide → comes for service
```

### WhatsApp Deep Links

Every CTA generates a contextual pre-filled WhatsApp message:

| CTA Location | Pre-filled Message Template |
|---|---|
| Hero | `Salam, saya nak tanya tentang servis gearbox.` |
| After Symptom Check | `Salam, kereta saya [Model] ada masalah [symptom]. Boleh bantu?` |
| After Vehicle Select | `Salam, saya nak tanya tentang gearbox [Model] [Variant].` |
| Price Table | `Salam, saya nak quotation untuk [service] — kereta [Model].` |
| Known Issue Card | `Salam, kereta saya [Model] ada masalah [issue_title]. Berapa kos?` |

**Technical:** `https://wa.me/60XXXXXXXXX?text=URL_ENCODED_MESSAGE`

### Quote Form Fields (for `/hubungi/dapatkan-quotation/`)

```
1. Jenama kereta *           [Dropdown — from vehicle_database brands]
2. Model *                   [Dropdown — filtered by brand]
3. Tahun *                   [Dropdown — from year_from/year_to]
4. Jenis gearbox             [Auto-filled from selection]
5. Simptom / masalah *       [Multi-select chips from symptom list]
6. Keterangan tambahan       [Textarea — optional]
7. Nama *                    [Text]
8. No. telefon / WhatsApp *  [Tel input]
9. Kawasan anda              [Dropdown — Shah Alam, Klang, PJ, etc.]
```

Auto-fill gearbox type from vehicle selection = shows intelligence. User picks "Myvi 2019" → form auto-shows "Super CVT-i".

---

## 10. Schema & Structured Data

### Homepage Schema Stack

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AutoRepair",
      "name": "Gearbox Specialist",
      "description": "Pakar gearbox dan transmisi #1 di Selangor. Overhaul, repair, dan servis CVT, AT, DCT untuk semua jenama kereta Malaysia.",
      "url": "https://gearboxspecialist.com.my",
      "telephone": "+60XX-XXX-XXXX",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "[Street]",
        "addressLocality": "Shah Alam",
        "addressRegion": "Selangor",
        "postalCode": "40XXX",
        "addressCountry": "MY"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "3.XXXX",
        "longitude": "101.XXXX"
      },
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      ],
      "areaServed": [
        {"@type": "City", "name": "Shah Alam"},
        {"@type": "City", "name": "Klang"},
        {"@type": "City", "name": "Petaling Jaya"},
        {"@type": "City", "name": "Subang Jaya"},
        {"@type": "State", "name": "Selangor"}
      ],
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Servis Gearbox",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "CVT Fluid Change",
              "description": "Tukar minyak CVT dengan fluid yang betul untuk jenama kereta anda"
            },
            "priceSpecification": {
              "@type": "PriceSpecification",
              "priceCurrency": "MYR",
              "minPrice": "200",
              "maxPrice": "500"
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Service",
              "name": "Gearbox Overhaul",
              "description": "Full overhaul gearbox termasuk valve body, solenoid, dan seal replacement"
            },
            "priceSpecification": {
              "@type": "PriceSpecification",
              "priceCurrency": "MYR",
              "minPrice": "2500",
              "maxPrice": "8000"
            }
          }
        ]
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "XXX"
      }
    },
    {
      "@type": "WebSite",
      "name": "Gearbox Specialist",
      "url": "https://gearboxspecialist.com.my",
      "potentialAction": {
        "@type": "SearchAction",
        "target": "https://gearboxspecialist.com.my/cari?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Berapa kos overhaul gearbox di Malaysia?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Kos overhaul gearbox bergantung kepada jenis gearbox dan masalah. Anggaran: Tukar minyak CVT RM 200-500, valve body repair RM 800-2,500, CVT belt RM 3,000-7,000, full overhaul RM 2,500-8,000."
          }
        },
        {
          "@type": "Question",
          "name": "Apa tanda gearbox kereta rosak?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Tanda biasa gearbox rosak: gear tersentak semasa tukar gear, RPM naik tapi kereta lambat, gear slip atau tak masuk, kereta bergetar waktu pecut, bunyi bising dari gearbox, dan minyak gear bocor."
          }
        },
        {
          "@type": "Question",
          "name": "CVT gearbox boleh overhaul ke?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Ya, CVT boleh di-overhaul. Bergantung kepada masalah — tukar minyak CVT, repair valve body/solenoid, atau tukar CVT belt/pulley. Gearbox Specialist pakar dalam overhaul semua jenis CVT termasuk Daihatsu Super CVT-i, Honda CVT, Jatco CVT, dan Punch CVT."
          }
        }
      ]
    }
  ]
}
```

---

## Appendix: Section-by-Section Data Source Map

| Homepage Section | Primary Data Asset | Fields Used |
|---|---|---|
| Hero counters | All assets | Count of brands, models, variants, issues, profiles |
| Hero ticker | All assets | Curated facts from each asset |
| Vehicle Selector | `vehicle_database.json` | brands → models → variants (gearbox_type, gearbox_family, known_issue_ids) |
| Vehicle Selector fluid warning | `maintenance_specs.json` | transmission_fluid → oem_spec, NEVER_use |
| Temperature Dashboard | `transmission_profiles.json` | pid_baselines → transmission_fluid_temp (all ranges) |
| Temperature Comparison | `transmission_profiles.json` | city_traffic_typical per CVT family |
| Symptom Checker | `known_issues.json` | category, consumer_explanation, repair_cost_myr, variant_ids |
| Fluid Warning Cards | `maintenance_specs.json` | transmission_fluid → oem_spec, NEVER_use per brand |
| Transmission Explorer | `transmission_profiles.json` | All 22 profiles → type, family, used_by_variants |
| Known Issues Carousel | `known_issues.json` | Top 5 issues → title, consumer_explanation, severity, repair_cost_myr, typical_mileage_km |
| Pricing Table | `known_issues.json` | repair_cost_myr aggregated |
| SEO Footer Links | `vehicle_database.json` | All brand/model names for link generation |

---

*Homepage Blueprint v1.0 — Gearbox Specialist (gearboxspecialist.com.my)*
*Design philosophy: Data-driven authority meets Malaysian accessibility.*
*Every pixel earns trust. Every interaction drives conversion. Every byte of data serves SEO.*
