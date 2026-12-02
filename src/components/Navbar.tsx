import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AutoWebLogo } from './AutoWebLogo';

const SECTION_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'consultation', label: 'Consultation' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      const scrollY = window.scrollY + 120;
      for (let i = SECTION_LINKS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTION_LINKS[i].id);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(SECTION_LINKS[i].id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate(`/#${id}`);
      return;
    }
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-[#0B1120]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => handleNavClick('home')} aria-label="AutoWeb Home">
          <AutoWebLogo variant="light" size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main Navigation">
          {SECTION_LINKS.map((item) => {
            const active = isHome && activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`border-b-2 pb-1 text-sm font-medium transition ${
                  active
                    ? 'border-[#38BDF8] text-[#38BDF8]'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('consultation')}
            className="hidden items-center gap-1.5 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-bold text-[#0B1120] transition hover:bg-[#7DD3FC] sm:inline-flex"
          >
            <span>Book a Consultation</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 hover:border-[#38BDF8] lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#0B1120] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {SECTION_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-slate-800 hover:text-[#38BDF8]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleNavClick('consultation')}
              className="mt-2 rounded-lg bg-[#38BDF8] py-2.5 text-center text-xs font-bold text-[#0B1120]"
            >
              Book a Consultation
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
