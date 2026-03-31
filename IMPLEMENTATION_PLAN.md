# BSMC.SA — خطة التنفيذ الشاملة
# Business Solutions Marketing — Premium Agency Website

> مستوحى من تجربة Lusion.co — مُكيَّف بالكامل لهوية BSMC

---

## 1. تحليل موقع Lusion.co (ما رأيته بعينيّ)

### هيكل الصفحة الرئيسية:
```
[NAV]        ABOUT US | PROJECTS | CONTACT | LABS        [LET'S TALK]
─────────────────────────────────────────────────────────────────────
[HERO]       "Beyond Visions Within Reach"
             Full viewport — خلفية ثلاثية الأبعاد أو فيديو
             "SCROLL TO EXPLORE" — في الأسفل

[INTRO]      "We help brands create digital experiences..."
             paragraph واحد ثقيل بصريًا / About Us CTA

[FEATURED WORK]  شبكة مشاريع كاملة العرض — hover = reveal meta
                 Devin AI / Porsche / Synthetic Human / Meta / Spaace...

[PHILOSOPHY] نص تحريري — "a memorable, personalized experience"
             STEP INTO A NEW WORLD AND LET YOUR IMAGINATION RUN WILD

[CTA]        "IS YOUR BIG IDEA READY TO GO WILD?"
             "Let's work together!"

[FOOTER]     Address | hello@lusion.co | business@lusion.co
             Twitter / Instagram / LinkedIn
             ©2025 LUSION Creative Studio
```

### ما يجعله premium بالتحديد:
- **Custom cursor** داكن متحرك
- **Lenis** لـ smooth scrolling محسوب بدقة
- **GSAP ScrollTrigger** لكل reveal
- **نص ضخم جداً** في الـ hero — لا يوجد صور مبهجة
- **خلفية ثلاثية الأبعاد** خفية جداً تتحرك مع الـ mouse
- **font monospace للـ tags** مثل "WEB • DESIGN • 3D"
- **أوزان typography متفاوتة** — thin + bold في نفس الجملة
- بطاقات المشاريع: الصورة تكبر عند hover والبيانات تظهر من الأسفل
- **الـ nav** يختفي عند scroll للأسفل ويعود عند scroll للأعلى

---

## 2. معمارية المشروع الكاملة

```
e:\BSMC.SA\
├── PLAN
├── IMPLEMENTATION_PLAN.md        ← هذا الملف
└── bsmc-website/
    ├── package.json
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── next.config.ts
    ├── .env.local
    │
    ├── public/
    │   ├── fonts/
    │   │   ├── CenturyGothic.woff2        (EN)
    │   │   └── NotoSansArabic.woff2       (AR)
    │   ├── images/
    │   │   ├── projects/
    │   │   ├── clients/
    │   │   └── team/
    │   └── videos/
    │       └── hero-loop.mp4
    │
    └── src/
        ├── app/                          ← Next.js App Router
        │   ├── layout.tsx                ← Root layout + providers
        │   ├── page.tsx                  ← Home
        │   ├── about/
        │   │   └── page.tsx
        │   ├── services/
        │   │   └── page.tsx
        │   ├── work/
        │   │   ├── page.tsx
        │   │   └── [slug]/
        │   │       └── page.tsx
        │   ├── events/
        │   │   └── page.tsx
        │   └── contact/
        │       └── page.tsx
        │
        ├── components/
        │   ├── layout/
        │   │   ├── Navigation.tsx         ← Lusion-style minimal nav
        │   │   ├── Footer.tsx
        │   │   └── PageTransition.tsx     ← GSAP page transitions
        │   │
        │   ├── ui/
        │   │   ├── CustomCursor.tsx       ← Premium magnetic cursor
        │   │   ├── MagneticButton.tsx     ← Magnetic hover effect
        │   │   ├── RevealText.tsx         ← Mask reveal animation
        │   │   ├── SplitText.tsx          ← Character-level animation
        │   │   ├── ParallaxImage.tsx      ← Scroll parallax
        │   │   ├── AnimatedCounter.tsx    ← Counting numbers
        │   │   └── LanguageSwitcher.tsx   ← AR/EN toggle
        │   │
        │   ├── sections/
        │   │   ├── home/
        │   │   │   ├── HeroSection.tsx
        │   │   │   ├── IntroSection.tsx
        │   │   │   ├── FeaturedWork.tsx
        │   │   │   ├── ThreePillars.tsx
        │   │   │   ├── PhilosophySection.tsx
        │   │   │   ├── TrustSection.tsx
        │   │   │   └── HomeCTA.tsx
        │   │   ├── about/
        │   │   │   ├── AboutHero.tsx
        │   │   │   ├── StorySection.tsx
        │   │   │   ├── ValuesSection.tsx
        │   │   │   └── TeamSection.tsx
        │   │   ├── services/
        │   │   │   ├── ServicesHero.tsx
        │   │   │   ├── MarketingSection.tsx
        │   │   │   ├── TechnologySection.tsx
        │   │   │   └── EventsSection.tsx
        │   │   ├── work/
        │   │   │   ├── WorkGrid.tsx
        │   │   │   ├── ProjectCard.tsx
        │   │   │   └── WorkFilters.tsx
        │   │   └── contact/
        │   │       ├── ContactHero.tsx
        │   │       └── ContactForm.tsx
        │   │
        │   └── 3d/
        │       ├── HeroScene.tsx          ← Three.js/R3F hero background
        │       └── FloatingGeometry.tsx   ← Subtle 3D geometry
        │
        ├── lib/
        │   ├── gsap.ts                    ← GSAP plugins registration
        │   ├── lenis.ts                   ← Lenis smooth scroll setup
        │   └── utils.ts
        │
        ├── hooks/
        │   ├── useLanguage.ts
        │   ├── useCursor.ts
        │   ├── useScrollProgress.ts
        │   └── useReducedMotion.ts
        │
        ├── context/
        │   ├── LanguageContext.tsx
        │   └── CursorContext.tsx
        │
        ├── content/
        │   ├── ar.json                    ← كل المحتوى العربي
        │   ├── en.json                    ← كل المحتوى الإنجليزي
        │   └── projects.ts                ← بيانات المشاريع
        │
        └── styles/
            ├── globals.css
            ├── fonts.css
            └── animations.css
```

---

## 3. Design Tokens (تصميم الألوان والمقاسات)

```ts
// tailwind.config.ts
const theme = {
  colors: {
    brand: {
      dark:    '#103D47',   // dark teal — الخلفية الرئيسية
      accent:  '#63A59F',   // muted teal — اللون المميز
      gray:    '#b4b4b4',   // neutral gray — النص الثانوي
      black:   '#000000',
      white:   '#ffffff',
      // Extended palette (مشتق من البراند):
      'dark-80':  '#103D47CC',
      'dark-60':  '#103D4799',
      'accent-20':'#63A59F33',
    }
  },
  fontFamily: {
    display: ['CenturyGothicAlt', 'Futura', 'sans-serif'],   // EN headings
    body:    ['CenturyGothicAlt', 'sans-serif'],               // EN body
    arabic:  ['Noto Sans Arabic', 'IBM Plex Arabic', 'sans-serif'],  // AR
    mono:    ['JetBrains Mono', 'monospace'],                  // tags/labels
  },
  fontSize: {
    // Fluid typography — تتكيف مع الشاشة
    'display-2xl': 'clamp(4rem, 12vw, 14rem)',   // hero headline
    'display-xl':  'clamp(3rem, 8vw, 9rem)',      // section headings
    'display-lg':  'clamp(2rem, 5vw, 6rem)',      // sub-headings
    'body-lg':     'clamp(1rem, 1.5vw, 1.25rem)', // body
    'label':       '0.75rem',                      // labels/tags
  }
}
```

---

## 4. مخطط المحتوى الثنائي اللغة (Bilingual Schema)

```json
// content/en.json
{
  "meta": {
    "siteName": "BSMC",
    "siteDescription": "Marketing, Technology & Events — Saudi Arabia"
  },
  "nav": {
    "about": "About",
    "services": "Services",
    "work": "Work",
    "events": "Events",
    "contact": "Contact",
    "cta": "Start Project"
  },
  "home": {
    "hero": {
      "tagline": "Beyond Strategy. Within Reach.",
      "headline": "We craft marketing, technology, and event experiences that elevate ambitious brands.",
      "subtext": "Based in Hail, Saudi Arabia — Built for the ambitious.",
      "cta1": "Start Your Project",
      "cta2": "View Our Work",
      "scrollCue": "Scroll to Explore"
    },
    "intro": {
      "label": "ABOUT BSMC",
      "heading": "An integrated studio that connects brands, technology, and audiences.",
      "body": "BSMC is Saudi Arabia's integrated solutions house — where bold marketing strategy, precision-built technology, and expertly managed events converge into a single focused force for your brand.",
      "sub": "We operate from Hail, but we think globally.",
      "link": "Our Story"
    },
    "work": {
      "label": "FEATURED WORK",
      "tagline": "A SELECTION OF OUR MOST PASSIONATELY CRAFTED WORKS",
      "cta": "View All Projects"
    },
    "pillars": {
      "label": "WHAT WE DO",
      "marketing": {
        "title": "Marketing",
        "description": "Strategy-first campaigns that build brands and convert audiences across every channel.",
        "tags": ["Social Media", "Branding", "Campaigns", "Content", "Performance"]
      },
      "technology": {
        "title": "Technology",
        "description": "Digital platforms, apps and automated systems engineered for business growth.",
        "tags": ["Websites", "Mobile Apps", "UI/UX", "Automation", "Systems"]
      },
      "events": {
        "title": "Events",
        "description": "End-to-end event production — from concept to live broadcast and post-event impact.",
        "tags": ["Planning", "Exhibitions", "Live Streaming", "Branding", "Coverage"]
      }
    },
    "philosophy": {
      "label": "OUR APPROACH",
      "line1": "We don't just execute — we think.",
      "line2": "Every project starts with a question: what does success actually look like for you?",
      "body": "Strategy, creativity, and execution are not three departments at BSMC — they are one discipline. We embed ourselves in your challenge, understand your Saudi audience, and produce work that moves people.",
      "cta": "READY TO BUILD SOMETHING EXCEPTIONAL?"
    },
    "trust": {
      "label": "TRUSTED BY",
      "metrics": [
        { "value": "150+", "label": "Projects Delivered" },
        { "value": "80+",  "label": "Clients Served" },
        { "value": "3",    "label": "Integrated Pillars" },
        { "value": "5+",   "label": "Years in Market" }
      ]
    },
    "cta": {
      "headline": "IS YOUR VISION READY TO GO LIVE?",
      "sub": "Let's build it together.",
      "button": "Start Your Project",
      "email": "info@bsmc.sa"
    }
  },
  "footer": {
    "location": "Hail, Saudi Arabia",
    "email": "info@bsmc.sa",
    "copyright": "©2026 BSMC — Business Solutions Marketing",
    "links": ["About", "Services", "Work", "Events", "Contact"]
  }
}
```

```json
// content/ar.json
{
  "meta": {
    "siteName": "BSMC",
    "siteDescription": "تسويق، تقنية وفعاليات — المملكة العربية السعودية"
  },
  "nav": {
    "about": "من نحن",
    "services": "خدماتنا",
    "work": "أعمالنا",
    "events": "الفعاليات",
    "contact": "تواصل معنا",
    "cta": "ابدأ مشروعك"
  },
  "home": {
    "hero": {
      "tagline": "ما وراء الاستراتيجية. في متناول يدك.",
      "headline": "نصنع حلولًا تسويقية وتقنية وتجارب فعاليات ترتقي بعلامتك إلى مستوى استثنائي.",
      "subtext": "من حائل، المملكة العربية السعودية — للطموحين.",
      "cta1": "ابدأ مشروعك",
      "cta2": "استعرض أعمالنا",
      "scrollCue": "مرر للاستكشاف"
    },
    "intro": {
      "label": "من نحن",
      "heading": "استوديو متكامل يربط بين العلامات التجارية والتقنية والجمهور.",
      "body": "BSMC هو بيت الحلول المتكاملة في المملكة العربية السعودية — حيث تلتقي استراتيجية التسويق الجريئة، والتقنية المبنية بدقة، وإدارة الفعاليات الاحترافية في قوة واحدة مركّزة لعلامتك التجارية.",
      "sub": "نعمل من حائل، لكننا نفكر عالمياً.",
      "link": "قصتنا"
    },
    "pillars": {
      "label": "ما نقدمه",
      "marketing": {
        "title": "التسويق",
        "description": "حملات مبنية على الاستراتيجية تبني علامات تجارية وتحوّل الجماهير عبر كل قناة.",
        "tags": ["وسائل التواصل", "الهوية", "الحملات", "المحتوى", "الأداء"]
      },
      "technology": {
        "title": "التقنية",
        "description": "منصات رقمية وتطبيقات وأنظمة مؤتمتة مهندسة لنمو الأعمال.",
        "tags": ["المواقع", "التطبيقات", "واجهة المستخدم", "الأتمتة", "الأنظمة"]
      },
      "events": {
        "title": "الفعاليات",
        "description": "إنتاج فعاليات متكامل — من المفهوم إلى البث المباشر والأثر ما بعد الفعالية.",
        "tags": ["التخطيط", "المعارض", "البث المباشر", "الهوية", "التغطية"]
      }
    },
    "cta": {
      "headline": "هل رؤيتك جاهزة للانطلاق؟",
      "sub": "لنبنيها معاً.",
      "button": "ابدأ مشروعك",
      "email": "info@bsmc.sa"
    }
  }
}
```

---

## 5. نظام الحركة (Motion System)

### مبادئ الحركة:
```
SLOW  = 0.8s–1.2s  (page transitions, hero entrances)
MED   = 0.4s–0.6s  (section reveals, card hovers)
FAST  = 0.15s–0.3s (cursor, button micro-interactions)

EASE_OUT    = [0.16, 1, 0.3, 1]     (أي شيء يدخل)
EASE_IN_OUT = [0.87, 0, 0.13, 1]    (transitions بين sections)
SPRING      = { type:"spring", damping:20, stiffness:100 }
```

### GSAP Animations Catalog:

```ts
// 1. Mask Text Reveal (مثل Lusion)
gsap.from(".reveal-text", {
  yPercent: 110,
  duration: 1.1,
  ease: "power4.out",
  stagger: 0.05,
  scrollTrigger: { trigger: el, start: "top 85%" }
});

// 2. Fade + Slide Up (sections)
gsap.from(".fade-up", {
  y: 60, opacity: 0,
  duration: 0.9,
  ease: "power3.out",
  stagger: 0.1,
  scrollTrigger: { trigger: el, start: "top 80%" }
});

// 3. Image Scale on Hover (project cards)
// CSS: transform: scale(1.05), transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)

// 4. Horizontal Marquee (trust section / clients)
gsap.to(".marquee-track", {
  xPercent: -50,
  duration: 20,
  ease: "none",
  repeat: -1
});

// 5. Magnetic Button Effect
const handleMouseMove = (e, el) => {
  const rect = el.getBoundingClientRect();
  const x = e.clientX - rect.left - rect.width/2;
  const y = e.clientY - rect.top - rect.height/2;
  gsap.to(el, { x: x*0.3, y: y*0.3, duration: 0.3 });
};

// 6. Parallax Images
gsap.to(".parallax-img", {
  yPercent: -20,
  ease: "none",
  scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 }
});

// 7. Page Transition (GSAP curtain)
// Curtain panel slides in → route changes → slides out
```

### Custom Cursor:
```tsx
// كما في Lusion — دائرة صغيرة + نقطة مركزية
// يتحول الشكل عند hover على:
//   - مشاريع: يصبح "VIEW"
//   - روابط:  يكبر ويتغير لون
//   - أزرار:  يصبح مغناطيسي
```

---

## 6. مواصفات كل صفحة

### 6.1 الصفحة الرئيسية (/)

```
┌─────────────────────────────────────────────────────────────┐
│  NAV  BSMC.SA    About | Services | Work | Events    [Start] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [THREE.JS BACKGROUND — subtle particle/geometry]           │
│                                                             │
│  Beyond Strategy.                  ← tagline (mono, small)  │
│  Within Reach.                                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  We craft marketing, technology,                    │   │
│  │  and event experiences that                         │   │
│  │  elevate ambitious brands.                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                 ← oversized, bold, 12vw font                │
│  [Start Your Project]  [View Our Work]                      │
│                                                             │
│                        SCROLL TO EXPLORE ↓                  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  ABOUT BSMC                           ← label (mono)        │
│                                                             │
│  An integrated studio that connects                         │
│  brands, technology, and audiences.   ← 60px heading        │
│                                                             │
│       [long paragraph]    [Our Story →]                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  FEATURED WORK                        ← label               │
│  A SELECTION OF OUR MOST PASSIONATELY CRAFTED WORKS        │
│                                                             │
│  ┌──────────────────────┐  ┌──────────────────────────┐    │
│  │ [Project Image]      │  │ [Project Image]           │    │
│  │ TAG1 • TAG2          │  │ TAG1 • TAG3               │    │
│  │ Project Name     ↗   │  │ Project Name          ↗   │    │
│  └──────────────────────┘  └──────────────────────────┘    │
│  [Full Width Card — Large featured project]                 │
│  ┌──────────────────────┐  ┌──────────────────────────┐    │
│  │ ...                  │  │ ...                       │    │
│  └──────────────────────┘  └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  WHAT WE DO            ← label                              │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │              │  │              │  │              │     │
│  │  MARKETING   │  │  TECHNOLOGY  │  │   EVENTS     │     │
│  │              │  │              │  │              │     │
│  │  [tags]      │  │  [tags]      │  │  [tags]      │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  OUR APPROACH                                               │
│                                                             │
│  We don't just execute — we think.  ← oversized italic      │
│                                                             │
│  [2-column philosophy text]                                 │
│                                                             │
│  READY TO BUILD SOMETHING EXCEPTIONAL?  ← scroll-triggered  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  TRUSTED BY                                                 │
│  [Client logos — marquee scroll]                            │
│                                                             │
│  150+          80+           3              5+              │
│  Projects    Clients      Pillars         Years             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  IS YOUR VISION READY TO GO LIVE?   ← full-width CTA        │
│                                                             │
│        Let's build it together.                             │
│                                                             │
│              [Start Your Project]                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  BSMC                    About  Services  Work  Events      │
│                                                             │
│  Hail, Saudi Arabia      info@bsmc.sa                       │
│                                                             │
│  [Instagram] [LinkedIn] [X] [Snapchat]                      │
│                                                             │
│  ©2026 BSMC — Business Solutions Marketing                  │
└─────────────────────────────────────────────────────────────┘
```

---

### 6.2 صفحة About (/about)

```
SECTIONS:
1. Hero — "We are BSMC" — full viewport text animation
2. Story — timeline-style لقصة الشركة
3. Integrated Model — رسم بياني يوضح التكامل بين الأعمدة الثلاثة
4. Values — 4 قيم أساسية (Strategy / Creativity / Execution / Partnership)
5. Saudi Focus — فقرة عن فهم السوق السعودي
6. CTA — "Work with us"
```

---

### 6.3 صفحة Services (/services)

```
LAYOUT: Sticky scroll storytelling

MARKETING SECTION:
- Full screen panel
- خلفية داكنة تدرجية
- قائمة الخدمات تظهر يمينًا + visual يسارًا
- Animated list reveal

TECHNOLOGY SECTION:
- خلفية مختلفة (أغمق/أفتح قليلاً)
- نفس pattern

EVENTS SECTION:
- يُبرز العمليات المتكاملة:
  Pre-Event → During → Post-Event
- بطاقات لكل نوع فعالية
```

---

### 6.4 صفحة Work (/work)

```
GRID LAYOUT:
- كبير، متباين التوزيع مثل masonry
- 3 فلاتر: Marketing / Technology / Events
- كل بطاقة: صورة + اسم + tags + سهم

PROJECT DETAIL (/work/[slug]):
- Hero media (صورة أو فيديو)
- Project overview
- Challenge → Solution → Results
- Gallery (grid)
- Next Project navigation
```

---

### 6.5 صفحة Events (/events)

```
- Hero قوي لقسم الفعاليات
- Grid للفعاليات المنفذة مع صور
- تفاصيل الخدمات:
  التخطيط / المعارض / إعداد الأجنحة / التسجيل
  البث المباشر / التغطية الإعلامية / الهوية / التسويق
- CTA لطلب تنظيم فعالية
```

---

### 6.6 صفحة Contact (/contact)

```
LAYOUT:
- نصف الشاشة: info
  - Hail, Saudi Arabia
  - info@bsmc.sa
  - Social links

- النصف الآخر: Form
  - Name
  - Company
  - Phone
  - Email
  - Service Interest (dropdown)
  - Budget Range (optional)
  - Message
  - [Send Message] — magnetic button
```

---

## 7. مخطط بيانات المشاريع

```ts
// content/projects.ts
export interface Project {
  id: string;
  slug: string;
  title: { ar: string; en: string };
  category: 'marketing' | 'technology' | 'events';
  tags: string[];
  year: number;
  client: string;
  coverImage: string;
  heroMedia: string;
  overview: { ar: string; en: string };
  challenge: { ar: string; en: string };
  solution: { ar: string; en: string };
  results: { ar: string; en: string };
  gallery: string[];
  featured: boolean;
}

export const projects: Project[] = [
  {
    id: '01',
    slug: 'brand-identity-launch',
    title: { en: 'Brand Identity Launch', ar: 'إطلاق هوية بصرية' },
    category: 'marketing',
    tags: ['BRANDING', 'STRATEGY', 'CONTENT'],
    year: 2025,
    client: 'Client A',
    coverImage: '/images/projects/01-cover.jpg',
    heroMedia: '/images/projects/01-hero.jpg',
    overview: { en: '...', ar: '...' },
    challenge: { en: '...', ar: '...' },
    solution: { en: '...', ar: '...' },
    results: { en: '...', ar: '...' },
    gallery: ['/images/projects/01-1.jpg', '/images/projects/01-2.jpg'],
    featured: true,
  },
  // ... 7 مشاريع إضافية
];
```

---

## 8. مواصفات الـ Navigation (مستوحاة من Lusion)

```tsx
// حالة الـ nav:
// - عند فتح الصفحة: شفاف فوق الـ hero
// - عند scroll: يختفي (translateY -100%)
// - عند scroll للأعلى: يعاد ظهوره بخلفية مع blur
// - في mobile: hamburger → full screen overlay menu

const navLinks = [
  { href: '/about',    label: { en: 'About',    ar: 'من نحن'    } },
  { href: '/services', label: { en: 'Services', ar: 'خدماتنا'   } },
  { href: '/work',     label: { en: 'Work',     ar: 'أعمالنا'   } },
  { href: '/events',   label: { en: 'Events',   ar: 'الفعاليات' } },
  { href: '/contact',  label: { en: 'Contact',  ar: 'تواصل'     } },
];
```

---

## 9. دعم RTL / LTR

```tsx
// layout.tsx
<html
  lang={lang}
  dir={lang === 'ar' ? 'rtl' : 'ltr'}
  className={lang === 'ar' ? 'font-arabic' : 'font-display'}
>
```

```css
/* RTL-specific overrides */
[dir="rtl"] .nav-links { flex-direction: row-reverse; }
[dir="rtl"] .card-arrow { transform: rotate(180deg); }
[dir="rtl"] .text-right-ltr { text-align: right; }
```

---

## 10. Dependencies الكاملة

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^4.0.0",
    "framer-motion": "^11.0.0",
    "gsap": "^3.12.0",
    "@gsap/react": "^2.1.0",
    "@studio-freight/lenis": "^1.0.42",
    "@react-three/fiber": "^8.17.0",
    "@react-three/drei": "^9.109.0",
    "three": "^0.168.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.4.0"
  }
}
```

---

## 11. ترتيب التنفيذ (Build Order)

```
PHASE 1 — Foundation (الأساس)
├── [ ] إنشاء مشروع Next.js + TypeScript
├── [ ] إعداد Tailwind CSS + design tokens
├── [ ] إضافة الخطوط (EN + AR)
├── [ ] إعداد GSAP + Lenis
├── [ ] LanguageContext + محتوى ثنائي اللغة
└── [ ] Layout الأساسي (Navigation + Footer)

PHASE 2 — Home Page (الصفحة الرئيسية)
├── [ ] HeroSection + Three.js background
├── [ ] IntroSection
├── [ ] FeaturedWork grid + ProjectCard
├── [ ] ThreePillars section
├── [ ] PhilosophySection
├── [ ] TrustSection + AnimatedCounters
└── [ ] HomeCTA

PHASE 3 — Inner Pages (الصفحات الداخلية)
├── [ ] About page
├── [ ] Services page (sticky scroll)
├── [ ] Work grid + filters
├── [ ] Work [slug] detail page
├── [ ] Events page
└── [ ] Contact page + form

PHASE 4 — Polish (الصقل)
├── [ ] Custom cursor component
├── [ ] Page transitions
├── [ ] Mobile optimization
├── [ ] RTL refinements
├── [ ] Performance audit
└── [ ] Reduced-motion support
```

---

## 12. ملاحظات تقنية مهمة

### Three.js في الـ Hero:
- **لا** تستخدم Three.js إلا في الـ hero
- اجعله كـ `dynamic import` مع `ssr: false`
- Particle system بسيط أو geometry هندسية
- يتحرك مع mouse بشكل خفي (parallax effect)
- يُوقف على mobile إذا أثّر على الأداء

### Lenis Integration مع GSAP:
```ts
// lib/lenis.ts
const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
```

### Images:
- استخدم `next/image` دائماً
- أضف `placeholder="blur"` لتحسين الـ LCP
- استخدم `sizes` prop بشكل صحيح

### Performance Targets:
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1
- Lighthouse Score > 90

---

## 13. الرسائل الرئيسية للبراند

### إنجليزي:
```
Hero:         "We craft marketing, technology, and event experiences that elevate ambitious brands."
About:        "Where strategy meets execution — driven by a deep understanding of the Saudi market."
Marketing:    "Your brand deserves more than visibility — it deserves impact."
Technology:   "Systems that work as hard as your team."
Events:       "Every detail, every moment, every audience member — accounted for."
CTA:          "IS YOUR VISION READY TO GO LIVE?"
```

### عربي:
```
Hero:         "نصنع حلولًا تسويقية وتقنية وتجارب فعاليات ترتقي بعلامتك إلى مستوى استثنائي"
About:        "حيث تلتقي الاستراتيجية بالتنفيذ — مدفوعًا بفهم عميق للسوق السعودي"
Marketing:    "علامتك تستحق أكثر من الظهور — تستحق الأثر"
Technology:   "أنظمة تعمل بنفس جدية فريقك"
Events:       "كل تفصيلة، كل لحظة، كل حضور — محسوب بدقة"
CTA:          "هل رؤيتك جاهزة للانطلاق؟"
```

---

## 14. مؤشرات النجاح (KPIs للتصميم)

```
✓ يبدو كموقع studio عالمي من الدرجة الأولى
✓ يعمل بشكل ممتاز باللغتين (AR + EN)
✓ الـ animations سلسة وليست مبالغًا فيها
✓ يُحمّل بسرعة (< 3s على 4G)
✓ يحافظ على المظهر الفاخر على الموبايل
✓ يوضح بوضوح الأعمدة الثلاثة (تسويق + تقنية + فعاليات)
✓ يشجع الزائر على التواصل
✓ محتوى احترافي وأصلي (ليس template)
✓ يستحضر نفس إحساس Lusion.co في المستوى والجودة
```

---

*خطة معدّة بالكامل — جاهزة للتنفيذ.*
