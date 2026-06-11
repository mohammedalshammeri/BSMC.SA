export interface Project {
  id: string
  slug: string
  title: { ar: string; en: string }
  category: 'marketing' | 'technology' | 'events'
  tags: string[]
  year: number
  client: string
  coverImage: string
  heroMedia: string
  overview: { ar: string; en: string }
  challenge: { ar: string; en: string }
  solution: { ar: string; en: string }
  results: { ar: string; en: string }
  gallery: string[]
  featured: boolean
  color?: string // accent color for card
}

export const projects: Project[] = [
  {
    id: '01',
    slug: 'integrated-brand-launch',
    title: {
      en: 'Integrated Brand Launch',
      ar: 'إطلاق هوية متكاملة',
    },
    category: 'marketing',
    tags: ['BRANDING', 'STRATEGY', 'CONTENT', 'SOCIAL'],
    year: 2022,
    client: 'Furniture Store — Bahrain',
    coverImage: '/pdfs/1.png',
    heroMedia: '/pdfs/1.png',
    overview: {
      en: 'A complete brand identity project for a furniture store in the Kingdom of Bahrain.',
      ar: 'هوية بصرية متكاملة لمحل مفروشات في مملكة البحرين.',
    },
    challenge: {
      en: 'The furniture store needed an elegant identity system that reflected its positioning and could be applied across print, stationery, interiors, and brand materials.',
      ar: 'احتاج محل المفروشات إلى هوية أنيقة تعكس مكانته وتُطبق على المطبوعات والقرطاسية والديكور الداخلي ومواد العلامة.',
    },
    solution: {
      en: 'We developed the visual identity, logo usage system, stationery applications, color palette, typography, uniforms, and interior brand concepts.',
      ar: 'طوّرنا الهوية البصرية ونظام استخدام الشعار وتطبيقات القرطاسية ولوحة الألوان والخطوط والزي وأفكار الديكور الداخلي.',
    },
    results: {
      en: 'A complete brand guideline and visual system ready for real-world application across the store experience.',
      ar: 'ملف إرشادات وهوية بصرية متكامل جاهز للتطبيق على تجربة المحل ومواده التشغيلية.',
    },
    gallery: [
      '/pdfs/1.png',
      '/pdfs/2.png',
      '/pdfs/3.png',
      '/pdfs/4.png',
      '/pdfs/5.png',
      '/pdfs/6.png',
      '/pdfs/7.png',
      '/pdfs/8.png',
      '/pdfs/9.png',
      '/pdfs/10.png',
      '/pdfs/11.png',
      '/pdfs/12.png',
      '/pdfs/13.png',
      '/pdfs/14.png',
      '/pdfs/15.png',
      '/pdfs/16.png',
      '/pdfs/17.png',
    ],
    featured: true,
    color: 'var(--bsmc-gold)',
  },
  {
    id: '02',
    slug: 'corporate-website-system',
    title: {
      en: 'Corporate Website & CMS',
      ar: 'موقع مؤسسي ونظام إدارة',
    },
    category: 'technology',
    tags: ['WEB', 'UI/UX', 'DEVELOPMENT', 'CMS'],
    year: 2025,
    client: 'Financial Services Company',
    coverImage: '/images/projects/02-cover.jpg',
    heroMedia: '/images/projects/02-hero.jpg',
    overview: {
      en: 'A premium bilingual (AR/EN) corporate website with a custom content management system.',
      ar: 'موقع مؤسسي ثنائي اللغة بتصميم فاخر ونظام إدارة محتوى مخصص.',
    },
    challenge: {
      en: 'The client had no digital presence and needed a platform that reflected their premium positioning.',
      ar: 'لم يكن للعميل حضور رقمي ويحتاج منصة تعكس مكانته الفاخرة.',
    },
    solution: {
      en: 'Custom Next.js application with bilingual support, CMS, and premium animation system.',
      ar: 'تطبيق Next.js مخصص مع دعم ثنائي اللغة ونظام CMS وحركات متميزة.',
    },
    results: {
      en: 'Launched in 6 weeks, 3x increase in qualified inquiries.',
      ar: 'إطلاق في 6 أسابيع، زيادة 3x في الاستفسارات المؤهلة.',
    },
    gallery: [
      '/images/projects/02-1.jpg',
      '/images/projects/02-2.jpg',
    ],
    featured: true,
    color: '#103D47',
  },
  {
    id: '03',
    slug: 'government-exhibition',
    title: {
      en: 'Government Exhibition Stand',
      ar: 'جناح معرض حكومي',
    },
    category: 'events',
    tags: ['EXHIBITION', 'BRANDING', 'PRODUCTION', 'BOOTH'],
    year: 2024,
    client: 'Government Entity',
    coverImage: '/images/projects/03-cover.jpg',
    heroMedia: '/images/projects/03-hero.jpg',
    overview: {
      en: 'Complete exhibition stand design, production, and operations management for a national event.',
      ar: 'تصميم وإنتاج وإدارة عمليات جناح معرض متكامل لفعالية وطنية.',
    },
    challenge: {
      en: 'Tight timeline, complex logistics, and a requirement for immersive visitor experience.',
      ar: 'جدول زمني ضيق ولوجستيات معقدة مع متطلبات تجربة زوار مميزة.',
    },
    solution: {
      en: 'End-to-end stand production with digital activations, live streaming and media coverage.',
      ar: 'إنتاج جناح متكامل مع تفعيلات رقمية وبث مباشر وتغطية إعلامية.',
    },
    results: {
      en: '15,000+ visitors, full media coverage, client satisfaction rating 9.8/10.',
      ar: 'أكثر من 15,000 زائر، تغطية إعلامية شاملة، تقييم رضا العميل 9.8/10.',
    },
    gallery: [
      '/images/projects/03-1.jpg',
      '/images/projects/03-2.jpg',
      '/images/projects/03-3.jpg',
    ],
    featured: true,
    color: '#8B5CF6',
  },
  {
    id: '04',
    slug: 'social-media-campaign',
    title: {
      en: 'Social Media Campaign',
      ar: 'حملة وسائل التواصل',
    },
    category: 'marketing',
    tags: ['SOCIAL', 'CONTENT', 'PERFORMANCE', 'VIDEO'],
    year: 2025,
    client: 'F&B Brand',
    coverImage: '/images/projects/04-cover.jpg',
    heroMedia: '/images/projects/04-hero.jpg',
    overview: {
      en: 'A performance-driven social media campaign spanning Instagram, TikTok, and Snapchat.',
      ar: 'حملة وسائل تواصل مدفوعة بالأداء على انستغرام وتيك توك وسناب شات.',
    },
    challenge: {
      en: 'Low brand visibility in a crowded F&B market with limited budget.',
      ar: 'ضعف الوضوح في سوق الأغذية والمشروبات المكتظ مع ميزانية محدودة.',
    },
    solution: {
      en: 'Creative-first content strategy with performance optimization and weekly reporting.',
      ar: 'استراتيجية محتوى إبداعية مع تحسين الأداء وتقارير أسبوعية.',
    },
    results: {
      en: '5x ROAS, 200% follower growth, 1M+ impressions in 30 days.',
      ar: 'عائد 5x على الإنفاق الإعلاني، نمو 200% في المتابعين، مليون+ ظهور في 30 يوماً.',
    },
    gallery: ['/images/projects/04-1.jpg'],
    featured: false,
    color: '#F59E0B',
  },
  {
    id: '05',
    slug: 'mobile-app-development',
    title: {
      en: 'Mobile App Development',
      ar: 'تطوير تطبيق جوال',
    },
    category: 'technology',
    tags: ['MOBILE', 'UI/UX', 'REACT NATIVE', 'IOS/ANDROID'],
    year: 2024,
    client: 'Real Estate Developer',
    coverImage: '/images/projects/05-cover.jpg',
    heroMedia: '/images/projects/05-hero.jpg',
    overview: {
      en: 'A bilingual real estate browsing and booking app for iOS and Android.',
      ar: 'تطبيق تصفح وحجز عقاري ثنائي اللغة لنظامي iOS وAndroid.',
    },
    challenge: {
      en: 'Complex property data, bilingual UX, and integration with existing CRM.',
      ar: 'بيانات عقارية معقدة وتجربة مستخدم ثنائية اللغة وتكامل مع نظام CRM موجود.',
    },
    solution: {
      en: 'React Native app with custom UI system, Arabic typography optimization, and CRM integration.',
      ar: 'تطبيق React Native مع نظام UI مخصص وتحسين طباعة عربية وتكامل مع CRM.',
    },
    results: {
      en: '10,000+ downloads in first month, 4.8/5 App Store rating.',
      ar: 'أكثر من 10,000 تحميل في الشهر الأول، تقييم 4.8/5 في متجر التطبيقات.',
    },
    gallery: ['/images/projects/05-1.jpg', '/images/projects/05-2.jpg'],
    featured: true,
    color: '#10B981',
  },
  {
    id: '06',
    slug: 'annual-corporate-event',
    title: {
      en: 'Annual Corporate Event',
      ar: 'الفعالية السنوية المؤسسية',
    },
    category: 'events',
    tags: ['EVENT', 'LIVE STREAMING', 'MEDIA', 'BRANDING'],
    year: 2025,
    client: 'Corporate Client',
    coverImage: '/images/projects/06-cover.jpg',
    heroMedia: '/images/projects/06-hero.jpg',
    overview: {
      en: 'Full production of an annual corporate gathering with 500+ attendees and live broadcast.',
      ar: 'إنتاج متكامل للتجمع السنوي المؤسسي مع أكثر من 500 حضور وبث مباشر.',
    },
    challenge: {
      en: 'Coordinating multiple vendors, live streaming logistics, and immersive event branding.',
      ar: 'تنسيق موردين متعددين وتنظيم البث المباشر والهوية البصرية للفعالية.',
    },
    solution: {
      en: 'BSMC handled end-to-end production, branding, live streaming, and post-event media packaging.',
      ar: 'تولت BSMC الإنتاج الكامل والهوية والبث المباشر وتغطية ما بعد الفعالية.',
    },
    results: {
      en: '500+ attendees, 2,000+ live viewers, 98% client satisfaction.',
      ar: 'أكثر من 500 حضور، 2,000+ مشاهدة مباشرة، 98% رضا العميل.',
    },
    gallery: [
      '/images/projects/06-1.jpg',
      '/images/projects/06-2.jpg',
    ],
    featured: true,
    color: '#EF4444',
  },
]
