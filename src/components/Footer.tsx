import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useAutoWeb } from '../context/AutoWebContext';
import { AutoWebLogo } from './AutoWebLogo';

export const Footer: React.FC = () => {
  const { settings } = useAutoWeb();

  return (
    <footer className="border-t border-slate-800 bg-[#0B1120] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <AutoWebLogo variant="light" size="lg" />
            <p className="text-sm leading-relaxed text-slate-400">
              {settings.footer_statement}
            </p>
            <p className="text-xs font-medium text-[#38BDF8]">{settings.positioning}</p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Navigation</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="/#home" className="hover:text-[#38BDF8] transition">Home</a></li>
              <li><a href="/#about" className="hover:text-[#38BDF8] transition">About AutoWeb</a></li>
              <li><a href="/#skills" className="hover:text-[#38BDF8] transition">Skills &amp; Tech</a></li>
              <li><a href="/#projects" className="hover:text-[#38BDF8] transition">Portfolio</a></li>
              <li><a href="/#consultation" className="hover:text-[#38BDF8] transition">Consultation</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><a href="/#services" className="hover:text-[#38BDF8] transition">Website Design &amp; Dev</a></li>
              <li><a href="/#services" className="hover:text-[#38BDF8] transition">Business Automation</a></li>
              <li><a href="/#services" className="hover:text-[#38BDF8] transition">Customer Journey Flows</a></li>
              <li><a href="/#services" className="hover:text-[#38BDF8] transition">Frontend &amp; Backend Dev</a></li>
              <li><a href="/#services" className="hover:text-[#38BDF8] transition">UI/UX Design</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Connect</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span className="break-all">{settings.contact_email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>{settings.contact_phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>{settings.location_label}</span>
              </li>
              <li className="pt-1">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-[#38BDF8]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
                  <span>Admin Console</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.brand_name}. All rights reserved.</p>
          <p>{settings.footer_statement}</p>
        </div>
      </div>
    </footer>
  );
};
