export type ProjectCategory =
  | 'Website Development'
  | 'Business Automation'
  | 'Workflow Integration'
  | 'UI/UX Design';

export type ConsultationType =
  | 'Website Development Consultation'
  | 'Business Automation Consultation'
  | 'Customer Journey Consultation'
  | 'General Business Technology Consultation';

export type ServiceName =
  | 'Website Design and Development'
  | 'Business Automation'
  | 'Workflow Integration'
  | 'UI/UX Design'
  | 'Backend Development'
  | 'Customer Journey Automation';

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type ServiceRequestStatus =
  | 'new'
  | 'in_review'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'archived';

export interface SiteSettings {
  id: number;
  brand_name: string;
  positioning: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  linkedin_url: string;
  instagram_url: string;
  location_label: string;
  footer_statement: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  technologies: string[];
  mockup_type: 'website' | 'workflow';
  mockup_variant: string;
  image_url: string;
  live_url: string;
  is_demo: boolean;
  is_published: boolean;
  display_order: number;
}

export interface ConsultationBooking {
  id: string;
  booking_reference: string;
  full_name: string;
  email: string;
  phone: string;
  business_name: string;
  consultation_type: ConsultationType;
  preferred_date: string;
  preferred_time: string;
  notes: string;
  status: BookingStatus;
  owner_notified: boolean;
  created_at: string;
}

export interface ServiceRequest {
  id: string;
  request_reference: string;
  full_name: string;
  email: string;
  phone: string;
  business_name: string;
  service_required: ServiceName;
  project_budget: string;
  project_description: string;
  preferred_start_date: string | null;
  status: ServiceRequestStatus;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  created_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  company_role: string;
  quote: string;
  is_placeholder: boolean;
  is_published: boolean;
}

export interface AdminSession {
  id: string;
  email: string;
  full_name: string;
  mode: 'supabase' | 'local-preview';
}
