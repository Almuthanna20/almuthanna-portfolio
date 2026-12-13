import {
  AnalyticsSummary,
  Category,
  HeroShowcaseConfig,
  ProfileData,
  Project,
  SiteSettings,
  ThemePreset,
  ThemeTokens
} from '../types';
import { makeLogoSvg, makeSvgArtwork } from '../utils/artwork';

export const ORIGINAL_DARK_TOKENS: ThemeTokens = {
  colorPrimary: '#135213',
  colorPrimaryDark: '#123b19',
  colorPrimaryShadow: '#0c290c',
  colorSecondary: '#006400',
  colorAccent: '#ffa500',
  colorBackground: '#111822',
  colorSurface: '#161f2c',
  colorCardFeatured: '#ffa500',
  colorCardHighlight: '#006400',
  colorCardArchive: '#cecdcd',
  colorText: '#ffffff',
  colorTextDark: '#111822',
  colorMuted: '#9aa6b8',
  colorFooterMuted: '#747474',
  colorBorder: 'rgba(255, 255, 255, 0.16)',
  colorButton: '#ffa500',
  colorButtonText: '#000000',
  colorButtonHover: '#ffffff',
  colorNavigation: 'rgba(0, 0, 0, 0.14)',
  colorFooter: '#080b0f',
  colorRatingStar: '#ffc107'
};

export const LIGHT_STUDIO_TOKENS: ThemeTokens = {
  colorPrimary: '#135213',
  colorPrimaryDark: '#123b19',
  colorPrimaryShadow: 'rgba(12, 41, 12, 0.25)',
  colorSecondary: '#006400',
  colorAccent: '#ffa500',
  colorBackground: '#f2f5f3',
  colorSurface: '#e5ece7',
  colorCardFeatured: '#ffa500',
  colorCardHighlight: '#006400',
  colorCardArchive: '#ffffff',
  colorText: '#111822',
  colorTextDark: '#111822',
  colorMuted: '#4c5968',
  colorFooterMuted: '#8d99a7',
  colorBorder: 'rgba(17, 24, 34, 0.15)',
  colorButton: '#ffa500',
  colorButtonText: '#000000',
  colorButtonHover: '#135213',
  colorNavigation: 'rgba(19, 82, 19, 0.85)',
  colorFooter: '#080b0f',
  colorRatingStar: '#ffc107'
};

export const DEFAULT_THEME_PRESETS: ThemePreset[] = [
  {
    id: 'original-dark',
    name: 'Original Dark Identity',
    isDefault: true,
    tokens: ORIGINAL_DARK_TOKENS
  },
  {
    id: 'light-studio',
    name: 'Light Studio Variant',
    tokens: LIGHT_STUDIO_TOKENS
  }
];

export const DEFAULT_PROFILE: ProfileData = {
  fullName: {
    en: 'Almuthanna Bahareth',
    ar: 'المثنى باهارثة'
  },
  professionalTitle: {
    en: 'Graphic Designer | Visual Content Creator | Creative Designer',
    ar: 'مصمم جرافيك | صانع محتوى بصري | مصمم إبداعي'
  },
  shortIntro: {
    en: 'Crafting memorable brand identities, sports & commercial visuals, social media campaigns, and motion graphics designed to stand out with precision and impact.',
    ar: 'أصمم الهويات البصرية الاحترافية، التصاميم الإعلانية والرياضية، حملات منصات التواصل، والموشن جرافيك بدقة وتأثير بصري مميز.'
  },
  biography: {
    en: 'I am Almuthanna Bahareth, a multidisciplinary graphic designer and visual content creator dedicated to building bold visual stories for brands, sports platforms, and creative initiatives.',
    ar: 'أنا المثنى باهارثة، مصمم جرافيك وصانع محتوى بصري متعدد التخصصات، أعمل على صياغة قصص بصرية قوية للعلامات التجارية والمنصات الرياضية والمبادرات الإبداعية.'
  },
  detailedJourney: {
    en: 'My creative journey combines solid design fundamentals—typography, visual hierarchy, color psychology, and composition—with modern digital media production across print, social media, branding, and motion graphics.',
    ar: 'تجمع مسيرتي الإبداعية بين أسس التصميم المتينة—الخطوط، التسلسل البصري، سيكولوجية الألوان، والتكوين—وبين الإنتاج الإعلامي الرقمي الحديث عبر المطبوعات، السوشيال ميديا، الهوية البصرية، والموشن جرافيك.'
  },
  profileImageUrl: '/src/assets/images/designer_portrait_1797011171112.jpg',
  aboutImageUrl: '/src/assets/images/designer_portrait_1797011171112.jpg',
  yearsOfExperience: 5,
  email: 'contact@almuthannabahareth.com',
  whatsapp: '+967773639195',
  phones: ['+967 773 639 195', '+967 700 883 435', '+967 730 498 266'],
  location: {
    en: 'Yemen — Available Worldwide',
    ar: 'اليمن — متاح للعمل عن بعد عالمياً'
  },
  skills: [
    { id: 'sk-1', name: { en: 'Brand & Visual Identity', ar: 'الهوية البصرية والعلامات التجارية' }, level: 95 },
    { id: 'sk-2', name: { en: 'Social Media & Campaign Design', ar: 'تصميم السوشيال ميديا والحملات' }, level: 96 },
    { id: 'sk-3', name: { en: 'Photo Manipulation & Compositing', ar: 'الدمج والمعالجة الاحترافية' }, level: 92 },
    { id: 'sk-4', name: { en: 'Motion Graphics & Video Editing', ar: 'الموشن جرافيك والمونتاج' }, level: 88 }
  ],
  software: [
    { id: 'sw-1', name: 'Adobe Photoshop', level: 97, category: { en: 'Raster & Compositing', ar: 'التصميم والدمج' } },
    { id: 'sw-2', name: 'Adobe Illustrator', level: 94, category: { en: 'Vector & Branding', ar: 'الشعارات والفيكتور' } },
    { id: 'sw-3', name: 'Adobe After Effects', level: 86, category: { en: 'Motion Graphics', ar: 'الموشن جرافيك' } },
    { id: 'sw-4', name: 'Adobe Premiere Pro', level: 88, category: { en: 'Video Editing', ar: 'مونتاج الفيديو' } }
  ],
  experience: [
    {
      id: 'exp-1',
      role: { en: 'Lead Visual Designer & Content Creator', ar: 'مصمم بصري رئيسي وصانع محتوى' },
      organization: { en: 'Independent Creative Studio (@alm.des7)', ar: 'استوديو إبداعي مستقل (@alm.des7)' },
      period: '2021 — Present',
      description: {
        en: 'Delivering brand identities, sports media kits, event campaigns, and motion videos for regional clients.',
        ar: 'تقديم الهويات البصرية، الحزم الإعلامية الرياضية، حملات الفعاليات، وفيديوهات الموشن للعملاء في المنطقة.'
      }
    },
    {
      id: 'exp-2',
      role: { en: 'Creative Media Designer', ar: 'مصمم وسائط إبداعية' },
      organization: { en: 'Vision IT & Community Initiatives', ar: 'مجموعة فيجن والمبادرات المجتمعية' },
      period: '2019 — 2021',
      description: {
        en: 'Designed institutional announcements, seasonal campaigns, volunteer team logos, and promotional graphics.',
        ar: 'تصميم الإعلانات المؤسسية، الحملات الموسمية، شعارات الفرق التطوعية، والتصاميم الترويجية.'
      }
    }
  ],
  achievements: [
    {
      id: 'ach-1',
      title: { en: '120+ Delivered Commercial & Brand Projects', ar: 'إنجاز أكثر من 120 مشروعاً تجارياً وهوية بصرية' },
      year: '2024',
      description: {
        en: 'Completed visual campaigns across sports media, retail products, and technology communities.',
        ar: 'تنفيذ حملات بصرية شملت الإعلام الرياضي، المنتجات التجارية، والمجتمعات التقنية.'
      }
    },
    {
      id: 'ach-2',
      title: { en: 'Cross-Media Creative Direction', ar: 'إدارة إبداعية متعددة الوسائط' },
      year: '2023',
      description: {
        en: 'Integrated print advertising, digital artwork, and motion video production into unified brand systems.',
        ar: 'دمج الإعلانات المطبوعة والفن الرقمي وإنتاج الفيديو ضمن أنظمة هوية موحدة.'
      }
    }
  ],
  socialLinks: [
    { id: 'soc-1', platform: 'Instagram', url: 'https://instagram.com/alm.des7', label: '@alm.des7' },
    { id: 'soc-2', platform: 'Behance', url: 'https://behance.net', label: 'Behance' },
    { id: 'soc-3', platform: 'WhatsApp', url: 'https://wa.me/967773639195', label: 'WhatsApp' }
  ]
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: {
    en: 'Almuthanna Bahareth — Creative Portfolio',
    ar: 'المثنى باهارثة — معرض الأعمال الإبداعية'
  },
  siteDescription: {
    en: 'Official portfolio of Almuthanna Bahareth, Graphic Designer & Visual Content Creator.',
    ar: 'المعرض الرسمي لأعمال المصمم الجرافيكي وصانع المحتوى البصري المثنى باهارثة.'
  },
  tagline: {
    en: 'All things of creative design & visual identity are here',
    ar: 'دقة بصرية، هويات جريئة وسرد إبداعي متقن'
  },
  copyrightText: {
    en: 'div & des by / Almuthanna Bahareth',
    ar: 'تصميم وتطوير / المثنى باهارثة'
  },
  logoUrl: makeLogoSvg(),
  faviconUrl: '',
  showreelVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  showreelPosterUrl: '/src/assets/images/project_mukalla_studio_1797011173171.jpg',
  showreelLeftBadge: { en: 'Visual', ar: 'التصميم' },
  showreelRightBadge: { en: 'is here', ar: 'هنا' },
  defaultLanguage: 'en',
  maintenanceMode: false,
  analyticsEnabled: true,
  activeThemeId: 'original-dark',
  homeSections: [
    { id: 'hero', enabled: true, order: 1 },
    { id: 'featuredProjects', enabled: true, order: 2 },
    { id: 'categoriesShowcase', enabled: true, order: 3 },
    { id: 'videoShowcase', enabled: true, order: 4 },
    { id: 'skillsAndStats', enabled: true, order: 5 },
    { id: 'recentProjects', enabled: true, order: 6 },
    { id: 'videoGallery', enabled: true, order: 7 },
    { id: 'contactCta', enabled: true, order: 8 }
  ],
  showcaseConfig: {
    projectIds: [
      'proj-mukalla-studio',
      'proj-almahra-sports',
      'proj-supermax-campaign',
      'proj-motion-reel'
    ],
    autoRotate: true,
    intervalMs: 5500,
    transitionStyle: 'zoom-reveal',
    pauseOnHover: true,
    showIndicators: true
  }
};

export const DEFAULT_SHOWCASE_CONFIG: HeroShowcaseConfig = {
  projectIds: [
    'proj-mukalla-studio',
    'proj-almahra-sports',
    'proj-supermax-campaign',
    'proj-motion-reel'
  ],
  autoRotate: true,
  intervalMs: 5500,
  transitionStyle: 'zoom-reveal',
  pauseOnHover: true,
  showIndicators: true
};

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-social',
    name: { en: 'Social Media Design', ar: 'تصاميم السوشيال ميديا' },
    description: {
      en: 'High-impact social campaigns, commercial product posters, and sports media visuals.',
      ar: 'حملات تواصل اجتماعي عالية التأثير وبوسترات منتجات تجارية وتصاميم إعلامية رياضية.'
    },
    slug: 'social-media-design',
    contentType: 'IMAGE',
    thumbnailUrl: '/src/assets/images/project_supermax_ad_1797011172434.jpg',
    order: 1,
    isVisible: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2025-01-01T10:00:00.000Z'
  },
  {
    id: 'cat-branding',
    name: { en: 'Branding & Visual Identity', ar: 'الهوية البصرية والشعارات' },
    description: {
      en: 'Complete brand guidelines, distinctive logos, typography systems, and stationery.',
      ar: 'أدلة هوية متكاملة، شعارات مميزة، أنظمة خطوط ومطبوعات رسمية.'
    },
    slug: 'branding-visual-identity',
    contentType: 'IMAGE',
    thumbnailUrl: '/src/assets/images/project_madad_branding_1797011172238.jpg',
    order: 2,
    isVisible: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2025-01-02T10:00:00.000Z'
  },
  {
    id: 'cat-motion',
    name: { en: 'Motion Graphics', ar: 'الموشن جرافيك' },
    description: {
      en: 'Animated brand intros, promotional reels, and dynamic typography motion pieces.',
      ar: 'مقدمات متحركة للعلامات التجارية، ريلز ترويجية وأعمال تايبوجرافي متحركة.'
    },
    slug: 'motion-graphics',
    contentType: 'VIDEO',
    thumbnailUrl: '/src/assets/images/project_mukalla_studio_1797011173171.jpg',
    order: 3,
    isVisible: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2025-01-03T10:00:00.000Z'
  },
  {
    id: 'cat-video',
    name: { en: 'Video Editing', ar: 'مونتاج الفيديو' },
    description: {
      en: 'Sports highlights, event recaps, and commercial video post-production.',
      ar: 'ملخصات رياضية، تغطيات فعاليات، ومونتاج إعلاني احترافي.'
    },
    slug: 'video-editing',
    contentType: 'VIDEO',
    thumbnailUrl: makeSvgArtwork('VIDEO EDITING', 'REELS & RECAPS', '#123b19', '#161f2c', '#ffa500'),
    order: 4,
    isVisible: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2025-01-04T10:00:00.000Z'
  },
  {
    id: 'cat-print',
    name: { en: 'Print Advertising', ar: 'الإعلانات المطبوعة' },
    description: {
      en: 'Roll-ups, billboards, packaging, and editorial print layouts.',
      ar: 'رول أب، لوحات إعلانية، تغليف منتجات وتصاميم طباعية.'
    },
    slug: 'print-advertising',
    contentType: 'IMAGE',
    thumbnailUrl: makeSvgArtwork('PRINT DESIGN', 'PACKAGING & BOARDS', '#111822', '#135213', '#ffa500'),
    order: 5,
    isVisible: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2025-01-05T10:00:00.000Z'
  },
  {
    id: 'cat-campaigns',
    name: { en: 'Advertising Campaigns', ar: 'الحملات الإعلانية' },
    description: {
      en: 'Cross-platform campaign direction combining static posters and promotional video.',
      ar: 'إدارة حملات إعلانية متكاملة تجمع بين البوسترات الثابتة والفيديوهات الترويجية.'
    },
    slug: 'advertising-campaigns',
    contentType: 'MIXED',
    thumbnailUrl: '/src/assets/images/project_vision_campaign_1797011172236.jpg',
    order: 6,
    isVisible: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2025-01-06T10:00:00.000Z'
  },
  {
    id: 'cat-art',
    name: { en: 'Digital Art', ar: 'الفن الرقمي والدمج' },
    description: {
      en: 'Creative photo manipulation, surreal compositing, and album covers.',
      ar: 'دمج الصور الإبداعي، التكوينات السريالية وأغلفة الإصدارات الفنية.'
    },
    slug: 'digital-art',
    contentType: 'IMAGE',
    thumbnailUrl: '/src/assets/images/project_almahra_sports_1797011171860.jpg',
    order: 7,
    isVisible: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2025-01-07T10:00:00.000Z'
  },
  {
    id: 'cat-other',
    name: { en: 'Other Projects', ar: 'مشاريع أخرى' },
    description: {
      en: 'Experimental design explorations and interdisciplinary creative works.',
      ar: 'تجارب تصميمية متنوعة وأعمال إبداعية مشتركة.'
    },
    slug: 'other-projects',
    contentType: 'MIXED',
    thumbnailUrl: makeSvgArtwork('SPECIAL WORKS', 'CREATIVE ARCHIVE', '#135213', '#161f2c', '#ffa500'),
    order: 8,
    isVisible: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2025-01-08T10:00:00.000Z'
  }
];

const emptySummary = () => ({
  average: 0,
  count: 0,
  distribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }
});

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'proj-almahra-sports',
    slug: 'almahra-sports-visual-identity',
    title: { en: 'Almahra Sports Brand Identity', ar: 'الهوية البصرية لمنصة المهرة الرياضية' },
    shortDescription: {
      en: 'Complete sports media identity system, matchday graphics & editorial layouts.',
      ar: 'نظام هوية إعلامية رياضية متكامل وتصاميم يوم المباريات والقوالب التحريرية.'
    },
    fullDescription: {
      en: 'Designed a cohesive sports media visual identity built around deep forest green and high-visibility orange accents, creating instantly recognizable templates for breaking news, match scores, and player highlights.',
      ar: 'تم تصميم هوية بصرية متكاملة لمنصة رياضية تعتمد على الأخضر العميق والبرتقالي الواضح، مع بناء قوالب فورية للأخبار العاجلة ونتائج المباريات وإبراز اللاعبين.'
    },
    objectives: {
      en: 'Establish rapid daily publishing consistency with strong contrast across mobile feeds.',
      ar: 'تحقيق ثبات بصري في النشر اليومي السريع مع تباين قوي يظهر بوضوح على شاشات الهواتف.'
    },
    designProcess: {
      en: 'Developed custom logo geometry, typographic hierarchy in Arabic & English, and modular card grids.',
      ar: 'تطوير هندسة الشعار، هرمية الخطوط العربية والإنجليزية، وشبكات بطاقات مرنة.'
    },
    finalResult: {
      en: 'Unified digital presence across web banners, social feeds, and broadcast graphics.',
      ar: 'حضور رقمي موحد عبر بانرات الويب ومنصات التواصل والرسوم التلفزيونية.'
    },
    categoryId: 'cat-branding',
    mediaType: 'IMAGE',
    coverImageUrl: '/src/assets/images/project_almahra_sports_1797011171860.jpg',
    imageFit: 'cover',
    aspectRatio: '3:4',
    gallery: [
      {
        id: 'g-1',
        url: '/src/assets/images/almahra_sports_detail_1797106261739.jpg',
        caption: { en: 'Matchday Mobile Templates & Typography System', ar: 'قوالب يوم المباريات ونظام الخطوط' }
      },
      {
        id: 'g-2',
        url: makeSvgArtwork('MATCHDAY GRID', 'TYPOGRAPHY & ACCENTS', '#111822', '#135213', '#ffa500'),
        caption: { en: 'Editorial Card Grid Specs', ar: 'مواصفات بطاقات النشر' }
      }
    ],
    videos: [],
    softwareUsed: ['Adobe Illustrator', 'Adobe Photoshop'],
    tags: ['Branding', 'Sports', 'Identity'],
    creationDate: '2025-01-15',
    isFeatured: true,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 1,
    displaySize: 'vertical-tall',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-01-15T12:00:00.000Z',
    updatedAt: '2025-01-15T12:00:00.000Z'
  },
  {
    id: 'proj-supermax-campaign',
    slug: 'supermax-commercial-manipulation',
    title: { en: 'SuperMax Product Compositing', ar: 'تصميم دمج تجاري — سوبر ماكس' },
    shortDescription: {
      en: 'Commercial photo manipulation & cooling atmosphere art direction for appliance campaign.',
      ar: 'معالجة ودمج إعلاني احترافي لإبراز جودة التبريد في حملة أجهزة منزلية.'
    },
    fullDescription: {
      en: 'Created an atmospheric commercial key visual combining realistic lighting, frost textures, and product retouching to communicate power and freshness.',
      ar: 'تصميم صورة إعلانية رئيسية تجمع بين الإضاءة الواقعية وتفاصيل الجليد وتنقية المنتج لإيصال رسالة القوة والانتعاش.'
    },
    objectives: {
      en: 'Elevate product appeal for outdoor billboards and high-converting social ads.',
      ar: 'رفع جاذبية المنتج للوحات الطرق وإعلانات السوشيال ميديا.'
    },
    designProcess: {
      en: 'Multi-layer compositing, custom color grading, shadow mapping, and Arabic/English ad lockups.',
      ar: 'دمج متعدد الطبقات، تصحيح لوني مخصص، رسم الظلال وتنسيق النصوص الإعلانية.'
    },
    finalResult: {
      en: 'High-resolution print-ready campaign visuals and square social variants.',
      ar: 'مخرجات إعلانية عالية الدقة جاهزة للطباعة ومنصات التواصل.'
    },
    categoryId: 'cat-social',
    mediaType: 'IMAGE',
    coverImageUrl: '/src/assets/images/project_supermax_ad_1797011172434.jpg',
    imageFit: 'cover',
    aspectRatio: '1:1',
    gallery: [
      {
        id: 'g-3',
        url: '/src/assets/images/supermax_campaign_detail_1797106260566.jpg',
        caption: { en: 'Studio Lighting & Billboard Key Visual Setup', ar: 'إعداد الإضاءة ولوحة الإعلان الرئيسية' }
      },
      {
        id: 'g-3b',
        url: makeSvgArtwork('SUPERMAX', 'FROST & SHADOW STUDY', '#111822', '#123b19', '#ffa500'),
        caption: { en: 'Color Calibration & Print Specs', ar: 'معايرة الألوان ومواصفات الطباعة' }
      }
    ],
    videos: [],
    softwareUsed: ['Adobe Photoshop'],
    tags: ['Compositing', 'Commercial', 'Product'],
    creationDate: '2025-01-20',
    isFeatured: true,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 2,
    displaySize: 'compact',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-01-20T12:00:00.000Z',
    updatedAt: '2025-01-20T12:00:00.000Z'
  },
  {
    id: 'proj-vision-group',
    slug: 'vision-it-group-28-campaign',
    title: { en: 'Vision IT Group 28 Series', ar: 'سلسلة تصاميم دفعة فيجن 28' },
    shortDescription: {
      en: 'Unified identity, Ramadan greetings, Eid posters, and event visual package.',
      ar: 'هوية بصرية موحدة وتصاميم رمضان والعيد والفعاليات لطلبة تقنية المعلومات.'
    },
    fullDescription: {
      en: 'Crafted a comprehensive series of community visuals for Vision IT Group 28, blending geometric tech motifs with celebratory seasonal art direction.',
      ar: 'إنتاج سلسلة متكاملة من التصاميم المجتمعية لدفعة فيجن 28، تمزج بين العناصر التقنية الهندسية والطابع الاحتفالي للمناسبات.'
    },
    objectives: {
      en: 'Give the academic community a modern, cohesive visual voice across all announcements.',
      ar: 'منح المجتمع الأكاديمي صوتاً بصرياً حديثاً ومتماسكاً في جميع إصداراته.'
    },
    designProcess: {
      en: 'Icon badge construction, seasonal color harmonization, and bilingual typography layout.',
      ar: 'بناء شارات الأيقونات ومواءمة الألوان الموسمية وتنسيق الخطوط.'
    },
    finalResult: {
      en: 'A reusable visual toolkit adopted for social channels, banners, and graduation milestones.',
      ar: 'حزمة بصرية معتمدة لقنوات التواصل والبانرات وفعاليات الدفعة.'
    },
    categoryId: 'cat-campaigns',
    mediaType: 'IMAGE',
    coverImageUrl: '/src/assets/images/project_vision_campaign_1797011172236.jpg',
    imageFit: 'cover',
    aspectRatio: '3:4',
    gallery: [
      {
        id: 'g-4',
        url: '/src/assets/images/vision_group_detail_1797106261700.jpg',
        caption: { en: 'Stationery, Access Kit & Community Badges', ar: 'المطبوعات وحزمة الهوية والشارات' }
      },
      {
        id: 'g-4b',
        url: makeSvgArtwork('VISION 28', 'SEASONAL ART DIRECTION', '#135213', '#111822', '#ffa500'),
        caption: { en: 'Seasonal Typography Guide', ar: 'دليل الخطوط الموسمية' }
      }
    ],
    videos: [],
    softwareUsed: ['Adobe Illustrator', 'Adobe Photoshop'],
    tags: ['Vision', 'Community', 'Campaign'],
    creationDate: '2025-02-01',
    isFeatured: true,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 3,
    displaySize: 'vertical-tall',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-02-01T12:00:00.000Z',
    updatedAt: '2025-02-01T12:00:00.000Z'
  },
  {
    id: 'proj-madad-volunteer',
    slug: 'madad-volunteer-identity',
    title: { en: 'Madad Volunteer Team Identity', ar: 'شعار وهوية فريق مدد التطوعي' },
    shortDescription: {
      en: 'Symbolic emblem design representing solidarity, humanitarian support, and outreach.',
      ar: 'تصميم شعار رمزي يعبر عن التكافل والعمل التطوعي والمبادرة المجتمعية.'
    },
    fullDescription: {
      en: 'Designed the official emblem and stationery direction for Madad Volunteer Team, balancing clear geometric readability with warm humanitarian values.',
      ar: 'تصميم الشعار الرسمي والتوجه البصري لفريق مدد التطوعي، بمزيج يوازن بين وضوح الهندسة البصرية وقيم العطاء الإنساني.'
    },
    objectives: {
      en: 'Create a timeless mark legible across vests, roll-ups, certificates, and social avatars.',
      ar: 'ابتكار علامة خالدة واضحة على السترات والرول أب والشهادات وصور الحسابات.'
    },
    designProcess: {
      en: 'Sketching Arabic calligraphic proportions, vector grid refinement, and color testing.',
      ar: 'رسم النسب الخطية العربية، ضبط الشبكة الهندسية في الفيكتور، واختبار التباين.'
    },
    finalResult: {
      en: 'Complete vector logo suite with monochrome and dark-background adaptations.',
      ar: 'حزمة شعار فيكتور كاملة بنسخ أحادية اللون ونسخ للخلفيات الداكنة.'
    },
    categoryId: 'cat-branding',
    mediaType: 'IMAGE',
    coverImageUrl: '/src/assets/images/project_madad_branding_1797011172238.jpg',
    imageFit: 'cover',
    aspectRatio: '1:1',
    gallery: [
      {
        id: 'g-5',
        url: '/src/assets/images/madad_volunteer_detail_1797106282775.jpg',
        caption: { en: 'Field Vests, Lanyards & Emblem Pin', ar: 'سترات العمل التطوعي والبطاقات والشارة' }
      }
    ],
    videos: [],
    softwareUsed: ['Adobe Illustrator', 'Adobe Photoshop'],
    tags: ['Logo', 'Volunteer', 'Identity'],
    creationDate: '2025-02-05',
    isFeatured: false,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 4,
    displaySize: 'compact',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-02-05T12:00:00.000Z',
    updatedAt: '2025-02-05T12:00:00.000Z'
  },
  {
    id: 'proj-mukalla-studio',
    slug: 'mukalla-studio-art-direction',
    title: { en: 'Mukalla Studio Visual Direction', ar: 'الإخراج البصري — استوديو المكلا' },
    shortDescription: {
      en: 'Broadcast backdrop design & digital art direction for creative studio production.',
      ar: 'تصميم خلفيات البث والإخراج الفني الرقمي لإنتاج الاستوديوهات الإبداعية.'
    },
    fullDescription: {
      en: 'Crafted custom wide-format visual environments and editorial cover compositions tailored for studio filming and digital storytelling.',
      ar: 'تصميم بيئات بصرية عريضة وأغلفة إبداعية مخصصة لتصوير الاستوديوهات والسرد البصري الرقمي.'
    },
    objectives: {
      en: 'Achieve cinematic depth and balanced lighting that complements live studio subjects.',
      ar: 'تحقيق عمق سينمائي وإضاءة متوازنة تبرز عناصر التصوير داخل الاستوديو.'
    },
    designProcess: {
      en: 'Depth layering, architectural framing, and calibrated dark-green and amber accents.',
      ar: 'توزيع طبقات العمق، التأطير المعماري، وضبط درجات الأخضر الداكن والعنبر.'
    },
    finalResult: {
      en: '4K studio screen visuals and matching social promo assets.',
      ar: 'خلفيات شاشات بدقة 4K وملحقات ترويجية متناسقة.'
    },
    categoryId: 'cat-art',
    mediaType: 'IMAGE',
    coverImageUrl: '/src/assets/images/project_mukalla_studio_1797011173171.jpg',
    imageFit: 'cover',
    aspectRatio: '16:9',
    gallery: [
      {
        id: 'g-6',
        url: '/src/assets/images/mukalla_studio_detail_1797106261592.jpg',
        caption: { en: 'Broadcast Studio Set & Architectural Lighting', ar: 'ديكور الاستوديو والإضاءة المعمارية' }
      },
      {
        id: 'g-6b',
        url: makeSvgArtwork('MUKALLA STUDIO', '4K STAGE DEPTH', '#111822', '#135213', '#ffa500'),
        caption: { en: 'Screen Layer Composition', ar: 'توزيع طبقات الشاشات' }
      }
    ],
    videos: [],
    softwareUsed: ['Adobe Photoshop'],
    tags: ['Studio', 'Art Direction', 'Digital Art'],
    creationDate: '2025-02-10',
    isFeatured: true,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 5,
    displaySize: 'featured-large',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-02-10T12:00:00.000Z',
    updatedAt: '2025-02-10T12:00:00.000Z'
  },
  {
    id: 'proj-motion-reel',
    slug: 'creative-motion-identity-reel',
    title: { en: 'Creative Motion Identity Reel', ar: 'عرض الموشن جرافيك والهوية المتحركة' },
    shortDescription: {
      en: 'Dynamic kinetic typography, logo animation, and rhythm-driven visual transitions.',
      ar: 'تايبوجرافي حركي، تحريك شعارات وانتقالات بصرية متناغمة مع الإيقاع.'
    },
    fullDescription: {
      en: 'A curated motion graphics showcase demonstrating animated logo reveals, lower thirds, and social ad motion loops engineered for modern digital screens.',
      ar: 'عرض مختار لأعمال الموشن جرافيك يوضح تحريك الشعارات، الشرائط التعريفية، وحلقات الإعلانات المتحركة للشاشات الحديثة.'
    },
    objectives: {
      en: 'Bring static brand identities to life with smooth easing and crisp spatial rhythm.',
      ar: 'إحياء الهويات البصرية الثابتة بحركة سلسة وإيقاع بصري متقن.'
    },
    designProcess: {
      en: 'Storyboarding, vector asset preparation, keyframe timing, and audio synchronization.',
      ar: 'رسم القصة المصورة، تجهيز ملفات الفيكتور، ضبط الإطارات الزمنية والمزامنة الصوتية.'
    },
    finalResult: {
      en: 'Deliverables optimized in 16:9 and 9:16 formats for web and social distribution.',
      ar: 'مخرجات محسّنة بمقاسات 16:9 و9:16 للنشر على الويب والمنصات.'
    },
    categoryId: 'cat-motion',
    mediaType: 'VIDEO',
    coverImageUrl: makeSvgArtwork('MOTION REEL', 'AFTER EFFECTS SHOWCASE', '#123b19', '#080b0f', '#ffa500'),
    imageFit: 'cover',
    aspectRatio: '16:9',
    gallery: [],
    videos: [
      {
        id: 'vid-1',
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        posterUrl: '/src/assets/images/project_mukalla_studio_1797011173171.jpg',
        title: { en: 'Motion Graphics Showcase Preview', ar: 'معاينة عرض الموشن جرافيك' },
        sourceType: 'external'
      }
    ],
    softwareUsed: ['Adobe After Effects', 'Adobe Premiere Pro', 'Adobe Illustrator'],
    tags: ['Motion', 'Animation', 'Reel'],
    creationDate: '2025-02-14',
    isFeatured: false,
    isPublished: true,
    ratingsEnabled: true,
    displayOrder: 6,
    displaySize: 'horizontal-wide',
    viewCount: 0,
    ratingSummary: emptySummary(),
    createdAt: '2025-02-14T12:00:00.000Z',
    updatedAt: '2025-02-14T12:00:00.000Z'
  }
];

export const INITIAL_ANALYTICS: AnalyticsSummary = {
  totalWebsiteViews: 0,
  uniqueVisitors: 0,
  totalProjectViews: 0,
  totalRatings: 0,
  totalMessages: 0,
  siteRatingSum: 0,
  siteRatingCount: 0,
  daily: []
};
