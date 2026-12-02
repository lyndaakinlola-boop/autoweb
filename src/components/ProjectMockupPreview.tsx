import React from 'react';
import { ArrowRight, CheckCircle2, Database, Globe, Mail, Webhook } from 'lucide-react';
import type { PortfolioProject } from '../types/autoweb';

export const ProjectMockupPreview: React.FC<{ project: PortfolioProject }> = ({ project }) => {
  if (project.image_url) {
    return (
      <div className="relative h-52 overflow-hidden bg-[#0B1120]">
        <img
          src={project.image_url}
          alt={project.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        {project.is_demo && (
          <span className="absolute left-3 top-3 rounded-full bg-[#0B1120]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] backdrop-blur-xs">
            Demonstration Project
          </span>
        )}
      </div>
    );
  }

  if (project.mockup_type === 'workflow') {
    const nodes =
      project.mockup_variant === 'make-routing'
        ? [
            { label: 'Webhook Trigger', sub: 'New Form Lead', icon: Webhook },
            { label: 'Make.com Router', sub: 'Enrich & Filter', icon: CheckCircle2 },
            { label: 'Airtable + Alert', sub: 'CRM Sync & Email', icon: Database },
          ]
        : project.mockup_variant === 'enquiry-followup'
          ? [
              { label: 'Client Enquiry', sub: 'Intake Captured', icon: Globe },
              { label: 'n8n / Zapier', sub: '24h Follow-Up', icon: Mail },
              { label: 'CRM Status', sub: 'Pipeline Updated', icon: CheckCircle2 },
            ]
          : [
              { label: 'Google Forms', sub: 'Intake Input', icon: Globe },
              { label: 'Google Sheets', sub: 'Validation Layer', icon: Database },
              { label: 'Airtable Base', sub: 'Live Operations', icon: CheckCircle2 },
            ];

    return (
      <div className="relative flex h-52 flex-col justify-between bg-gradient-to-br from-[#0B1120] via-[#111827] to-[#0F172A] p-4 text-white">
        <div className="flex items-center justify-between text-[10px]">
          <span className="rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-0.5 font-bold uppercase tracking-wider text-[#38BDF8]">
            Workflow Diagram {project.is_demo ? '• Demo' : ''}
          </span>
          <span className="font-mono text-slate-400">Trigger → Action</span>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          {nodes.map((n, idx) => {
            const Icon = n.icon;
            return (
              <React.Fragment key={n.label}>
                <div className="flex-1 rounded-lg border border-slate-700 bg-slate-900/90 p-2.5 text-center shadow-sm">
                  <Icon className="mx-auto h-4 w-4 text-[#38BDF8]" />
                  <p className="mt-1.5 text-[10px] font-bold leading-tight text-white">{n.label}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">{n.sub}</p>
                </div>
                {idx < nodes.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-400">
          <span>Automated Data Flow</span>
          <span className="text-emerald-400">● Structured Execution</span>
        </div>
      </div>
    );
  }

  // Desktop + Mobile Website Mockup Composition
  const theme =
    project.mockup_variant === 'skincare'
      ? { bg: 'from-stone-100 to-amber-50', bar: 'bg-stone-900', accent: 'bg-amber-700', title: 'LUMINA BOTANICS' }
      : project.mockup_variant === 'realestate'
        ? { bg: 'from-slate-900 to-slate-800', bar: 'bg-slate-950', accent: 'bg-sky-500', title: 'CRESTLINE ESTATES' }
        : { bg: 'from-blue-50 to-slate-100', bar: 'bg-[#0B1D3A]', accent: 'bg-[#174A8B]', title: 'STUDENT PORTAL' };

  const darkMock = project.mockup_variant === 'realestate';

  return (
    <div className={`relative h-52 overflow-hidden bg-gradient-to-br ${theme.bg} p-4`}>
      {project.is_demo && (
        <span className="absolute right-3 top-3 z-20 rounded-full bg-[#0B1120]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
          Demo Mockup
        </span>
      )}

      {/* Desktop Frame */}
      <div
        className={`h-40 w-[85%] overflow-hidden rounded-lg border shadow-md ${
          darkMock ? 'border-slate-700 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className={`flex items-center gap-1.5 px-3 py-1.5 ${theme.bar}`}>
          <span className="h-2 w-2 rounded-full bg-red-400/80" />
          <span className="h-2 w-2 rounded-full bg-amber-400/80" />
          <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          <span className="ml-2 text-[9px] font-semibold tracking-wider text-white/80">
            {theme.title}
          </span>
        </div>
        <div className="p-3 space-y-2">
          <div className={`h-2.5 w-2/3 rounded ${darkMock ? 'bg-slate-700' : 'bg-slate-200'}`} />
          <div className={`h-2 w-1/2 rounded ${darkMock ? 'bg-slate-800' : 'bg-slate-100'}`} />
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className={`h-14 rounded ${darkMock ? 'bg-slate-800' : 'bg-slate-100'}`} />
            <div className={`h-14 rounded ${darkMock ? 'bg-slate-800' : 'bg-slate-100'}`} />
            <div className={`h-14 rounded ${theme.accent} opacity-85`} />
          </div>
        </div>
      </div>

      {/* Overlapping Mobile Frame */}
      <div
        className={`absolute bottom-3 right-4 z-10 h-32 w-20 overflow-hidden rounded-xl border-2 shadow-xl ${
          darkMock ? 'border-slate-600 bg-slate-950 text-white' : 'border-slate-800 bg-white text-slate-900'
        }`}
      >
        <div className={`h-4 ${theme.bar}`} />
        <div className="p-2 space-y-1.5">
          <div className={`h-2 w-4/5 rounded ${darkMock ? 'bg-slate-700' : 'bg-slate-200'}`} />
          <div className={`h-10 rounded ${theme.accent} opacity-85`} />
          <div className={`h-6 rounded ${darkMock ? 'bg-slate-800' : 'bg-slate-100'}`} />
        </div>
      </div>
    </div>
  );
};
