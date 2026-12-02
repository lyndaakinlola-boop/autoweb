import type { PortfolioProject, SiteSettings, Testimonial } from '../types/autoweb';

export const SEED_SETTINGS: SiteSettings = {
  id: 1,
  brand_name: 'AutoWeb',
  positioning: 'Website Development | Business Automation | Digital Solutions',
  contact_email: '[contact@autoweb-placeholder.com]',
  contact_phone: '[+000 000 000 0000 — Editable in Admin]',
  whatsapp_number: '',
  linkedin_url: '',
  instagram_url: '',
  location_label: '[Remote & Worldwide Consulting — Editable in Admin]',
  footer_statement: 'AutoWeb — Building Digital Experiences and Automating Business Growth.',
};

export const SEED_PROJECTS: PortfolioProject[] = [
  {
    id: 'proj-skincare',
    title: 'Lumina Botanics — Luxury Skincare Storefront (Demo)',
    category: 'Website Development',
    description:
      'Demonstration e-commerce storefront designed with editorial product storytelling, variant selection, cart drawer, and automated order confirmation workflows.',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Checkout Flow'],
    mockup_type: 'website',
    mockup_variant: 'skincare',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 1,
  },
  {
    id: 'proj-realestate',
    title: 'Crestline Estates — Luxury Real Estate Platform (Demo)',
    category: 'Website Development',
    description:
      'Demonstration property showcase featuring interactive neighbourhood filtering, architectural listing cards, and private viewing scheduling.',
    technologies: ['React', 'UI/UX Design', 'Responsive Web Design', 'PostgreSQL'],
    mockup_type: 'website',
    mockup_variant: 'realestate',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 2,
  },
  {
    id: 'proj-portal',
    title: 'Academic Student Registration & Portal System (Demo)',
    category: 'UI/UX Design',
    description:
      'Comprehensive academic management portal with role-based student & admin dashboards, course registration limits, published results, and verified fee receipts.',
    technologies: ['React', 'TypeScript', 'PostgreSQL RLS', 'Authentication'],
    mockup_type: 'website',
    mockup_variant: 'portal',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 3,
  },
  {
    id: 'proj-make',
    title: 'Multi-Channel Lead Routing Workflow (Demo)',
    category: 'Business Automation',
    description:
      'Automated Make.com scenario capturing website enquiries via webhook, enriching lead data, logging records to Airtable, and triggering instant owner alerts.',
    technologies: ['Make.com', 'Webhooks', 'Airtable', 'HTTP APIs'],
    mockup_type: 'workflow',
    mockup_variant: 'make-routing',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 4,
  },
  {
    id: 'proj-followup',
    title: 'Customer Enquiry & Follow-Up System (Demo)',
    category: 'Workflow Integration',
    description:
      'Structured customer journey pipeline connecting form submissions to CRM status updates, scheduled follow-up reminders, and client onboarding checklists.',
    technologies: ['n8n', 'Zapier', 'Webhooks', 'Customer Journey Design'],
    mockup_type: 'workflow',
    mockup_variant: 'enquiry-followup',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 5,
  },
  {
    id: 'proj-sheets',
    title: 'Operations Sync: Google Sheets & Airtable (Demo)',
    category: 'Business Automation',
    description:
      'Bi-directional business data workflow eliminating manual spreadsheet re-entry by syncing intake forms, milestone updates, and reporting views.',
    technologies: ['Google Sheets', 'Airtable', 'Google Forms', 'Workflow Automation'],
    mockup_type: 'workflow',
    mockup_variant: 'sheets-airtable',
    image_url: '',
    live_url: '',
    is_demo: true,
    is_published: true,
    display_order: 6,
  },
];

export const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    client_name: '[Client Name Placeholder]',
    company_role: '[Founder / Role — Editable in Admin]',
    quote:
      '[Placeholder Client Feedback: Real client testimonials will appear here once added through the AutoWeb Admin Dashboard.]',
    is_placeholder: true,
    is_published: true,
  },
  {
    id: 'test-2',
    client_name: '[Business Partner Placeholder]',
    company_role: '[Operations Lead — Editable in Admin]',
    quote:
      '[Placeholder Client Feedback: Verified client stories regarding web development and workflow automation can be published in Admin > Testimonials.]',
    is_placeholder: true,
    is_published: true,
  },
];
