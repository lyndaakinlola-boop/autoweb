-- ============================================================================
-- AUTOWEB — Initial Demonstration Projects, Placeholders & Settings Seed
-- ============================================================================

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

insert into public.portfolio_projects (title, category, description, technologies, mockup_type, mockup_variant, is_demo, is_published, display_order)
values
  (
    'Lumina Botanics — Luxury Skincare Storefront (Demo)',
    'Website Development',
    'Demonstration e-commerce storefront designed with editorial product storytelling, variant selection, cart drawer, and automated order confirmation workflows.',
    array['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Stripe-Ready'],
    'website',
    'skincare',
    true,
    true,
    1
  ),
  (
    'Crestline Estates — Luxury Real Estate Platform (Demo)',
    'Website Development',
    'Demonstration property showcase featuring interactive neighbourhood filtering, high-resolution listing cards, and private viewing scheduling.',
    array['React', 'UI/UX Design', 'Responsive Web Design', 'PostgreSQL'],
    'website',
    'realestate',
    true,
    true,
    2
  ),
  (
    'FREE JMI – CJMRC Student Portal (Demo)',
    'UI/UX Design',
    'Comprehensive academic management portal with role-based student & admin dashboards, course registration limits, results publication, and fee receipts.',
    array['React', 'TypeScript', 'PostgreSQL RLS', 'Authentication'],
    'website',
    'portal',
    true,
    true,
    3
  ),
  (
    'Multi-Channel Lead Routing Workflow (Demo)',
    'Business Automation',
    'Automated Make.com scenario capturing website enquiries via webhook, enriching lead data, logging records to Airtable, and triggering instant owner alerts.',
    array['Make.com', 'Webhooks', 'Airtable', 'HTTP APIs'],
    'workflow',
    'make-routing',
    true,
    true,
    4
  ),
  (
    'Customer Enquiry & Follow-Up System (Demo)',
    'Workflow Integration',
    'Structured customer journey pipeline connecting form submissions to CRM status updates, scheduled follow-up reminders, and onboarding checklists.',
    array['n8n', 'Zapier', 'Webhooks', 'Customer Journey Design'],
    'workflow',
    'enquiry-followup',
    true,
    true,
    5
  ),
  (
    'Operations Sync: Google Sheets & Airtable (Demo)',
    'Business Automation',
    'Bi-directional business data workflow eliminating manual spreadsheet re-entry by syncing client intake forms, project milestones, and reporting views.',
    array['Google Sheets', 'Airtable', 'Google Forms', 'Workflow Automation'],
    'workflow',
    'sheets-airtable',
    true,
    true,
    6
  );

insert into public.testimonials (client_name, company_role, quote, is_placeholder, is_published)
values
  (
    '[Client Name Placeholder]',
    '[Founder / Role — Editable in Admin]',
    '[Placeholder Client Feedback: Real client testimonials will be published here from the AutoWeb Admin Dashboard once client engagements are completed and approved for display.]',
    true,
    true
  ),
  (
    '[Business Partner Placeholder]',
    '[Operations Lead — Editable in Admin]',
    '[Placeholder Client Feedback: Add verified client quotes regarding website design, workflow automation, or customer journey consulting via Admin > Testimonials.]',
    true,
    true
  );
