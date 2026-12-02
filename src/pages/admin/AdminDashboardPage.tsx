import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquareQuote,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAutoWeb } from '../../context/AutoWebContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteProject,
  deleteTestimonial,
  getAllBookings,
  getAllContactMessages,
  getAllServiceRequests,
  getPortfolioProjects,
  getTestimonials,
  updateBookingStatus,
  updateContactMessageStatus,
  updateServiceRequestStatus,
  updateSiteSettings,
  uploadProjectImage,
  upsertProject,
  upsertTestimonial,
} from '../../lib/api';
import type {
  BookingStatus,
  ConsultationBooking,
  ContactMessage,
  PortfolioProject,
  ProjectCategory,
  ServiceRequest,
  ServiceRequestStatus,
  SiteSettings,
  Testimonial,
} from '../../types/autoweb';

type TabKey = 'overview' | 'bookings' | 'services' | 'projects' | 'testimonials' | 'messages' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { admin, authLoading, settings, refreshSettings, logoutAdmin } = useAutoWeb();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<TabKey>('overview');
  const [bookings, setBookings] = useState<ConsultationBooking[]>([]);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  const [projForm, setProjForm] = useState({
    id: '',
    title: '',
    category: 'Website Development' as ProjectCategory,
    description: '',
    techText: '',
    mockup_type: 'website' as 'website' | 'workflow',
    image_url: '',
    live_url: '',
    is_demo: true,
  });

  const [testForm, setTestForm] = useState({
    id: '',
    client_name: '',
    company_role: '',
    quote: '',
    is_placeholder: false,
  });

  const loadAll = async () => {
    const [b, r, m, p, t] = await Promise.all([
      getAllBookings(),
      getAllServiceRequests(),
      getAllContactMessages(),
      getPortfolioProjects(true),
      getTestimonials(true),
    ]);
    setBookings(b);
    setRequests(r);
    setMessages(m);
    setProjects(p);
    setTestimonials(t);
  };

  useEffect(() => {
    if (admin) loadAll();
  }, [admin?.id]);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  if (authLoading) {
    return <div className="py-20 text-center text-sm text-slate-500">Checking session...</div>;
  }
  if (!admin) return <Navigate to="/admin/login" replace />;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadProjectImage(file);
      setProjForm((f) => ({ ...f, image_url: url }));
      showToast('Project image uploaded.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertProject({
      ...(projForm.id ? { id: projForm.id } : {}),
      title: projForm.title,
      category: projForm.category,
      description: projForm.description,
      technologies: projForm.techText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      mockup_type: projForm.mockup_type,
      image_url: projForm.image_url,
      live_url: projForm.live_url,
      is_demo: projForm.is_demo,
      is_published: true,
    });
    setProjForm({
      id: '',
      title: '',
      category: 'Website Development',
      description: '',
      techText: '',
      mockup_type: 'website',
      image_url: '',
      live_url: '',
      is_demo: true,
    });
    await loadAll();
    showToast('Portfolio project saved.');
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertTestimonial({
      ...(testForm.id ? { id: testForm.id } : {}),
      client_name: testForm.client_name,
      company_role: testForm.company_role,
      quote: testForm.quote,
      is_placeholder: testForm.is_placeholder,
      is_published: true,
    });
    setTestForm({ id: '', client_name: '', company_role: '', quote: '', is_placeholder: false });
    await loadAll();
    showToast('Testimonial saved.');
  };

  const NAV: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'overview', label: 'Overview', icon: LayoutDashboard },
    { key: 'bookings', label: `Consultations (${bookings.length})`, icon: Calendar },
    { key: 'services', label: `Service Requests (${requests.length})`, icon: Briefcase },
    { key: 'projects', label: `Portfolio (${projects.length})`, icon: FolderKanban },
    { key: 'testimonials', label: `Testimonials (${testimonials.length})`, icon: MessageSquareQuote },
    { key: 'messages', label: `Messages (${messages.length})`, icon: Mail },
    { key: 'settings', label: 'Website Settings', icon: Settings },
  ];

  return (
    <div className="min-h-[82vh] bg-[#F8FAFC] py-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside className="w-full shrink-0 lg:w-64">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="border-b border-slate-100 pb-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                AutoWeb Admin
              </p>
              <p className="truncate text-sm font-bold text-[#0B1120]">{admin.full_name}</p>
              <p className="truncate text-xs text-slate-500">{admin.email}</p>
            </div>

            <nav className="mt-3 space-y-1">
              {NAV.map((n) => {
                const Icon = n.icon;
                return (
                  <button
                    key={n.key}
                    type="button"
                    onClick={() => setTab(n.key)}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                      tab === n.key
                        ? 'bg-[#0B1120] text-[#38BDF8]'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{n.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={async () => {
                  await logoutAdmin();
                  navigate('/admin/login');
                }}
                className="mt-2 flex w-full items-center gap-2.5 rounded-lg border-t border-slate-100 px-3 pt-3 pb-2 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Panel */}
        <div className="min-w-0 flex-1 space-y-6">
          {tab === 'overview' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: 'Total Consultations', value: bookings.length },
                { label: 'Service Requests', value: requests.length },
                { label: 'Contact Messages', value: messages.length },
                { label: 'Portfolio Projects', value: projects.length },
                { label: 'Testimonials', value: testimonials.length },
                {
                  label: 'Pending Consultations',
                  value: bookings.filter((b) => b.status === 'pending').length,
                },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase text-[#0284C7]">{stat.label}</p>
                  <p className="mt-2 text-3xl font-bold text-[#0B1120]">{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'bookings' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h1 className="text-2xl font-bold text-[#0B1120]">Consultation Bookings</h1>
              {bookings.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No consultation bookings yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div key={b.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1120]">
                          {b.booking_reference} — {b.full_name} ({b.business_name})
                        </span>
                        <select
                          value={b.status}
                          onChange={async (e) => {
                            await updateBookingStatus(b.id, e.target.value as BookingStatus);
                            await loadAll();
                            showToast('Booking status updated.');
                          }}
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      <p className="text-[#0284C7] font-semibold">
                        {b.consultation_type} • {b.preferred_date} at {b.preferred_time}
                      </p>
                      <p className="text-slate-600">{b.email} • {b.phone}</p>
                      <p className="text-slate-700">{b.notes}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'services' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h1 className="text-2xl font-bold text-[#0B1120]">Service Requests</h1>
              {requests.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No service requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {requests.map((r) => (
                    <div key={r.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold text-[#0B1120]">
                          {r.request_reference} — {r.full_name} ({r.business_name})
                        </span>
                        <select
                          value={r.status}
                          onChange={async (e) => {
                            await updateServiceRequestStatus(
                              r.id,
                              e.target.value as ServiceRequestStatus
                            );
                            await loadAll();
                            showToast('Service request updated.');
                          }}
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="quoted">Quoted</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>
                      <p className="font-semibold text-[#0284C7]">
                        {r.service_required} {r.project_budget ? `• Budget: ${r.project_budget}` : ''}
                      </p>
                      <p className="text-slate-600">{r.email} • {r.phone}</p>
                      <p className="text-slate-700">{r.project_description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'projects' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h1 className="text-2xl font-bold text-[#0B1120]">Portfolio Management</h1>
              <form onSubmit={handleSaveProject} className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Project Title"
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                />
                <select
                  value={projForm.category}
                  onChange={(e) =>
                    setProjForm({ ...projForm, category: e.target.value as ProjectCategory })
                  }
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Website Development">Website Development</option>
                  <option value="Business Automation">Business Automation</option>
                  <option value="Workflow Integration">Workflow Integration</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                </select>
                <input
                  type="text"
                  placeholder="Technologies (comma-separated: React, Make.com, Supabase)"
                  value={projForm.techText}
                  onChange={(e) => setProjForm({ ...projForm, techText: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                />
                <input
                  type="url"
                  placeholder="Live URL (optional)"
                  value={projForm.live_url}
                  onChange={(e) => setProjForm({ ...projForm, live_url: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Project Description"
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
                />
                <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-300 bg-white px-3 py-2 font-semibold">
                  <Upload className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>{projForm.image_url ? 'Image Ready (Replace)' : 'Upload Project Image'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded bg-[#0B1120] px-4 py-2 font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>{projForm.id ? 'Update Project' : 'Add Project'}</span>
                </button>
              </form>

              <div className="divide-y divide-slate-100 text-xs">
                {projects.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <p className="font-bold text-[#0B1120]">{p.title}</p>
                      <p className="text-[#0284C7]">{p.category}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setProjForm({
                            id: p.id,
                            title: p.title,
                            category: p.category,
                            description: p.description,
                            techText: p.technologies.join(', '),
                            mockup_type: p.mockup_type,
                            image_url: p.image_url,
                            live_url: p.live_url,
                            is_demo: p.is_demo,
                          })
                        }
                        className="rounded border border-slate-300 px-2.5 py-1 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteProject(p.id);
                          await loadAll();
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'testimonials' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
              <h1 className="text-2xl font-bold text-[#0B1120]">Testimonials Management</h1>
              <form onSubmit={handleSaveTestimonial} className="grid grid-cols-1 gap-3 rounded-xl bg-[#F8FAFC] p-4 text-xs sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Client Name"
                  value={testForm.client_name}
                  onChange={(e) => setTestForm({ ...testForm, client_name: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                />
                <input
                  type="text"
                  required
                  placeholder="Company & Role"
                  value={testForm.company_role}
                  onChange={(e) => setTestForm({ ...testForm, company_role: e.target.value })}
                  className="rounded border border-slate-300 bg-white px-3 py-2"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Client Testimonial Quote"
                  value={testForm.quote}
                  onChange={(e) => setTestForm({ ...testForm, quote: e.target.value })}
                  className="sm:col-span-2 rounded border border-slate-300 bg-white px-3 py-2"
                />
                <label className="flex items-center gap-2 font-medium">
                  <input
                    type="checkbox"
                    checked={testForm.is_placeholder}
                    onChange={(e) =>
                      setTestForm({ ...testForm, is_placeholder: e.target.checked })
                    }
                  />
                  Label as Placeholder
                </label>
                <button type="submit" className="rounded bg-[#0B1120] py-2 font-bold text-white">
                  {testForm.id ? 'Update Testimonial' : 'Add Testimonial'}
                </button>
              </form>

              <div className="divide-y divide-slate-100 text-xs">
                {testimonials.map((t) => (
                  <div key={t.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <p className="font-bold text-[#0B1120]">
                        {t.client_name} — <span className="text-[#0284C7]">{t.company_role}</span>
                      </p>
                      <p className="mt-1 text-slate-600">{t.quote}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setTestForm({
                            id: t.id,
                            client_name: t.client_name,
                            company_role: t.company_role,
                            quote: t.quote,
                            is_placeholder: t.is_placeholder,
                          })
                        }
                        className="rounded border border-slate-300 px-2.5 py-1 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteTestimonial(t.id);
                          await loadAll();
                        }}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'messages' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h1 className="text-2xl font-bold text-[#0B1120]">Contact Messages</h1>
              {messages.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No messages received yet.</p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0B1120]">
                          {m.subject} — {m.full_name} ({m.email})
                        </span>
                        <select
                          value={m.status}
                          onChange={async (e) => {
                            await updateContactMessageStatus(
                              m.id,
                              e.target.value as 'new' | 'read' | 'replied'
                            );
                            await loadAll();
                          }}
                          className="rounded border border-slate-300 bg-white px-2 py-1"
                        >
                          <option value="new">New</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                      </div>
                      <p className="text-slate-700">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await updateSiteSettings(settingsForm);
                await refreshSettings();
                showToast('Website settings updated.');
              }}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 text-xs"
            >
              <h1 className="text-2xl font-bold text-[#0B1120]">Website Settings</h1>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold">Contact Email</label>
                  <input
                    type="text"
                    value={settingsForm.contact_email}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contact_email: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Contact Phone</label>
                  <input
                    type="text"
                    value={settingsForm.contact_phone}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contact_phone: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">WhatsApp Number (digits)</label>
                  <input
                    type="text"
                    value={settingsForm.whatsapp_number}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Location Label</label>
                  <input
                    type="text"
                    value={settingsForm.location_label}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, location_label: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">LinkedIn URL</label>
                  <input
                    type="url"
                    value={settingsForm.linkedin_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, linkedin_url: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold">Instagram URL</label>
                  <input
                    type="url"
                    value={settingsForm.instagram_url}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B1120] px-5 py-2.5 font-bold text-white"
              >
                <Save className="h-4 w-4 text-[#38BDF8]" />
                Save Website Settings
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
