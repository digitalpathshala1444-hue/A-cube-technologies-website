export const OFFICIAL_LOGO_PATH = '/assets/aistudio/Analysis_output_1_a0484882.png';

/**
 * Official A³ Cube Technologies contact details provided by the company.
 */
export const OFFICIAL_CONTACT = {
  companyName: 'A³ Cube Technologies',
  email: 'a3technologies3@gmail.com',
  phoneDisplay: '9216031379',
  phoneHref: 'tel:9216031379',
  emailHref: 'mailto:a3technologies3@gmail.com',
  whatsappNumber: '919216031379',
  whatsappCatalogueUrl: 'https://wa.me/c/919216031379',
} as const;

export type ServiceId =
  | 'software-development'
  | 'whatsapp-automation'
  | 'telegram-bots'
  | 'website-development'
  | 'landing-pages'
  | 'ai-agents'
  | 'electronics-gadgets'
  | 'digital-business';

export interface ServiceItem {
  id: ServiceId;
  index: string;
  title: string;
  shortTitle: string;
  enquiryOption: string;
  summary: string;
  description: string;
  capabilities: string[];
  accent: 'blue' | 'violet' | 'silver';
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'software-development',
    index: '01',
    title: 'Software Development',
    shortTitle: 'Software Engineering',
    enquiryOption: 'Custom Software Development',
    summary: 'Custom software, business applications, management systems and digital platforms.',
    description:
      'We engineer reliable, bespoke software tailored to your workflows—from management systems and internal dashboards to scalable APIs and modern business applications.',
    capabilities: [
      'Custom business applications',
      'Management systems & portals',
      'REST & real-time API architecture',
      'Database design & performance tuning',
    ],
    accent: 'blue',
  },
  {
    id: 'whatsapp-automation',
    index: '02',
    title: 'WhatsApp API & Automation',
    shortTitle: 'WhatsApp Automation',
    enquiryOption: 'WhatsApp API Integration',
    summary: 'WhatsApp Business API integrations, chatbots, automated communication and messaging systems.',
    description:
      'Connect your customer communication directly with WhatsApp Business API—enabling automated enquiry handling, structured replies, notifications, and CRM workflows.',
    capabilities: [
      'WhatsApp Business API integration',
      'Automated chatbots & reply flows',
      'Broadcast alerts & notifications',
      'CRM, sheet & webhook connections',
    ],
    accent: 'blue',
  },
  {
    id: 'telegram-bots',
    index: '03',
    title: 'Telegram Bots & Automation',
    shortTitle: 'Telegram Solutions',
    enquiryOption: 'Telegram Bot Development',
    summary: 'Telegram bots, custom bot development, integrations and automation.',
    description:
      'Build responsive, programmable Telegram bots for instant alerts, inline menus, group automation, external API bridges, and command-driven operational tools.',
    capabilities: [
      'Custom command & menu bots',
      'Community & group automation',
      'Live alert & reporting pipelines',
      'Webhook & third-party API bridges',
    ],
    accent: 'violet',
  },
  {
    id: 'website-development',
    index: '04',
    title: 'Website Development',
    shortTitle: 'Websites',
    enquiryOption: 'Website Development',
    summary: 'Professional corporate websites, business websites and e-commerce platforms.',
    description:
      'High-craft multi-page websites built for international presentation, fast load performance, responsive ergonomics, and clean content architecture.',
    capabilities: [
      'Corporate & brand websites',
      'E-commerce storefronts & ordering flows',
      'Interactive 3D & motion storytelling',
      'Mobile-first performance & SEO setup',
    ],
    accent: 'silver',
  },
  {
    id: 'landing-pages',
    index: '05',
    title: 'Web Page & Landing Page Development',
    shortTitle: 'Landing Pages',
    enquiryOption: 'Landing Page Development',
    summary: 'Landing pages, portfolios and interactive web experiences.',
    description:
      'Focused single-page websites, campaign microsites, and personal portfolios designed around clear visual hierarchy, strong messaging, and lead capture.',
    capabilities: [
      'Product & campaign landing pages',
      'Interactive portfolios & showreels',
      'Validated lead enquiry forms',
      'Fast responsive delivery',
    ],
    accent: 'violet',
  },
  {
    id: 'ai-agents',
    index: '06',
    title: 'Artificial Intelligence & AI Agents',
    shortTitle: 'AI & Agents',
    enquiryOption: 'AI Agent Development',
    summary: 'AI applications, AI agents, intelligent automation and AI integrations.',
    description:
      'Design practical AI-powered applications—from autonomous task agents and smart assistants to intelligent search, content workflows, and embedded model integrations.',
    capabilities: [
      'Custom AI applications & assistants',
      'Autonomous workflow AI agents',
      'Document & knowledge integration',
      'Intelligent decision & routing logic',
    ],
    accent: 'violet',
  },
  {
    id: 'electronics-gadgets',
    index: '07',
    title: 'Electronics & Gadgets',
    shortTitle: 'Electronics',
    enquiryOption: 'Electronics & Gadgets',
    summary: 'Modern electronics, innovative gadgets and technology products.',
    description:
      'Explore connected hardware concepts, embedded controllers, sensor interfaces, and modern gadget designs that bridge software with the physical world.',
    capabilities: [
      'Embedded controller concepts',
      'Smart device & gadget engineering',
      'Sensor data & web dashboards',
      'Hardware-software integration',
    ],
    accent: 'blue',
  },
  {
    id: 'digital-business',
    index: '08',
    title: 'Digital Business Solutions',
    shortTitle: 'Digital Solutions',
    enquiryOption: 'Business Automation',
    summary: 'Business automation, digital transformation and complete technology solutions.',
    description:
      'Unified digital infrastructure connecting websites, messaging automation, software tools, and intelligent workflows into one cohesive operational system.',
    capabilities: [
      'End-to-end business automation',
      'Cross-platform tool orchestration',
      'Digital presence transformation',
      'Scalable modular architecture',
    ],
    accent: 'silver',
  },
];

export type ProjectCategory =
  | 'All'
  | 'Web Platforms'
  | 'Business & Services'
  | 'Education'
  | 'AI & Emergency Tech';

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All',
  'Web Platforms',
  'Business & Services',
  'Education',
  'AI & Emergency Tech',
];

export interface RealProjectItem {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  url: string;
  displayUrl: string;
  category: Exclude<ProjectCategory, 'All'>;
  screenshot: string;
  summary: string;
  highlights: string[];
  accent: 'blue' | 'violet' | 'silver';
}

/**
 * Five real live websites inspected directly with headless Chromium screenshots saved in /public/assets/projects/.
 */
export const REAL_PROJECTS: RealProjectItem[] = [
  {
    id: 'apna-baithak',
    index: '01',
    name: 'Apna Baithak',
    subtitle: 'Pure Veg Restaurant · Eldeco City, Lucknow',
    url: 'https://apnabaithak.com',
    displayUrl: 'apnabaithak.com',
    category: 'Business & Services',
    screenshot: '/assets/projects/apna-baithak.png',
    summary:
      'Full online restaurant storefront for Apna Baithak featuring searchable menu browsing, category carousels, delivery location selection, shopping cart, and order navigation.',
    highlights: [
      'Searchable menu & food categories',
      'Cart, sign-in & my orders flow',
      'Mobile-friendly restaurant ordering UI',
    ],
    accent: 'silver',
  },
  {
    id: 'digital-pathshala',
    index: '02',
    name: 'Digital Pathshala',
    subtitle: 'Class 9 & 10 Coaching · Sitapur, Uttar Pradesh',
    url: 'https://digitalpathshalastp.vercel.app',
    displayUrl: 'digitalpathshalastp.vercel.app',
    category: 'Education',
    screenshot: '/assets/projects/digital-pathshala.png',
    summary:
      'Classroom coaching website showcasing Class 9 & 10 batches (NEEV, DHURANDAR, ICSE Warrior), monthly fees, test schedules, student achievements, faculty, and online admission entry.',
    highlights: [
      'Structured batch & fee cards',
      'Dedicated admission & achievements pages',
      'Location map, call & WhatsApp contact links',
    ],
    accent: 'blue',
  },
  {
    id: 'kabayan-movers',
    index: '03',
    name: 'Kabayan Movers',
    subtitle: 'Dubai Moving & Packing Services',
    url: 'https://kabayanmovers.vercel.app',
    displayUrl: 'kabayanmovers.vercel.app',
    category: 'Business & Services',
    screenshot: '/assets/projects/kabayan-movers.png',
    summary:
      '24/7 moving and packing service platform in Dubai covering home, villa, office, and warehouse moves with 1-ton and 3-ton pickup fleet details, service areas, FAQs, and WhatsApp quote preparation.',
    highlights: [
      'Service-area breakdown across Dubai & UAE',
      'Interactive moving quote preparation form',
      'Direct phone & WhatsApp enquiry actions',
    ],
    accent: 'blue',
  },
  {
    id: 'asm-technologies',
    index: '04',
    name: 'ASM Technologies',
    subtitle: 'Web Development & Custom Web Apps',
    url: 'https://asmtechnologies.in',
    displayUrl: 'asmtechnologies.in',
    category: 'Web Platforms',
    screenshot: '/assets/projects/asm-technologies.png',
    summary:
      'Independent software development studio website serving India, UAE, and the UK—featuring interactive Aurora, Orbit, and Grid background modes, services, pricing, portfolio showcase, and project intake.',
    highlights: [
      'Switchable animated backdrop modes',
      'Services, pricing & studio portfolio routes',
      'Project start & account sign-in entry',
    ],
    accent: 'violet',
  },
  {
    id: 'disaster-alert-ai',
    index: '05',
    name: 'Disaster Alert AI',
    subtitle: 'Iconic AI · Intelligent Disaster Emergency Assistant',
    url: 'https://disasteralertai.vercel.app',
    displayUrl: 'disasteralertai.vercel.app',
    category: 'AI & Emergency Tech',
    screenshot: '/assets/projects/disaster-alert-ai.png',
    summary:
      'Multilingual emergency assistance web application (Hindi, English, Hinglish) combining city weather & district warning sections, river discharge watch, emergency helplines, and voice/text assistant controls.',
    highlights: [
      'Multilingual Hindi, English & Hinglish interface',
      'Live weather, warning & river station views',
      'Quick safety protocols & India 112 helplines',
    ],
    accent: 'violet',
  },
];

export interface FounderItem {
  id: string;
  name: string;
  role: string;
  monogram: string;
  variant: 'prism-alpha' | 'prism-beta' | 'prism-gamma';
}

export const FOUNDERS: FounderItem[] = [
  {
    id: 'abhigyan-singh-maurya',
    name: 'Abhigyan Singh Maurya',
    role: 'Founder',
    monogram: 'AM',
    variant: 'prism-alpha',
  },
  {
    id: 'akarshit-dixit',
    name: 'Akarshit Dixit',
    role: 'Founder + Developer',
    monogram: 'AD',
    variant: 'prism-beta',
  },
  {
    id: 'atharva-dixit',
    name: 'Atharva Dixit',
    role: 'Founder',
    monogram: 'AD',
    variant: 'prism-gamma',
  },
];

export const ENQUIRY_SERVICE_OPTIONS = [
  'Custom Software Development',
  'Website Development',
  'Landing Page Development',
  'E-commerce Website',
  'WhatsApp API Integration',
  'WhatsApp Automation',
  'Telegram Bot Development',
  'AI Application',
  'AI Agent Development',
  'Business Automation',
  'Electronics & Gadgets',
  'Digital Marketing / Online Solutions',
  'Other',
] as const;

export const PROJECT_PURPOSE_OPTIONS = [
  'Business',
  'Education',
  'Personal',
  'Startup',
  'E-commerce',
  'Automation',
  'Other',
] as const;

export const EXISTING_SITE_OPTIONS = [
  'Yes',
  'No',
  'Need a new one',
] as const;

export const BUDGET_OPTIONS = [
  'Under ₹5,000',
  '₹5,000 – ₹15,000',
  '₹15,000 – ₹30,000',
  '₹30,000 – ₹50,000',
  '₹50,000 – ₹1,00,000',
  'Above ₹1,00,000',
  'Not decided yet',
] as const;

export const TIMELINE_OPTIONS = [
  'Urgent',
  'Within 1–2 Weeks',
  'Within 1 Month',
  'Within 2–3 Months',
  'Flexible',
] as const;

export const CONTACT_METHOD_OPTIONS = [
  'Email',
  'Phone Call',
  'WhatsApp',
] as const;

export const NAV_ROUTES = [
  { path: '/', label: 'HOME' },
  { path: '/about', label: 'ABOUT' },
  { path: '/services', label: 'SERVICES' },
  { path: '/projects', label: 'OUR WORK' },
  { path: '/team', label: 'OUR TEAM' },
  { path: '/contact', label: 'CONTACT' },
] as const;
