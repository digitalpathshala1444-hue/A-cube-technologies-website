export type WheelServiceId =
  | 'website-development'
  | 'mobile-app-development'
  | 'telegram-bot-development'
  | 'whatsapp-bot-automation'
  | 'software-development'
  | 'artificial-intelligence'
  | 'ai-agents-automation'
  | 'ecommerce-development'
  | 'digital-business-solutions'
  | 'electronics-gadgets'
  | 'landing-page-development'
  | 'custom-technology-solutions';

export interface WheelServiceItem {
  id: WheelServiceId;
  index: string;
  title: string;
  shortLabel: string;
  watermarkWord: string;
  tagline: string;
  chapterNote: string;
  summary: string;
  description: string;
  accent: 'blue' | 'violet' | 'silver';
  glowHex: string;
  ambientRadial: string;
  enquiryOption: string;
  capabilities: string[];
  flowSteps: { step: string; detail: string }[];
  deliverables: string[];
}

/**
 * The 12 interactive services arranged around the A³ Cube Technologies Berry-Dial–inspired
 * rotating navigation instrument. Every chapter carries its own atmospheric lighting field
 * within the brand palette (black, metallic silver, electric blue, and violet).
 */
export const WHEEL_SERVICES: WheelServiceItem[] = [
  {
    id: 'website-development',
    index: '01',
    title: 'Website Development',
    shortLabel: 'Websites',
    watermarkWord: 'WEBSITES',
    tagline: 'Flagship multi-page web platforms engineered for speed and presence.',
    chapterNote: 'Chapter 01 · Web Architecture',
    summary: 'Corporate websites, business platforms, portals, and interactive 3D web experiences.',
    description:
      'We architect fast, responsive, multi-page websites built for international presentation—pairing crisp typographic hierarchy, modern frontend engineering, interactive motion, and clean backend integrations.',
    accent: 'blue',
    glowHex: '#38BDF8',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37,99,235,0.28) 0%, rgba(56,189,248,0.12) 38%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Website Development',
    capabilities: [
      'Multi-page corporate & brand websites',
      'Interactive 3D & motion-driven layouts',
      'Mobile-first performance & SEO structure',
      'CMS, forms, analytics & custom APIs',
    ],
    flowSteps: [
      { step: 'Architecture', detail: 'Routes, content hierarchy & UX wireframes' },
      { step: 'Design System', detail: 'Typography, dark/light surfaces & states' },
      { step: 'Engineering', detail: 'React, TypeScript, responsive layouts & motion' },
      { step: 'Launch', detail: 'Domain setup, speed tuning & live checks' },
    ],
    deliverables: ['Responsive Web App', 'SEO Metadata Setup', 'Enquiry Integration'],
  },
  {
    id: 'mobile-app-development',
    index: '02',
    title: 'Mobile App Development',
    shortLabel: 'Mobile Apps',
    watermarkWord: 'MOBILE',
    tagline: 'Responsive, touch-first apps crafted for iOS and Android users.',
    chapterNote: 'Chapter 02 · Mobile Engineering',
    summary: 'Modern mobile applications, progressive web apps, and connected companion interfaces.',
    description:
      'From service booking flows to real-time companion dashboards, we design fluid mobile experiences with crisp navigation, offline-ready caching, push notifications, and reliable backend APIs.',
    accent: 'violet',
    glowHex: '#A855F7',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(124,58,237,0.3) 0%, rgba(168,85,247,0.12) 40%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Custom Software Development',
    capabilities: [
      'Cross-platform mobile UI & PWAs',
      'Gesture-first navigation & smooth transitions',
      'Live API sync, auth & push workflows',
      'Dashboard & admin portal pairing',
    ],
    flowSteps: [
      { step: 'User Flows', detail: 'Core screens, taps & onboarding' },
      { step: 'Prototype', detail: 'Interactive mobile interface mockups' },
      { step: 'App Build', detail: 'State management, APIs & offline handling' },
      { step: 'Rollout', detail: 'Device testing & deployment packaging' },
    ],
    deliverables: ['Mobile Interface', 'Backend API Bridge', 'Admin Dashboard'],
  },
  {
    id: 'telegram-bot-development',
    index: '03',
    title: 'Telegram Bot Development',
    shortLabel: 'Telegram Bot',
    watermarkWord: 'TELEGRAM',
    tagline: 'Programmable command bots, instant alerts, and workflow automation.',
    chapterNote: 'Chapter 03 · Bot Systems',
    summary: 'Custom Telegram bots, inline menus, group automation, and webhook bridges.',
    description:
      'Automate operations directly inside Telegram with custom command bots, inline keyboards, real-time alert pipelines, file workflows, and direct integrations to your databases or web apps.',
    accent: 'blue',
    glowHex: '#38BDF8',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(14,165,233,0.24) 0%, rgba(37,99,235,0.14) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Telegram Bot Development',
    capabilities: [
      'Custom /command & inline menu bots',
      'Automated group & channel moderation',
      'Instant status alerts & daily reports',
      'Webhook, CRM & third-party API bridges',
    ],
    flowSteps: [
      { step: 'Bot Spec', detail: 'Commands, permissions & reply trees' },
      { step: 'Handlers', detail: 'Webhook listeners & inline callbacks' },
      { step: 'Integrations', detail: 'Database, sheets, AI or payment links' },
      { step: 'Deploy', detail: 'Reliable 24/7 cloud runtime & logging' },
    ],
    deliverables: ['Custom Bot Service', 'Command Documentation', 'Webhook Pipeline'],
  },
  {
    id: 'whatsapp-bot-automation',
    index: '04',
    title: 'WhatsApp Bot Development',
    shortLabel: 'WhatsApp Bot',
    watermarkWord: 'WHATSAPP',
    tagline: 'Automated customer replies, lead routing, and Business API systems.',
    chapterNote: 'Chapter 04 · Messaging Automation',
    summary: 'WhatsApp Business API bots, auto-replies, notifications, and CRM pipelines.',
    description:
      'Turn WhatsApp into an automated communication channel using the official Business API—handling incoming enquiries, structured menu replies, booking confirmations, alerts, and CRM handoffs automatically.',
    accent: 'silver',
    glowHex: '#CBD5E1',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(148,163,184,0.2) 0%, rgba(37,99,235,0.14) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'WhatsApp API Integration',
    capabilities: [
      'WhatsApp Business API integration',
      'Automated lead capture & FAQ flows',
      'Order, booking & reminder notifications',
      'CRM, Google Sheets & webhook syncing',
    ],
    flowSteps: [
      { step: 'API Setup', detail: 'Webhook verification & template planning' },
      { step: 'Flow Logic', detail: 'Greeting, qualification & fallback routing' },
      { step: 'Automation', detail: 'Instant notifications & team escalation' },
      { step: 'Go Live', detail: 'End-to-end delivery checks & monitoring' },
    ],
    deliverables: ['API Webhook Server', 'Reply Flow Engine', 'Template Config'],
  },
  {
    id: 'software-development',
    index: '05',
    title: 'Software Development',
    shortLabel: 'Software',
    watermarkWord: 'SOFTWARE',
    tagline: 'Bespoke applications, portals, and scalable operational systems.',
    chapterNote: 'Chapter 05 · Core Systems',
    summary: 'Custom business software, management systems, APIs, and internal tools.',
    description:
      'We build maintainable software systems designed around your actual business logic—covering internal management portals, client dashboards, REST APIs, database architectures, and automated reporting.',
    accent: 'blue',
    glowHex: '#60A5FA',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(29,78,216,0.3) 0%, rgba(96,165,250,0.1) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Custom Software Development',
    capabilities: [
      'Custom management & ERP-style portals',
      'Role-based dashboards & access control',
      'Clean REST & real-time API architecture',
      'Structured database design & tuning',
    ],
    flowSteps: [
      { step: 'Discovery', detail: 'Process mapping & data model design' },
      { step: 'Core Engine', detail: 'APIs, validation & security controls' },
      { step: 'Interface', detail: 'Fast operator dashboards & reports' },
      { step: 'Verification', detail: 'Automated tests & production hardening' },
    ],
    deliverables: ['Custom Application', 'API Layer', 'Database Schema'],
  },
  {
    id: 'artificial-intelligence',
    index: '06',
    title: 'Artificial Intelligence',
    shortLabel: 'AI Systems',
    watermarkWord: 'INTELLIGENCE',
    tagline: 'Practical AI applications engineered around real business data.',
    chapterNote: 'Chapter 06 · Applied AI',
    summary: 'Custom AI tools, smart assistants, knowledge search, and intelligent apps.',
    description:
      'Embed applied intelligence into your software products—building document assistants, multilingual chat interfaces, smart summarization, classification pipelines, and data-aware decision interfaces.',
    accent: 'violet',
    glowHex: '#C084FC',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(109,40,217,0.34) 0%, rgba(56,189,248,0.1) 44%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'AI Application',
    capabilities: [
      'Domain-specific AI web applications',
      'Document parsing & semantic search',
      'Multilingual chat & voice interfaces',
      'Safe server-side model integration',
    ],
    flowSteps: [
      { step: 'Use Case', detail: 'Identify high-impact AI tasks & metrics' },
      { step: 'Data Layer', detail: 'Structured context & prompt architecture' },
      { step: 'Model API', detail: 'Server-side proxy with strict validation' },
      { step: 'Evaluation', detail: 'Quality checks & human fallback flows' },
    ],
    deliverables: ['AI Application UI', 'Server Model Proxy', 'Prompt Architecture'],
  },
  {
    id: 'ai-agents-automation',
    index: '07',
    title: 'AI Agents',
    shortLabel: 'AI Agents',
    watermarkWord: 'AGENTS',
    tagline: 'Autonomous multi-step agents that plan, call tools, and execute.',
    chapterNote: 'Chapter 07 · Autonomous Workflows',
    summary: 'Task-executing AI agents, workflow orchestration, and smart pipelines.',
    description:
      'Move beyond simple chat with autonomous workflow agents capable of triaging enquiries, querying connected APIs, drafting structured responses, triggering notifications, and automating repetitive operations.',
    accent: 'violet',
    glowHex: '#A855F7',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(126,34,206,0.32) 0%, rgba(99,102,241,0.15) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'AI Agent Development',
    capabilities: [
      'Multi-step autonomous task agents',
      'Function calling & external tool bridges',
      'Lead qualification & inbox automation',
      'Human-in-the-loop approval checkpoints',
    ],
    flowSteps: [
      { step: 'Goal Graph', detail: 'Define agent permissions & tool boundaries' },
      { step: 'Tooling', detail: 'Connect email, chat, database & web APIs' },
      { step: 'Orchestrate', detail: 'Plan, execute, verify & retry loops' },
      { step: 'Guardrails', detail: 'Audit trail & manual override controls' },
    ],
    deliverables: ['Agent Runtime', 'Tool Connectors', 'Safety Controls'],
  },
  {
    id: 'ecommerce-development',
    index: '08',
    title: 'E-Commerce Development',
    shortLabel: 'E-Commerce',
    watermarkWord: 'COMMERCE',
    tagline: 'High-conversion storefronts with effortless browsing and ordering.',
    chapterNote: 'Chapter 08 · Digital Storefronts',
    summary: 'Online stores, food/product catalogs, shopping carts, and order tracking.',
    description:
      'Build fast digital storefronts tailored for restaurants, retail brands, and B2B catalogs—complete with searchable menus, category filters, cart management, checkout/order flows, and inventory admin screens.',
    accent: 'silver',
    glowHex: '#E2E8F0',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(203,213,225,0.18) 0%, rgba(56,189,248,0.12) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'E-commerce Website',
    capabilities: [
      'Searchable catalog & category carousels',
      'Interactive cart & order confirmation flows',
      'Order tracking & status notifications',
      'Mobile-first checkout ergonomics',
    ],
    flowSteps: [
      { step: 'Catalog UX', detail: 'Browse, filter, search & item cards' },
      { step: 'Cart Engine', detail: 'Live totals, variants & location selection' },
      { step: 'Order Flow', detail: 'Notifications, receipts & status portal' },
      { step: 'Optimize', detail: 'Speed tuning for mobile shoppers' },
    ],
    deliverables: ['Online Storefront', 'Cart & Checkout Flow', 'Order Management'],
  },
  {
    id: 'digital-business-solutions',
    index: '09',
    title: 'Digital Automation',
    shortLabel: 'Automation',
    watermarkWord: 'AUTOMATION',
    tagline: 'Connected digital pipelines unifying web, messaging, and ops.',
    chapterNote: 'Chapter 09 · Workflow Orchestration',
    summary: 'End-to-end digital automation, workflow orchestration, and system integration.',
    description:
      'Bring disconnected tools together into one streamlined digital operation—connecting your website, enquiry pipelines, WhatsApp/Telegram channels, CRM records, and analytics under a single automated workflow.',
    accent: 'blue',
    glowHex: '#38BDF8',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(37,99,235,0.28) 0%, rgba(124,58,237,0.14) 44%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Business Automation',
    capabilities: [
      'Cross-platform workflow orchestration',
      'Website-to-CRM & messaging sync',
      'Automated reporting & lead routing',
      'Digital modernization strategy',
    ],
    flowSteps: [
      { step: 'Audit', detail: 'Map manual bottlenecks & tool gaps' },
      { step: 'Blueprint', detail: 'Unified data flow & automation plan' },
      { step: 'Connect', detail: 'Integrate web, bots, email & sheets' },
      { step: 'Scale', detail: 'Clean modular foundation for growth' },
    ],
    deliverables: ['Integrated Workflow', 'Automation Hub', 'Operations Guide'],
  },
  {
    id: 'electronics-gadgets',
    index: '10',
    title: 'Electronics & Gadgets',
    shortLabel: 'Electronics',
    watermarkWord: 'HARDWARE',
    tagline: 'Hardware concepts, embedded logic, and smart connected devices.',
    chapterNote: 'Chapter 10 · Hardware Systems',
    summary: 'Modern electronics, innovative gadgets, sensor interfaces, and prototypes.',
    description:
      'Bridge physical hardware and intelligent software with embedded microcontroller concepts, sensor data pipelines, custom gadget designs, and companion web dashboards for live monitoring and control.',
    accent: 'silver',
    glowHex: '#CBD5E1',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(148,163,184,0.22) 0%, rgba(14,165,233,0.12) 44%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Electronics & Gadgets',
    capabilities: [
      'Embedded microcontroller prototyping',
      'Sensor telemetry & live web dashboards',
      'Smart gadget & connected device design',
      'Hardware-to-cloud API integration',
    ],
    flowSteps: [
      { step: 'Concept', detail: 'Hardware specs, power & sensor selection' },
      { step: 'Firmware', detail: 'Embedded logic & wireless communication' },
      { step: 'Dashboard', detail: 'Live web telemetry & control UI' },
      { step: 'Testing', detail: 'Signal reliability & real-world checks' },
    ],
    deliverables: ['Prototype Architecture', 'Firmware Logic', 'Companion UI'],
  },
  {
    id: 'landing-page-development',
    index: '11',
    title: 'Landing Page Development',
    shortLabel: 'Landing Pages',
    watermarkWord: 'LAUNCH',
    tagline: 'Laser-focused pages crafted to present ideas and capture leads.',
    chapterNote: 'Chapter 11 · Campaign Experiences',
    summary: 'Product launch pages, portfolios, campaign microsites, and lead funnels.',
    description:
      'Launch high-impact single-page websites designed around sharp visual hierarchy, fast load performance, smooth scroll storytelling, and validated enquiry capture across desktop and mobile.',
    accent: 'violet',
    glowHex: '#A855F7',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(139,92,246,0.28) 0%, rgba(56,189,248,0.12) 42%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Landing Page Development',
    capabilities: [
      'Campaign & product launch microsites',
      'Interactive portfolios & showcase pages',
      'Validated lead enquiry & CTA funnels',
      'Sub-second mobile load performance',
    ],
    flowSteps: [
      { step: 'Messaging', detail: 'Headline hierarchy & conversion path' },
      { step: 'Visuals', detail: 'Hero stage, graphics & motion rhythm' },
      { step: 'Build', detail: 'Responsive sections & form validation' },
      { step: 'Ship', detail: 'Analytics-ready, fast live deployment' },
    ],
    deliverables: ['Responsive Landing Page', 'Enquiry Capture Form', 'SEO Setup'],
  },
  {
    id: 'custom-technology-solutions',
    index: '12',
    title: 'Custom Technology Solutions',
    shortLabel: 'Custom Tech',
    watermarkWord: 'BESPOKE',
    tagline: 'Bespoke engineering when off-the-shelf software is not enough.',
    chapterNote: 'Chapter 12 · Custom R&D',
    summary: 'Hybrid builds combining web, mobile, AI agents, automation, and hardware.',
    description:
      'Have an unconventional technical challenge? We assemble custom combinations of software engineering, automation bots, AI workflows, real-time web interfaces, and hardware integrations tailored precisely to your brief.',
    accent: 'blue',
    glowHex: '#38BDF8',
    ambientRadial:
      'radial-gradient(ellipse 68% 58% at 50% 42%, rgba(56,189,248,0.22) 0%, rgba(124,58,237,0.2) 44%, rgba(3,4,7,0.96) 76%)',
    enquiryOption: 'Other',
    capabilities: [
      'Hybrid web + AI + automation systems',
      'Custom API bridges & legacy connectors',
      'Rapid proof-of-concept prototypes',
      'Modular engineering built to evolve',
    ],
    flowSteps: [
      { step: 'Brief', detail: 'Technical goals, constraints & timeline' },
      { step: 'Design', detail: 'Bespoke system topology & milestones' },
      { step: 'Engineer', detail: 'Iterative build across required stacks' },
      { step: 'Handover', detail: 'Clean source code & deployment docs' },
    ],
    deliverables: ['Custom Solution', 'System Documentation', 'Deployment Ready'],
  },
];
