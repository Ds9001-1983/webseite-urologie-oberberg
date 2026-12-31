"use client";

import { useState, useEffect, type ReactNode } from "react";
import { Menu, X, Phone } from "lucide-react";
import { LogoLockup } from "./Logo";
import VasektomieTicker from "./VasektomieTicker";
import { navLinks, site } from "@/lib/site";

/** hinweis: Umzugsleiste, kommt fertig vom Server (Datum wird dort geprüft) */
export default function Navbar({ hinweis }: { hinweis?: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      {/* Umzugshinweis klappt wie die Laufschrift beim Scrollen weg */}
      <div
        inert={scrolled}
        className={`grid transition-[grid-template-rows] duration-500 ease-out ${
          scrolled ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
        }`}
      >
        <div className="overflow-hidden">{hinweis}</div>
      </div>
      {/* Laufschrift nur oben auf der Seite; beim Scrollen klappt sie weg */}
      <VasektomieTicker collapsed={scrolled} />
      <nav
        aria-label="Hauptnavigation"
        className={`transition-all duration-500 ${
          scrolled
            ? "bg-white/90 backdrop-blur-xl shadow-[0_1px_0_0_rgba(0,0,0,0.05)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between h-20">
            <a href="#" className="group" aria-label="Zum Seitenanfang">
              <LogoLockup
                markClassName={scrolled ? "text-primary" : "text-white"}
                primaryTextClassName={scrolled ? "text-slate-dark" : "text-white"}
                secondaryTextClassName={
                  scrolled ? "text-primary-dark" : "text-white/70"
                }
              />
            </a>

            <div className="hidden lg:flex items-center gap-5 xl:gap-10">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  data-nav
                  className={`whitespace-nowrap text-sm font-medium tracking-wide transition-colors duration-300 hover:text-primary py-2 ${
                    scrolled ? "text-slate" : "text-white/90"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <a
                href={site.phoneHref}
                className="flex items-center gap-2 whitespace-nowrap bg-primary hover:bg-primary-dark text-white font-semibold px-4 xl:px-5 py-2.5 rounded-full text-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/25"
              >
                <Phone className="w-3.5 h-3.5" />
                Termin anfragen
              </a>
            </div>

            <button
              className={`lg:hidden transition-colors duration-500 ${scrolled ? "text-slate-dark" : "text-white"}`}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <div
          id="mobile-menu"
          inert={!mobileOpen}
          className={`lg:hidden overflow-hidden transition-all duration-500 ease-out ${
            mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="bg-white/95 backdrop-blur-xl border-t border-border px-5 py-6 space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block text-slate hover:text-primary hover:bg-sky/50 transition-colors text-sm font-medium py-3 px-4 rounded-xl"
              >
                {link.label}
              </a>
            ))}
            <a
              href={site.phoneHref}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full text-sm transition-colors mt-4"
            >
              <Phone className="w-3.5 h-3.5" />
              Termin anfragen
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
