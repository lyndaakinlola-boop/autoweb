import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  Rocket,
  Send,
} from 'lucide-react';
import { useAutoWeb } from '../context/AutoWebContext';
import { useToast } from '../context/ToastContext';
import {
  createConsultationBooking,
  createServiceRequest,
  getBookedConsultationSlots,
  submitContactMessage,
  todayIsoDate,
} from '../lib/api';
import type {
  ConsultationBooking,
  ConsultationType,
  ServiceName,
  ServiceRequest,
} from '../types/autoweb';

const LinkedinIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19M18.5 18.5V13.2A3.26 3.26 0 0 0 15.24 9.94C14.39 9.94 13.4 10.46 12.92 11.24V10.13H10.13V18.5H12.92V13.57C12.92 12.8 13.54 12.17 14.31 12.17A1.4 1.4 0 0 1 15.71 13.57V18.5H18.5M6.88 8.56A1.68 1.68 0 0 0 8.56 6.88C8.56 5.95 7.81 5.19 6.88 5.19A1.69 1.69 0 0 0 5.19 6.88C5.19 7.81 5.95 8.56 6.88 8.56M8.27 18.5V10.13H5.5V18.5H8.27Z" />
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const CONSULTATION_TYPES: ConsultationType[] = [
  'Website Development Consultation',
  'Business Automation Consultation',
  'Customer Journey Consultation',
  'General Business Technology Consultation',
];

const SERVICE_OPTIONS: ServiceName[] = [
  'Website Design and Development',
  'Business Automation',
  'Workflow Integration',
  'UI/UX Design',
  'Backend Development',
  'Customer Journey Automation',
];

const TIME_SLOTS = ['09:00', '11:00', '14:00', '16:00'];

export const BookingAndFormsSection: React.FC<{ preselectedService: ServiceName }> = ({
  preselectedService,
}) => {
  const { settings } = useAutoWeb();
  const { showToast } = useToast();

  // Consultation Form State
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [conForm, setConForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    business_name: '',
    consultation_type: CONSULTATION_TYPES[0],
    preferred_date: todayIsoDate(),
    preferred_time: '11:00',
    notes: '',
  });
  const [conBusy, setConBusy] = useState(false);
  const [conError, setConError] = useState<string | null>(null);
  const [conSaved, setConSaved] = useState<ConsultationBooking | null>(null);

  // Service Request State
  const [srvForm, setSrvForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    business_name: '',
    service_required: preselectedService,
    project_budget: '',
    project_description: '',
    preferred_start_date: '',
  });
  const [srvBusy, setSrvBusy] = useState(false);
  const [srvSaved, setSrvSaved] = useState<ServiceRequest | null>(null);

  // Contact Message State
  const [msgForm, setMsgForm] = useState({
    full_name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [msgBusy, setMsgBusy] = useState(false);
  const [msgSent, setMsgSent] = useState(false);

  useEffect(() => {
    setSrvForm((f) => ({ ...f, service_required: preselectedService }));
  }, [preselectedService]);

  useEffect(() => {
    if (!conForm.preferred_date) return;
    getBookedConsultationSlots(conForm.preferred_date).then(setBookedSlots);
  }, [conForm.preferred_date, conSaved]);

  const handleConsultationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConError(null);
    setConBusy(true);
    try {
      const saved = await createConsultationBooking(conForm);
      setConSaved(saved);
      showToast(`Consultation ${saved.booking_reference} saved!`);
    } catch (err) {
      const m = err instanceof Error ? err.message : 'Unable to book consultation.';
      setConError(m);
      showToast(m, 'error');
    } finally {
      setConBusy(false);
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSrvBusy(true);
    try {
      const saved = await createServiceRequest(srvForm);
      setSrvSaved(saved);
      showToast(`Service request ${saved.request_reference} submitted!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to submit request.', 'error');
    } finally {
      setSrvBusy(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsgBusy(true);
    try {
      await submitContactMessage(msgForm);
      setMsgSent(true);
      setMsgForm({ full_name: '', email: '', subject: '', message: '' });
      showToast('Message saved and sent to AutoWeb.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message.', 'error');
    } finally {
      setMsgBusy(false);
    }
  };

  return (
    <>
      {/* Consultation Booking Section */}
      <section id="consultation" className="scroll-mt-20 bg-[#0B1120] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
                <Calendar className="h-3.5 w-3.5" />
                One-on-One Strategy Session
              </span>
              <h2 className="font-display text-4xl font-normal tracking-tight text-white sm:text-5xl">
                Let&apos;s Discuss Your Business Goals.
              </h2>
              <p className="text-base leading-relaxed text-slate-300">
                Have an idea, a business challenge, or a process you want to improve? Book a
                one-on-one consultation with AutoWeb, and let&apos;s explore practical digital
                solutions for your business.
              </p>

              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 text-xs text-slate-300 space-y-2.5">
                <p className="font-bold text-white">What happens after you book:</p>
                <p>1. Your chosen date and time slot is reserved in the AutoWeb database.</p>
                <p>2. Overlapping slot bookings are automatically prevented.</p>
                <p>3. You receive a booking reference, and our team reviews and confirms your session.</p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-800 bg-white p-6 text-[#0F172A] shadow-2xl sm:p-8">
                {conSaved ? (
                  <div className="py-6 text-center space-y-4">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#0284C7]" />
                    <h3 className="text-2xl font-bold text-[#0B1120]">
                      Consultation Request Saved
                    </h3>
                    <p className="text-sm text-slate-600">
                      Reference: <strong className="text-[#0B1120]">{conSaved.booking_reference}</strong>
                    </p>
                    <div className="mx-auto max-w-md rounded-xl bg-[#F8FAFC] p-4 text-left text-xs text-slate-700 space-y-1">
                      <p><strong>Type:</strong> {conSaved.consultation_type}</p>
                      <p><strong>Date &amp; Time:</strong> {conSaved.preferred_date} at {conSaved.preferred_time}</p>
                      <p><strong>Status:</strong> Pending Confirmation</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConSaved(null)}
                      className="rounded-lg bg-[#0B1120] px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Book Another Slot
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleConsultationSubmit} className="space-y-4">
                    {conError && (
                      <div className="flex items-start gap-2 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-medium text-red-800">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{conError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={conForm.full_name}
                          onChange={(e) => setConForm({ ...conForm, full_name: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={conForm.email}
                          onChange={(e) => setConForm({ ...conForm, email: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                        <input
                          type="tel"
                          required
                          value={conForm.phone}
                          onChange={(e) => setConForm({ ...conForm, phone: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Business Name</label>
                        <input
                          type="text"
                          value={conForm.business_name}
                          onChange={(e) => setConForm({ ...conForm, business_name: e.target.value })}
                          placeholder="Company or venture name"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Consultation Type *</label>
                        <select
                          value={conForm.consultation_type}
                          onChange={(e) =>
                            setConForm({
                              ...conForm,
                              consultation_type: e.target.value as ConsultationType,
                            })
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        >
                          {CONSULTATION_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Preferred Date *</label>
                        <input
                          type="date"
                          required
                          min={todayIsoDate()}
                          value={conForm.preferred_date}
                          onChange={(e) =>
                            setConForm({ ...conForm, preferred_date: e.target.value })
                          }
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
                        <Clock className="h-3.5 w-3.5 text-[#0284C7]" />
                        <span>Preferred Time Slot *</span>
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {TIME_SLOTS.map((slot) => {
                          const isBooked = bookedSlots.includes(slot);
                          const selected = conForm.preferred_time === slot;
                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={isBooked}
                              onClick={() => setConForm({ ...conForm, preferred_time: slot })}
                              className={`rounded-lg border py-2 text-xs font-semibold transition ${
                                isBooked
                                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                                  : selected
                                    ? 'border-[#0B1120] bg-[#0B1120] text-[#38BDF8]'
                                    : 'border-slate-300 bg-white text-slate-700 hover:border-[#0284C7]'
                              }`}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold">
                        Brief Description of What You Need Help With *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={conForm.notes}
                        onChange={(e) => setConForm({ ...conForm, notes: e.target.value })}
                        placeholder="Tell us about your website goals, manual workflows, or customer journey challenges..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0284C7] focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={conBusy}
                      className="w-full rounded-lg bg-[#0B1120] py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      {conBusy ? 'Saving Consultation...' : 'Confirm Consultation Request'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Book a Service Section */}
      <section id="book-service" className="scroll-mt-20 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
              <Rocket className="h-3.5 w-3.5" />
              Direct Project Intake
            </span>
            <h2 className="mt-2 font-display text-4xl text-[#0B1120] sm:text-5xl">
              Ready to Get Started?
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Already know the digital solution or automation service your business requires?
              Submit your project brief below.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
            {srvSaved ? (
              <div className="py-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-11 w-11 text-[#0284C7]" />
                <h3 className="text-2xl font-bold text-[#0B1120]">Service Request Received</h3>
                <p className="text-sm text-slate-600">
                  Reference: <strong>{srvSaved.request_reference}</strong> • Service:{' '}
                  <strong>{srvSaved.service_required}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setSrvSaved(null)}
                  className="mt-3 rounded-lg bg-[#0B1120] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleServiceSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={srvForm.full_name}
                      onChange={(e) => setSrvForm({ ...srvForm, full_name: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={srvForm.email}
                      onChange={(e) => setSrvForm({ ...srvForm, email: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={srvForm.phone}
                      onChange={(e) => setSrvForm({ ...srvForm, phone: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Business Name</label>
                    <input
                      type="text"
                      value={srvForm.business_name}
                      onChange={(e) => setSrvForm({ ...srvForm, business_name: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Service Required *</label>
                    <select
                      value={srvForm.service_required}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, service_required: e.target.value as ServiceName })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Project Budget (Optional)</label>
                    <input
                      type="text"
                      value={srvForm.project_budget}
                      onChange={(e) => setSrvForm({ ...srvForm, project_budget: e.target.value })}
                      placeholder="e.g. $1,500 – $3,000"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold">Preferred Start Date</label>
                    <input
                      type="date"
                      min={todayIsoDate()}
                      value={srvForm.preferred_start_date}
                      onChange={(e) =>
                        setSrvForm({ ...srvForm, preferred_start_date: e.target.value })
                      }
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold">Project Description *</label>
                  <textarea
                    rows={4}
                    required
                    value={srvForm.project_description}
                    onChange={(e) =>
                      setSrvForm({ ...srvForm, project_description: e.target.value })
                    }
                    placeholder="Outline your deliverables, integrations, or timeline expectations..."
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={srvBusy}
                  className="w-full rounded-lg bg-[#0B1120] py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
                >
                  {srvBusy ? 'Submitting Request...' : 'Submit Service Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section id="contact" className="scroll-mt-20 border-t border-slate-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
                  Contact AutoWeb
                </span>
                <h2 className="mt-2 font-display text-4xl text-[#0B1120] sm:text-5xl">
                  Have a project in mind? Let&apos;s talk.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Reach out directly or send us a message. All contact details below can be
                  updated anytime from the AutoWeb Admin Dashboard.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-6 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[#0284C7]" />
                  <span className="break-all font-medium">{settings.contact_email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-[#0284C7]" />
                  <span className="font-medium">{settings.contact_phone}</span>
                </div>
                <div className="flex flex-wrap gap-2.5 pt-2">
                  {settings.whatsapp_number ? (
                    <a
                      href={`https://wa.me/${settings.whatsapp_number.replace(/[^\d]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1120] px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#38BDF8]" />
                      WhatsApp
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs text-slate-500">
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp (Configurable in Admin)
                    </span>
                  )}

                  {settings.linkedin_url ? (
                    <a
                      href={settings.linkedin_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#0B1120]"
                    >
                      <LinkedinIcon className="h-3.5 w-3.5 text-[#0284C7]" />
                      LinkedIn
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs text-slate-500">
                      <LinkedinIcon className="h-3.5 w-3.5" />
                      LinkedIn (Placeholder)
                    </span>
                  )}

                  {settings.instagram_url ? (
                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-semibold text-[#0B1120]"
                    >
                      <InstagramIcon className="h-3.5 w-3.5 text-[#0284C7]" />
                      Instagram
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs text-slate-500">
                      <InstagramIcon className="h-3.5 w-3.5" />
                      Instagram (Placeholder)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
                {msgSent ? (
                  <div className="py-8 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-11 w-11 text-[#0284C7]" />
                    <h3 className="text-xl font-bold text-[#0B1120]">Message Sent</h3>
                    <p className="text-sm text-slate-600">
                      Thank you for reaching out. Your message has been stored for our team.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMsgSent(false)}
                      className="rounded-lg bg-[#0B1120] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Full Name *</label>
                        <input
                          type="text"
                          required
                          value={msgForm.full_name}
                          onChange={(e) => setMsgForm({ ...msgForm, full_name: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={msgForm.email}
                          onChange={(e) => setMsgForm({ ...msgForm, email: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Subject *</label>
                      <input
                        type="text"
                        required
                        value={msgForm.subject}
                        onChange={(e) => setMsgForm({ ...msgForm, subject: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold">Message *</label>
                      <textarea
                        rows={4}
                        required
                        value={msgForm.message}
                        onChange={(e) => setMsgForm({ ...msgForm, message: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={msgBusy}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0B1120] px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
                    >
                      <Send className="h-4 w-4 text-[#38BDF8]" />
                      <span>{msgBusy ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
