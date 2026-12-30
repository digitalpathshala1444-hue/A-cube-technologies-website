import websiteDevImg from '../assets/images/aqb_website_dev_1798621673279.webp';
import appDevImg from '../assets/images/aqb_app_dev_1798621672160.webp';
import whatsappBotImg from '../assets/images/aqb_whatsapp_bot_1798621673581.webp';
import posBillingImg from '../assets/images/aqb_pos_billing_1798621675129.webp';
import telegramBotImg from '../assets/images/aqb_telegram_bot_1798621674665.webp';
import webPageImg from '../assets/images/aqb_web_page_1798621675338.webp';

export type EditorialServiceSlug =
  | 'website-development'
  | 'app-development'
  | 'whatsapp-bot-development'
  | 'software-pos-billing-setup'
  | 'telegram-bot-development'
  | 'web-page-development';

export interface ServiceShowcaseItem {
  title: string;
  caption: string;
  details: string[];
}

export interface EditorialService {
  index: string;
  slug: EditorialServiceSlug;
  title: string;
  wheelLines: [string, string] | [string, string, string];
  shortTag: string;
  enquiryOption: string;
  /** Distinct muted natural color (no neon) */
  color: string;
  /** Soft natural tint background for editorial contrast sections */
  tint: string;
  /** Subtle border tint matching the natural pigment */
  borderTint: string;
  image: string;
  imageAlt: string;
  summary: string;
  heroHeadline: string;
  heroLead: string;
  description: string;
  showcaseHeading: string;
  showcases: ServiceShowcaseItem[];
  deliverables: string[];
  process: { step: string; detail: string }[];
  relatedProjectIds: string[];
  /** Optional live interactive demo link shown beneath the service description */
  demoUrl?: string;
  demoLabel?: string;
  /** Optional official WhatsApp Business Catalogue link */
  catalogueUrl?: string;
  catalogueLabel?: string;
}

export const EDITORIAL_SERVICES: EditorialService[] = [
  {
    index: '01',
    slug: 'website-development',
    title: 'Website Development',
    wheelLines: ['WEBSITE', 'DEVELOPMENT'],
    shortTag: 'Business, corporate & e-commerce',
    enquiryOption: 'Website Development',
    color: '#2F5061',
    tint: '#F0F4F6',
    borderTint: '#CFDBE1',
    image: websiteDevImg,
    imageAlt: 'Silver laptop and desktop monitor displaying the A³ Cube Technologies corporate website with Home, About Us, Services, Projects, and Contact navigation',
    summary:
      'Thoughtfully structured business, corporate, and e-commerce websites built for clarity, speed, and lasting trust.',
    heroHeadline: 'Websites built to represent your business with quiet authority.',
    heroLead:
      'From refined corporate sites to full online storefronts, we craft responsive web platforms that make complex offerings effortless to read and act on.',
    description:
      'Every site starts with information architecture—ensuring visitors immediately understand what you offer, see real proof of your work, and reach you without friction on mobile or desktop.',
    showcaseHeading: 'What we build',
    showcases: [
      {
        title: 'Business Websites',
        caption: 'Clear company sites designed to turn everyday visitors into real enquiries.',
        details: [
          'Service structure & intuitive navigation',
          'Validated contact & quote enquiry forms',
          'Fast mobile rendering & local search clarity',
        ],
      },
      {
        title: 'Corporate Websites',
        caption: 'Multi-page digital homes for organizations needing credibility across teams and markets.',
        details: [
          'Dedicated About, Work, Leadership & Contact routes',
          'Editorial typography and cohesive brand guidelines',
          'Accessible, maintainable component architecture',
        ],
      },
      {
        title: 'E-Commerce Websites',
        caption: 'Dependable online storefronts built around browsing ease, carts, and smooth ordering.',
        details: [
          'Searchable product & menu catalogs',
          'Cart management & customer order flows',
          'Mobile-first checkout & WhatsApp order alerts',
        ],
      },
    ],
    deliverables: [
      'Responsive multi-page architecture',
      'Custom typography & design system',
      'Validated enquiry & order flows',
      'Technical SEO & performance setup',
    ],
    process: [
      {
        step: 'Discovery & Structure',
        detail: 'We map your audience, pages, and exact actions visitors need to complete.',
      },
      {
        step: 'Editorial Design',
        detail: 'Clean layouts, photography direction, and legible hierarchy crafted for every screen.',
      },
      {
        step: 'Development',
        detail: 'Fast React engineering with clean routing, accessible controls, and reliable forms.',
      },
      {
        step: 'Launch & Handover',
        detail: 'End-to-end testing on desktop and mobile, followed by smooth deployment.',
      },
    ],
    relatedProjectIds: ['apna-baithak', 'asm-technologies', 'digital-pathshala'],
  },
  {
    index: '02',
    slug: 'app-development',
    title: 'App Development',
    wheelLines: ['APP', 'DEVELOPMENT'],
    shortTag: 'Android, mobile & custom apps',
    enquiryOption: 'Custom Software Development',
    color: '#3E6259',
    tint: '#F0F5F3',
    borderTint: '#CEE0DA',
    image: appDevImg,
    imageAlt: 'Modern smartphone on travertine stone displaying the A³ Cube Technologies mobile app with Home, About, Services, and Contact tabs',
    summary:
      'Dependable Android applications, cross-platform mobile apps, and bespoke software tailored around real daily use.',
    heroHeadline: 'Mobile experiences shaped for effortless everyday use.',
    heroLead:
      'We design and engineer Android applications, mobile companions, and custom app solutions with calm interfaces, crisp navigation, and dependable backend syncing.',
    description:
      'Great mobile apps feel obvious on the very first tap. We prioritize thumb-friendly ergonomics, fast offline-resilient screens, and straightforward user journeys that work smoothly on real devices.',
    showcaseHeading: 'Mobile capabilities',
    showcases: [
      {
        title: 'Android Applications',
        caption: 'Purpose-built Android apps crafted for smooth everyday performance across screen sizes.',
        details: [
          'Intuitive Material & custom navigation patterns',
          'Push notifications & live order or booking updates',
          'Battery-friendly, responsive screen performance',
        ],
      },
      {
        title: 'Mobile Applications',
        caption: 'Cross-platform mobile tools and progressive web apps reaching customers wherever they are.',
        details: [
          'Consistent interface across Android & iOS',
          'Touch-first booking, tracking, and catalog flows',
          'Offline-ready caching for dependable field access',
        ],
      },
      {
        title: 'Custom App Solutions',
        caption: 'Bespoke customer portals, internal field apps, and connected companion software.',
        details: [
          'Role-based sign-in & secure data sync',
          'REST API integration with existing business tools',
          'Admin dashboards for managing live app content',
        ],
      },
    ],
    deliverables: [
      'Interactive mobile UI & screen flows',
      'Android / cross-platform application build',
      'API & database connectivity',
      'Testing & deployment preparation',
    ],
    process: [
      {
        step: 'Journey Mapping',
        detail: 'We outline the core daily tasks your app needs to simplify for users.',
      },
      {
        step: 'Prototype & Flows',
        detail: 'Touch-friendly navigation and clear screen hierarchy refined before heavy build.',
      },
      {
        step: 'Engineering & Sync',
        detail: 'Clean application code paired with dependable APIs and notifications.',
      },
      {
        step: 'Device Testing',
        detail: 'Verified across real phone sizes for readability, speed, and zero dead ends.',
      },
    ],
    relatedProjectIds: ['disaster-alert-ai', 'kabayan-movers'],
  },
  {
    index: '03',
    slug: 'whatsapp-bot-development',
    title: 'WhatsApp Bot Development',
    wheelLines: ['WHATSAPP BOT', 'DEVELOPMENT'],
    shortTag: 'Automation, support & messaging',
    enquiryOption: 'WhatsApp API Integration',
    color: '#596A42',
    tint: '#F3F5EE',
    borderTint: '#D6DEC8',
    image: whatsappBotImg,
    imageAlt: 'Hand holding a smartphone showing an automated WhatsApp business assistant chat for A³ Cube Technologies with Services, Pricing, and Support buttons',
    summary:
      'WhatsApp Business automation, responsive customer support bots, structured messaging, and instant notifications.',
    heroHeadline: 'Meet your customers naturally on the app they already open daily.',
    heroLead:
      'Automate replies, handle routine support enquiries, share order alerts, and route leads directly through the WhatsApp Business API.',
    description:
      'Instead of asking customers to download yet another tool or wait hours for an email reply, structured WhatsApp automation answers common questions instantly while handing complex chats cleanly to your team.',
    showcaseHeading: 'Automation solutions',
    showcases: [
      {
        title: 'WhatsApp Automation',
        caption: 'Rule-based and structured flows that welcome leads, gather requirements, and cut repetitive typing.',
        details: [
          'Instant greeting & interactive option menus',
          'Lead capture synced directly to sheets or CRMs',
          'Follow-up reminders without manual chasing',
        ],
      },
      {
        title: 'Customer Support Bots',
        caption: 'Helpful 24/7 response flows for FAQs, timings, pricing inquiries, and human escalation.',
        details: [
          'Clear answers for common customer questions',
          'Ticket logging & smooth handover to staff',
          'Consistent, polite tone across every reply',
        ],
      },
      {
        title: 'Business Messaging & Notifications',
        caption: 'Reliable outbound updates for orders, bookings, invoices, and appointment reminders.',
        details: [
          'Official WhatsApp Business API templates',
          'Automated booking & dispatch confirmations',
          'Payment reminders & delivery status notices',
        ],
      },
    ],
    deliverables: [
      'WhatsApp Business API webhook setup',
      'Custom conversation & reply flow map',
      'CRM, spreadsheet, or store integration',
      'Notification template configuration',
    ],
    process: [
      {
        step: 'Conversation Mapping',
        detail: 'We document your most frequent customer questions and exact reply paths.',
      },
      {
        step: 'API & Webhook Build',
        detail: 'Secure integration connecting your WhatsApp number to your backend logic.',
      },
      {
        step: 'CRM & Alerts Linking',
        detail: 'Automatically log leads and push order or booking notifications.',
      },
      {
        step: 'Live Walkthrough',
        detail: 'Test every branch end-to-end before switching customers over.',
      },
    ],
    relatedProjectIds: ['kabayan-movers', 'apna-baithak'],
    catalogueUrl: 'https://wa.me/c/919216031379',
    catalogueLabel: 'View Our Catalogue',
  },
  {
    index: '04',
    slug: 'software-pos-billing-setup',
    title: 'Software POS & Billing Setup',
    wheelLines: ['SOFTWARE POS', '& BILLING SETUP'],
    shortTag: 'POS, billing & inventory',
    enquiryOption: 'Custom Software Development',
    color: '#8F6A3B',
    tint: '#F8F4EE',
    borderTint: '#E2D4C0',
    image: posBillingImg,
    imageAlt: 'Spacious modern retail store billing counter with an A³ Cube Technologies POS monitor, thermal receipt printer printing a receipt, barcode scanner, and steel cash drawer',
    summary:
      'Clean point-of-sale setups, reliable billing software, real-time inventory tracking, and calm daily business automation.',
    heroHeadline: 'Calm, accurate billing and inventory at every counter.',
    heroLead:
      'We set up modern POS systems, invoice workflows, stock management, and automated daily reporting designed for shops, restaurants, and service teams.',
    description:
      'Speed and accuracy matter most when a customer is standing at the counter. Our POS and billing setups eliminate messy paper ledgers, automate tax-ready receipts, and keep inventory synchronized automatically.',
    showcaseHeading: 'Operational modules',
    showcases: [
      {
        title: 'POS Systems',
        caption: 'Fast touch-friendly checkout counters configured for retail stores, cafes, and restaurants.',
        details: [
          'Quick item search, variants & barcode readiness',
          'Cash, UPI & card payment split recording',
          'Instant printed or digital customer receipts',
        ],
      },
      {
        title: 'Billing Software',
        caption: 'Structured invoicing with clear GST/tax line items, discounts, and clean ledger exports.',
        details: [
          'Numbered invoices & recurring billing records',
          'WhatsApp & email receipt sharing',
          'Simple daily cash closing summaries',
        ],
      },
      {
        title: 'Inventory & Business Automation',
        caption: 'Automatic stock deduction, low-stock alerts, and sales summaries without spreadsheet fatigue.',
        details: [
          'Real-time product & raw material stock tracking',
          'Supplier purchase records & low-stock alerts',
          'Automated daily sales reports for owners',
        ],
      },
    ],
    deliverables: [
      'Configured POS & billing software setup',
      'Catalog, pricing & tax rule onboarding',
      'Inventory & low-stock alert workflow',
      'Staff walkthrough & quick-start guide',
    ],
    process: [
      {
        step: 'Workflow Audit',
        detail: 'We review your counter flow, product categories, taxes, and receipt needs.',
      },
      {
        step: 'System Configuration',
        detail: 'Clean setup of items, billing templates, roles, and payment modes.',
      },
      {
        step: 'Automation & Reports',
        detail: 'Connect inventory tracking with daily closing summaries and alerts.',
      },
      {
        step: 'Counter Training',
        detail: 'Practical hands-on session so your staff feels comfortable immediately.',
      },
    ],
    relatedProjectIds: ['apna-baithak', 'digital-pathshala'],
    demoUrl: 'https://pos.asmtechnologies.in/studio/pos/home.html',
    demoLabel: 'Try This Demo',
  },
  {
    index: '05',
    slug: 'telegram-bot-development',
    title: 'Telegram Bot Development',
    wheelLines: ['TELEGRAM BOT', 'DEVELOPMENT'],
    shortTag: 'Bots, menus & integrations',
    enquiryOption: 'Telegram Bot Development',
    color: '#5E4D6B',
    tint: '#F4F1F6',
    borderTint: '#D8CFE0',
    image: telegramBotImg,
    imageAlt: 'Smartphone and laptop side by side running the A³ Cube Technologies Telegram bot with /start, /services, /support, and /quote commands and inline buttons',
    summary:
      'Custom Telegram bots, interactive inline menus, automated alerts, and dependable API integrations built for fast teams.',
    heroHeadline: 'Lightweight, programmable automation delivered right inside Telegram.',
    heroLead:
      'Run instant command tools, moderate communities, receive live operational alerts, and bridge web apps directly into Telegram chats and channels.',
    description:
      'Telegram excels at speed, inline buttons, and structured workflows. We craft clean, reliable bots that replace manual checks—giving owners and teams actionable updates right where they already communicate.',
    showcaseHeading: 'Bot capabilities',
    showcases: [
      {
        title: 'Telegram Automation',
        caption: 'Scheduled updates, channel broadcasting, group moderation, and automated task routing.',
        details: [
          'Instant new-enquiry & order notification pushes',
          'Smart group welcome & rule-enforcement flows',
          'Scheduled daily summaries & reminders',
        ],
      },
      {
        title: 'Custom Telegram Bots',
        caption: 'Interactive command-driven assistants with crisp inline keyboards and step-by-step inputs.',
        details: [
          'Structured multi-step form & booking bots',
          'Media handling, document delivery & lookups',
          'Admin-only commands with access controls',
        ],
      },
      {
        title: 'Business Integrations',
        caption: 'Reliable webhook bridges linking Telegram with websites, databases, and third-party APIs.',
        details: [
          'Two-way sync with web forms, CRMs & Google Sheets',
          'Real-time webhook handlers & error safeguards',
          'Clean logging & maintainable deployment setup',
        ],
      },
    ],
    deliverables: [
      'Custom Telegram bot source code',
      'Inline keyboard & command architecture',
      'Webhook & external API integration',
      'Admin permissions & deployment guide',
    ],
    process: [
      {
        step: 'Command Spec',
        detail: 'We define every user command, inline button, and automated trigger.',
      },
      {
        step: 'Bot Logic Build',
        detail: 'Clean, predictable state handling with helpful fallback prompts.',
      },
      {
        step: 'API Bridging',
        detail: 'Connect your website, sheets, database, or alerts securely via webhooks.',
      },
      {
        step: 'Verification & Launch',
        detail: 'Live test across private chats, groups, and admin workflows.',
      },
    ],
    relatedProjectIds: ['disaster-alert-ai', 'asm-technologies'],
  },
  {
    index: '06',
    slug: 'web-page-development',
    title: 'Web Page Development',
    wheelLines: ['WEB PAGE', 'DEVELOPMENT'],
    shortTag: 'Landing, promo & custom pages',
    enquiryOption: 'Landing Page Development',
    color: '#8A5240',
    tint: '#F7F1EE',
    borderTint: '#E1CFC7',
    image: webPageImg,
    imageAlt: 'Dark laptop on cream linen showcasing a distinct single-page A³ Cube Technologies web page design beside clay swatches and brass ruler',
    summary:
      'Focused landing pages, promotional campaign pages, and bespoke single-page web experiences designed to convert clearly.',
    heroHeadline: 'Focused single pages crafted to hold attention and inspire action.',
    heroLead:
      'Whether announcing a new launch, running a campaign, or presenting a portfolio, we design crisp, uncluttered web pages built around one clear message.',
    description:
      'A great single page strips away noise. We balance strong photography, calm editorial typography, purposeful pacing, and unmistakable calls to action so visitors understand your value in seconds.',
    showcaseHeading: 'Page formats',
    showcases: [
      {
        title: 'Landing Pages',
        caption: 'High-clarity launch and service pages built around one core promise and smooth lead capture.',
        details: [
          'Structured headline, proof & CTA flow',
          'Validated enquiry or signup forms',
          'Fast loading across mobile connections',
        ],
      },
      {
        title: 'Promotional Pages',
        caption: 'Timely campaign microsites, product highlights, and event announcement pages.',
        details: [
          'Custom visual styling matching your campaign',
          'Clear offer breakdown without visual clutter',
          'Share-ready OpenGraph metadata & previews',
        ],
      },
      {
        title: 'Custom Web Page Solutions',
        caption: 'Portfolios, interactive explainers, admission pages, and tailored digital brochures.',
        details: [
          'Bespoke layout & smooth subtle transitions',
          'Direct WhatsApp, call & email links',
          'Easy content updates & clean responsive grid',
        ],
      },
    ],
    deliverables: [
      'Bespoke single-page design & copy layout',
      'Mobile-first responsive build',
      'Working enquiry form & direct contact actions',
      'Share metadata & speed optimization',
    ],
    process: [
      {
        step: 'Goal & Copy Outline',
        detail: 'We lock down the single primary action and concise story arc.',
      },
      {
        step: 'Visual Composition',
        detail: 'Measured whitespace, natural color harmony, and photography framing.',
      },
      {
        step: 'Build & Motion',
        detail: 'Smooth, lightweight transitions that never distract from reading.',
      },
      {
        step: 'Speed & QA Check',
        detail: 'Tested across mobile and desktop viewports for crisp alignment.',
      },
    ],
    relatedProjectIds: ['digital-pathshala', 'kabayan-movers'],
  },
];

export const EDITORIAL_SERVICE_SLUGS = EDITORIAL_SERVICES.map((s) => s.slug);

export function getEditorialServiceBySlug(
  slug: string | undefined
): EditorialService | undefined {
  if (!slug) return undefined;
  return EDITORIAL_SERVICES.find((s) => s.slug === slug);
}
