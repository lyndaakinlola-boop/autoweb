import { SEED_PROJECTS, SEED_SETTINGS, SEED_TESTIMONIALS } from '../data/autowebSeed';
import type {
  AdminSession,
  BookingStatus,
  ConsultationBooking,
  ConsultationType,
  ContactMessage,
  PortfolioProject,
  ServiceName,
  ServiceRequest,
  ServiceRequestStatus,
  SiteSettings,
  Testimonial,
} from '../types/autoweb';
import { isSupabaseConfigured, supabase } from './supabase';

const KEYS = {
  settings: 'autoweb_settings_v1',
  projects: 'autoweb_projects_v1',
  bookings: 'autoweb_bookings_v1',
  requests: 'autoweb_requests_v1',
  messages: 'autoweb_messages_v1',
  testimonials: 'autoweb_testimonials_v1',
  adminSession: 'autoweb_admin_session_v1',
} as const;

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, val: T): void {
  localStorage.setItem(key, JSON.stringify(val));
}

function genId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function todayIsoDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  return phone.replace(/[^\d+]/g, '').length >= 7;
}

function extractError(err: unknown, fallback: string): string {
  if (err && typeof err === 'object' && 'message' in err) {
    const msg = String((err as { message: string }).message);
    for (const tag of ['SLOT_CONFLICT:', 'VALIDATION_ERROR:']) {
      if (msg.includes(tag)) return msg.split(tag)[1].trim();
    }
    return msg;
  }
  return fallback;
}

export { isSupabaseConfigured };

// ============================================================================
// PUBLIC READS
// ============================================================================

export async function getSiteSettings(): Promise<SiteSettings> {
  if (supabase) {
    const { data } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (data) return data as SiteSettings;
  }
  return readLocal(KEYS.settings, SEED_SETTINGS);
}

export async function getPortfolioProjects(includeUnpublished = false): Promise<PortfolioProject[]> {
  if (supabase) {
    let q = supabase.from('portfolio_projects').select('*').order('display_order', { ascending: true });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    if (data) return data as PortfolioProject[];
  }
  const all = readLocal(KEYS.projects, SEED_PROJECTS).sort((a, b) => a.display_order - b.display_order);
  return includeUnpublished ? all : all.filter((p) => p.is_published);
}

export async function getTestimonials(includeUnpublished = false): Promise<Testimonial[]> {
  if (supabase) {
    let q = supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    if (!includeUnpublished) q = q.eq('is_published', true);
    const { data } = await q;
    if (data) return data as Testimonial[];
  }
  const all = readLocal(KEYS.testimonials, SEED_TESTIMONIALS);
  return includeUnpublished ? all : all.filter((t) => t.is_published);
}

export async function getBookedConsultationSlots(date: string): Promise<string[]> {
  if (!date) return [];
  if (supabase) {
    const { data, error } = await supabase.rpc('get_booked_consultation_slots', { p_date: date });
    if (!error && Array.isArray(data)) {
      return data.map((row: { preferred_time: string }) => String(row.preferred_time).slice(0, 5));
    }
  }
  const bookings = readLocal<ConsultationBooking[]>(KEYS.bookings, []);
  return bookings
    .filter((b) => b.preferred_date === date && ['pending', 'confirmed'].includes(b.status))
    .map((b) => b.preferred_time.slice(0, 5));
}

// ============================================================================
// CLIENT SUBMISSIONS (CONSULTATION, SERVICE REQUEST, CONTACT)
// ============================================================================

export async function createConsultationBooking(input: {
  full_name: string;
  email: string;
  phone: string;
  business_name: string;
  consultation_type: ConsultationType;
  preferred_date: string;
  preferred_time: string;
  notes: string;
}): Promise<ConsultationBooking> {
  if (!input.full_name.trim()) throw new Error('Full Name is required.');
  if (!isValidEmail(input.email)) throw new Error('Please enter a valid email address.');
  if (!isValidPhone(input.phone)) throw new Error('Please enter a valid phone number.');
  if (!input.preferred_date) throw new Error('Please select a preferred date.');
  if (input.preferred_date < todayIsoDate()) throw new Error('Preferred date cannot be in the past.');
  if (!input.preferred_time) throw new Error('Please select a preferred time.');
  if (!input.notes.trim()) throw new Error('Please describe what you need help with.');

  if (supabase) {
    const { data, error } = await supabase.rpc('create_consultation_booking', {
      p_full_name: input.full_name.trim(),
      p_email: input.email.trim(),
      p_phone: input.phone.trim(),
      p_business_name: input.business_name.trim(),
      p_consultation_type: input.consultation_type,
      p_preferred_date: input.preferred_date,
      p_preferred_time: input.preferred_time,
      p_notes: input.notes.trim(),
    });
    if (error) throw new Error(extractError(error, 'Could not save consultation booking.'));

    const booking = data as ConsultationBooking;
    // Trigger owner notification Edge Function if configured (non-blocking)
    try {
      await supabase.functions.invoke('notify-booking', { body: booking });
    } catch {
      // Notification service optional until secrets are configured
    }
    return booking;
  }

  const bookings = readLocal<ConsultationBooking[]>(KEYS.bookings, []);
  const conflict = bookings.find(
    (b) =>
      b.preferred_date === input.preferred_date &&
      b.preferred_time.slice(0, 5) === input.preferred_time.slice(0, 5) &&
      ['pending', 'confirmed'].includes(b.status)
  );
  if (conflict) {
    throw new Error(
      `That date and time slot is already reserved (${conflict.booking_reference}). Please select another time.`
    );
  }

  const created: ConsultationBooking = {
    id: genId('con'),
    booking_reference: `AW-CON-${todayIsoDate().replace(/-/g, '')}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`,
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    business_name: input.business_name.trim() || 'Independent / Not Specified',
    consultation_type: input.consultation_type,
    preferred_date: input.preferred_date,
    preferred_time: input.preferred_time,
    notes: input.notes.trim(),
    status: 'pending',
    owner_notified: false,
    created_at: new Date().toISOString(),
  };
  bookings.unshift(created);
  writeLocal(KEYS.bookings, bookings);
  return created;
}

export async function createServiceRequest(input: {
  full_name: string;
  email: string;
  phone: string;
  business_name: string;
  service_required: ServiceName;
  project_budget: string;
  project_description: string;
  preferred_start_date: string;
}): Promise<ServiceRequest> {
  if (!input.full_name.trim()) throw new Error('Full Name is required.');
  if (!isValidEmail(input.email)) throw new Error('Please enter a valid email address.');
  if (!isValidPhone(input.phone)) throw new Error('Please enter a valid phone number.');
  if (!input.project_description.trim()) throw new Error('Please describe your project requirements.');

  if (supabase) {
    const { data, error } = await supabase.rpc('create_service_request', {
      p_full_name: input.full_name.trim(),
      p_email: input.email.trim(),
      p_phone: input.phone.trim(),
      p_business_name: input.business_name.trim(),
      p_service_required: input.service_required,
      p_project_budget: input.project_budget.trim(),
      p_project_description: input.project_description.trim(),
      p_preferred_start_date: input.preferred_start_date || null,
    });
    if (error) throw new Error(extractError(error, 'Could not submit service request.'));
    return data as ServiceRequest;
  }

  const list = readLocal<ServiceRequest[]>(KEYS.requests, []);
  const created: ServiceRequest = {
    id: genId('srv'),
    request_reference: `AW-SRV-${todayIsoDate().replace(/-/g, '')}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`,
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    business_name: input.business_name.trim() || 'Independent / Not Specified',
    service_required: input.service_required,
    project_budget: input.project_budget.trim(),
    project_description: input.project_description.trim(),
    preferred_start_date: input.preferred_start_date || null,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  list.unshift(created);
  writeLocal(KEYS.requests, list);
  return created;
}

export async function submitContactMessage(input: {
  full_name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactMessage> {
  if (!input.full_name.trim()) throw new Error('Full Name is required.');
  if (!isValidEmail(input.email)) throw new Error('Please enter a valid email address.');
  if (!input.subject.trim()) throw new Error('Subject is required.');
  if (!input.message.trim()) throw new Error('Please enter a message.');

  if (supabase) {
    const { data, error } = await supabase
      .from('contact_messages')
      .insert({
        full_name: input.full_name.trim(),
        email: input.email.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
      })
      .select()
      .single();
    if (error) throw new Error(extractError(error, 'Unable to send message.'));
    return data as ContactMessage;
  }

  const list = readLocal<ContactMessage[]>(KEYS.messages, []);
  const created: ContactMessage = {
    id: genId('msg'),
    full_name: input.full_name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    status: 'new',
    created_at: new Date().toISOString(),
  };
  list.unshift(created);
  writeLocal(KEYS.messages, list);
  return created;
}

// ============================================================================
// ADMIN AUTHENTICATION & MANAGEMENT
// ============================================================================

export async function getCurrentAdmin(): Promise<AdminSession | null> {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role')
      .eq('id', user.id)
      .maybeSingle();
    if (!profile || profile.role !== 'admin') return null;
    return {
      id: user.id,
      email: profile.email || user.email || '',
      full_name: profile.full_name || 'AutoWeb Admin',
      mode: 'supabase',
    };
  }

  const raw = sessionStorage.getItem(KEYS.adminSession);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  if (!isValidEmail(email)) throw new Error('Enter a valid administrator email.');
  if (!password) throw new Error('Enter your password.');
  const cleanEmail = email.trim().toLowerCase();

  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) throw new Error(error?.message || 'Invalid login credentials.');
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, email, role')
      .eq('id', data.user.id)
      .single();
    if (!profile || profile.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('Access denied: Administrator privileges required.');
    }
    return {
      id: data.user.id,
      email: profile.email || cleanEmail,
      full_name: profile.full_name || 'AutoWeb Admin',
      mode: 'supabase',
    };
  }

  if (cleanEmail === 'admin@autoweb.studio' && password === 'AutoWebAdmin2026!') {
    const admin: AdminSession = {
      id: 'local-autoweb-admin',
      email: cleanEmail,
      full_name: 'AutoWeb Administrator (Preview)',
      mode: 'local-preview',
    };
    sessionStorage.setItem(KEYS.adminSession, JSON.stringify(admin));
    return admin;
  }
  throw new Error('Invalid administrator credentials.');
}

export async function signOutAdmin(): Promise<void> {
  if (supabase) await supabase.auth.signOut();
  sessionStorage.removeItem(KEYS.adminSession);
}

export async function uploadProjectImage(file: File): Promise<string> {
  if (file.size > 4 * 1024 * 1024) throw new Error('Image must be 4MB or smaller.');
  if (supabase) {
    const ext = file.name.split('.').pop() || 'jpg';
    const path = `projects/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage.from('autoweb-media').upload(path, file, { upsert: true });
    if (error) throw new Error(extractError(error, 'Failed to upload project image.'));
    const { data } = supabase.storage.from('autoweb-media').getPublicUrl(path);
    return data.publicUrl;
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function getAllBookings(): Promise<ConsultationBooking[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('consultation_bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(extractError(error, 'Failed to load bookings.'));
    return (data ?? []) as ConsultationBooking[];
  }
  return readLocal(KEYS.bookings, []);
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<void> {
  if (supabase) {
    const { error } = await supabase
      .from('consultation_bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw new Error(extractError(error, 'Failed to update booking.'));
    return;
  }
  const list = readLocal<ConsultationBooking[]>(KEYS.bookings, []);
  const idx = list.findIndex((b) => b.id === id);
  if (idx >= 0) {
    list[idx].status = status;
    writeLocal(KEYS.bookings, list);
  }
}

export async function getAllServiceRequests(): Promise<ServiceRequest[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('service_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(extractError(error, 'Failed to load service requests.'));
    return (data ?? []) as ServiceRequest[];
  }
  return readLocal(KEYS.requests, []);
}

export async function updateServiceRequestStatus(id: string, status: ServiceRequestStatus): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('service_requests').update({ status }).eq('id', id);
    if (error) throw new Error(extractError(error, 'Failed to update service request.'));
    return;
  }
  const list = readLocal<ServiceRequest[]>(KEYS.requests, []);
  const idx = list.findIndex((r) => r.id === id);
  if (idx >= 0) {
    list[idx].status = status;
    writeLocal(KEYS.requests, list);
  }
}

export async function getAllContactMessages(): Promise<ContactMessage[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(extractError(error, 'Failed to load messages.'));
    return (data ?? []) as ContactMessage[];
  }
  return readLocal(KEYS.messages, []);
}

export async function updateContactMessageStatus(
  id: string,
  status: 'new' | 'read' | 'replied'
): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
    if (error) throw new Error(extractError(error, 'Failed to update message.'));
    return;
  }
  const list = readLocal<ContactMessage[]>(KEYS.messages, []);
  const idx = list.findIndex((m) => m.id === id);
  if (idx >= 0) {
    list[idx].status = status;
    writeLocal(KEYS.messages, list);
  }
}

export async function upsertProject(
  project: Partial<PortfolioProject> & { title: string; category: PortfolioProject['category']; description: string }
): Promise<PortfolioProject> {
  if (supabase) {
    const payload = {
      ...(project.id ? { id: project.id } : {}),
      title: project.title.trim(),
      category: project.category,
      description: project.description.trim(),
      technologies: project.technologies ?? [],
      mockup_type: project.mockup_type || 'website',
      mockup_variant: project.mockup_variant || 'skincare',
      image_url: project.image_url || '',
      live_url: project.live_url || '',
      is_demo: project.is_demo ?? true,
      is_published: project.is_published ?? true,
      display_order: project.display_order ?? 10,
    };
    const { data, error } = await supabase.from('portfolio_projects').upsert(payload).select().single();
    if (error) throw new Error(extractError(error, 'Failed to save project.'));
    return data as PortfolioProject;
  }

  const list = readLocal<PortfolioProject[]>(KEYS.projects, SEED_PROJECTS);
  if (project.id) {
    const idx = list.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...project };
      writeLocal(KEYS.projects, list);
      return list[idx];
    }
  }
  const created: PortfolioProject = {
    id: genId('proj'),
    title: project.title.trim(),
    category: project.category,
    description: project.description.trim(),
    technologies: project.technologies ?? [],
    mockup_type: project.mockup_type || 'website',
    mockup_variant: project.mockup_variant || 'skincare',
    image_url: project.image_url || '',
    live_url: project.live_url || '',
    is_demo: project.is_demo ?? true,
    is_published: project.is_published ?? true,
    display_order: project.display_order ?? list.length + 1,
  };
  list.push(created);
  writeLocal(KEYS.projects, list);
  return created;
}

export async function deleteProject(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
    if (error) throw new Error(extractError(error, 'Failed to delete project.'));
    return;
  }
  writeLocal(
    KEYS.projects,
    readLocal<PortfolioProject[]>(KEYS.projects, SEED_PROJECTS).filter((p) => p.id !== id)
  );
}

export async function upsertTestimonial(
  item: Partial<Testimonial> & { client_name: string; company_role: string; quote: string }
): Promise<Testimonial> {
  if (supabase) {
    const payload = {
      ...(item.id ? { id: item.id } : {}),
      client_name: item.client_name.trim(),
      company_role: item.company_role.trim(),
      quote: item.quote.trim(),
      is_placeholder: item.is_placeholder ?? false,
      is_published: item.is_published ?? true,
    };
    const { data, error } = await supabase.from('testimonials').upsert(payload).select().single();
    if (error) throw new Error(extractError(error, 'Failed to save testimonial.'));
    return data as Testimonial;
  }

  const list = readLocal<Testimonial[]>(KEYS.testimonials, SEED_TESTIMONIALS);
  if (item.id) {
    const idx = list.findIndex((t) => t.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item };
      writeLocal(KEYS.testimonials, list);
      return list[idx];
    }
  }
  const created: Testimonial = {
    id: genId('test'),
    client_name: item.client_name.trim(),
    company_role: item.company_role.trim(),
    quote: item.quote.trim(),
    is_placeholder: item.is_placeholder ?? false,
    is_published: item.is_published ?? true,
  };
  list.unshift(created);
  writeLocal(KEYS.testimonials, list);
  return created;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) throw new Error(extractError(error, 'Failed to delete testimonial.'));
    return;
  }
  writeLocal(
    KEYS.testimonials,
    readLocal<Testimonial[]>(KEYS.testimonials, SEED_TESTIMONIALS).filter((t) => t.id !== id)
  );
}

export async function updateSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  if (supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ ...settings, id: 1, updated_at: new Date().toISOString() })
      .select()
      .single();
    if (error) throw new Error(extractError(error, 'Failed to update settings.'));
    return data as SiteSettings;
  }
  writeLocal(KEYS.settings, settings);
  return settings;
}
