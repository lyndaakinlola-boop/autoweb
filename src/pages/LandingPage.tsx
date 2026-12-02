import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Code2,
  Compass,
  Cpu,
  Database,
  ExternalLink,
  FileSpreadsheet,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Palette,
  Route,
  Server,
  Sparkles,
  Target,
  Webhook,
  Workflow,
  X,
} from 'lucide-react';
import { BookingAndFormsSection } from '../components/BookingAndFormsSection';
import { ProjectMockupPreview } from '../components/ProjectMockupPreview';
import { getPortfolioProjects, getTestimonials } from '../lib/api';
import type {
  PortfolioProject,
  ProjectCategory,
  ServiceName,
  Testimonial,
} from '../types/autoweb';

const SERVICES: Array<{
  title: ServiceName;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    title: 'Website Design and Development',
    description:
      'Building responsive, modern, user-friendly websites that help businesses establish credibility, showcase their services, and convert visitors into customers.',
    icon: Globe,
  },
  {
    title: 'Business Automation',
    description:
      'Helping businesses automate repetitive processes, connect their applications, reduce manual work, and improve operational efficiency.',
    icon: Workflow,
  },
  {
    title: 'Customer Journey Automation',
    description:
      'Helping businesses improve the journey from customer enquiries to purchases and repeat customers through structured workflows and automated follow-ups.',
    icon: Route,
  },
  {
    title: 'Backend Development',
    description:
      'Building the functional systems behind websites and applications, including databases, authentication, APIs, and business logic.',
    icon: Server,
  },
  {
    title: 'UI/UX Design',
    description:
      'Designing intuitive, accessible, and visually appealing digital experiences that make websites and applications easy to use.',
    icon: Palette,
  },
  {
    title: 'Workflow Integration',
    description:
      'Creating attractive, responsive frontend interfaces seamlessly connected to APIs, webhooks, and operational business tools.',
    icon: Code2,
  },
];

const SKILL_GROUPS = [
  {
    title: 'Automation & Integration Tools',
    icon: Workflow,
    skills: [
      { name: 'Make.com', icon: GitBranch },
      { name: 'n8n', icon: Cpu },
      { name: 'Zapier', icon: Sparkles },
      { name: 'HTTP & API Integration', icon: Globe },
      { name: 'Webhooks', icon: Webhook },
      { name: 'Workflow Automation', icon: Route },
    ],
  },
  {
    title: 'Data & Business Tools',
    icon: Database,
    skills: [
      { name: 'Google Sheets', icon: FileSpreadsheet },
      { name: 'Airtable', icon: Layers },
      { name: 'Google Forms', icon: FileSpreadsheet },
      { name: 'Database Integration', icon: Database },
      { name: 'Data Management', icon: Server },
    ],
  },
  {
    title: 'Web Development',
    icon: Code2,
    skills: [
      { name: 'HTML', icon: Code2 },
      { name: 'CSS', icon: Palette },
      { name: 'JavaScript', icon: Cpu },
      { name: 'React', icon: Layers },
      { name: 'Frontend Development', icon: Layout },
      { name: 'Backend Development', icon: Server },
      { name: 'Responsive Web Design', icon: Globe },
    ],
  },
  {
    title: 'Design & User Experience',
    icon: Palette,
    skills: [
      { name: 'UI Design', icon: Palette },
      { name: 'UX Design', icon: Compass },
      { name: 'Website Layout & Structure', icon: Layout },
      { name: 'User Journey Design', icon: Route },
      { name: 'Conversion-Focused Design', icon: Target },
    ],
  },
];

const PROJECT_CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'Website Development',
  'Business Automation',
  'Workflow Integration',
  'UI/UX Design',
];

export const LandingPage: React.FC = () => {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [activeCat, setActiveCat] = useState<'All' | ProjectCategory>('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [preselectedService, setPreselectedService] = useState<ServiceName>(
    'Website Design and Development'
  );

  useEffect(() => {
    Promise.all([getPortfolioProjects(false), getTestimonials(false)]).then(([projs, tests]) => {
      setProjects(projs);
      setTestimonials(tests);
    });
  }, []);

  const filteredProjects =
    activeCat === 'All' ? projects : projects.filter((p) => p.category === activeCat);

  const handleBookService = (service: ServiceName) => {
    setPreselectedService(service);
    document.getElementById('book-service')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="animate-rise bg-[#F8FAFC]">
      {/* 1. HERO SECTION */}
      <section id="home" className="relative overflow-hidden bg-[#0B1120] text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(#38BDF8 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-18 sm:px-6 sm:py-24 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#38BDF8]">
              Website Development | Business Automation | Digital Solutions
            </span>

            <h1 className="font-display text-4xl leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Building Digital Experiences. Automating Business Growth.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              At AutoWeb, we help businesses establish a stronger digital presence, simplify their
              operations, and create better customer experiences through modern websites and
              intelligent business automation.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <a
                href="#services"
                className="inline-flex items-center gap-2 rounded-lg bg-[#38BDF8] px-6 py-3.5 text-sm font-bold text-[#0B1120] transition hover:bg-[#7DD3FC]"
              >
                <span>Explore Our Services</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#consultation"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <span>Book a Consultation</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl">
              <img
                src="/images/autoweb-hero.jpg"
                alt="AutoWeb modern digital workspace showing web dashboards and automation workflows"
                className="h-[340px] w-full object-cover sm:h-[420px]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1120] via-[#0B1120]/70 to-transparent p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#38BDF8]">
                    Web Engineering + Workflow Automation
                  </span>
                  <span className="rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-slate-300">
                    Frontend • Backend • APIs
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT AUTOWEB */}
      <section id="about" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-lg">
              <img
                src="/images/autoweb-about.jpg"
                alt="AutoWeb architectural digital studio"
                className="h-[360px] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
                About AutoWeb
              </span>
              <h2 className="mt-2 font-display text-4xl text-[#0B1120] sm:text-5xl">
                Practical Technology Built for Real Business Clarity.
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              AutoWeb is a digital solutions brand focused on helping businesses work smarter,
              build stronger online experiences, and improve how they connect with their customers.
              We combine website development, business automation, and customer journey solutions to
              help businesses reduce repetitive tasks, improve efficiency, and create better
              experiences for their customers.
            </p>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#0B1120]">
                  Our Mission
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  To help businesses simplify their operations, establish a strong digital presence,
                  and improve their customer experiences through practical technology solutions.
                </p>
              </div>
              <div className="rounded-xl border border-[#38BDF8]/35 bg-[#0B1120] p-5 text-white">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
                  Our Vision
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  To become a trusted digital solutions partner, empowering businesses to grow
                  through innovative websites, intelligent automation, and seamless digital
                  experiences.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES SECTION */}
      <section id="services" className="scroll-mt-20 border-y border-slate-200 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
              What We Do
            </span>
            <h2 className="mt-2 font-display text-4xl text-[#0B1120] sm:text-5xl">
              Services Built Around Growth &amp; Efficiency
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Every engagement pairs clean software design with dependable backend architecture and
              operational automation.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((srv) => {
              const Icon = srv.icon;
              return (
                <div
                  key={srv.title}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition hover:-translate-y-0.5 hover:border-[#38BDF8]/60 hover:shadow-md"
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1120] text-[#38BDF8] transition group-hover:bg-[#0284C7] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-[#0B1120]">{srv.title}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {srv.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBookService(srv.title)}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284C7] hover:text-[#0B1120]"
                  >
                    <span>Book This Service</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SKILLS AND TECHNOLOGIES */}
      <section id="skills" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-5">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
                Capabilities &amp; Stack
              </span>
              <h2 className="font-display text-4xl text-[#0B1120] sm:text-5xl">
                Tools &amp; Technologies We Master
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                From modern React frontends and relational databases to Make.com, n8n, Zapier, and
                webhook orchestration — every tool is selected for reliability.
              </p>
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-md">
                <img
                  src="/images/autoweb-developer.jpg"
                  alt="Software developer working at a modern workstation"
                  className="h-64 w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {SKILL_GROUPS.map((group) => {
                const GroupIcon = group.icon;
                return (
                  <div
                    key={group.title}
                    className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6"
                  >
                    <div className="flex items-center gap-2.5 text-[#0B1120]">
                      <GroupIcon className="h-5 w-5 text-[#0284C7]" />
                      <h3 className="text-sm font-bold">{group.title}</h3>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {group.skills.map((skill) => {
                        const SkillIcon = skill.icon;
                        return (
                          <span
                            key={skill.name}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-[#38BDF8] hover:text-[#0B1120]"
                          >
                            <SkillIcon className="h-3.5 w-3.5 text-[#0284C7]" />
                            <span>{skill.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. PROJECTS / PORTFOLIO SECTION */}
      <section id="projects" className="scroll-mt-20 border-t border-slate-200 bg-[#F8FAFC] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
                Selected Work &amp; Architecture Demos
              </span>
              <h2 className="mt-2 font-display text-4xl text-[#0B1120] sm:text-5xl">
                Portfolio &amp; Automation Systems
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    activeCat === cat
                      ? 'bg-[#0B1120] text-[#38BDF8]'
                      : 'border border-slate-200 bg-white text-slate-700 hover:border-[#0284C7]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <ProjectMockupPreview project={project} />

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                      {project.category}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-[#0B1120] leading-snug">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {project.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1120] hover:text-[#0284C7]"
                  >
                    <span>View Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION (Clearly Labelled Placeholders Until Admin Adds Real Reviews) */}
      <section className="border-t border-slate-200 bg-white py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#0284C7]">
              Client Feedback
            </span>
            <h2 className="mt-2 font-display text-4xl text-[#0B1120]">
              What Partners Say
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7"
              >
                {t.is_placeholder && (
                  <span className="mb-3 inline-block rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Placeholder — Editable in Admin
                  </span>
                )}
                <p className="text-sm leading-relaxed text-slate-700">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-4 border-t border-slate-200 pt-3">
                  <p className="text-sm font-bold text-[#0B1120]">{t.client_name}</p>
                  <p className="text-xs text-[#0284C7]">{t.company_role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CONSULTATION BOOKING, BOOK A SERVICE & CONTACT */}
      <BookingAndFormsSection preselectedService={preselectedService} />

      {/* Project Detail Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <ProjectMockupPreview project={selectedProject} />
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                    {selectedProject.category}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold text-[#0B1120]">
                    {selectedProject.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:text-slate-900"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">
                {selectedProject.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedProject.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
                {selectedProject.live_url && (
                  <a
                    href={selectedProject.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-[#0B1120]"
                  >
                    <span>Open Live Project</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProject(null);
                    document.getElementById('consultation')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="rounded-lg bg-[#0B1120] px-5 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Discuss a Similar Solution
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
