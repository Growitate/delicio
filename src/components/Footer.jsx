import { Link } from 'react-router-dom';
import { Mail, Phone, Instagram } from 'lucide-react';
import { SITE, buildWhatsAppLink } from '../data/site';
import { BrandLogo } from './Header';

/**
 * Roasted-brown footer (#4A2A14) with subtle hand-drawn cashew line-art pattern,
 * quick links, legal links, contact details, and Instagram handle.
 */
export function Footer() {
  return (
    <footer className="footer-cashew-pattern text-cream relative overflow-hidden mt-auto">
      {/* Subtle golden top accent wave */}
      <div className="h-1.5 w-full bg-gradient-to-r from-gold via-amber to-gold" aria-hidden="true" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-24 sm:pb-10">
        {/* Main Footer Columns */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 sm:gap-10 pb-8 sm:pb-10 border-b border-cream/15">
          {/* Brand Column */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-1 space-y-3.5 sm:space-y-4">
            <Link to="/" aria-label="Dellicio Home" className="inline-flex">
              <BrandLogo dark />
            </Link>
            <p className="font-display font-semibold text-gold text-base">
              &ldquo;{SITE.tagline}&rdquo;
            </p>
            <p className="text-sm text-cream/80 leading-relaxed">
              Handpicked jumbo W240 dry roasted cashews crafted with zero added oil and zero artificial preservatives by {SITE.parentCompany}.
            </p>
            <a
              href={SITE.contact.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-full bg-cream/10 hover:bg-cream/20 border border-cream/15 text-cream text-sm font-medium transition-colors"
            >
              <Instagram className="w-4 h-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
              <span>@{SITE.contact.instagramHandle}</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-eyebrow text-gold mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {SITE.navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center min-h-[36px] text-sm text-cream/85 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/shop/slightly-salty"
                  className="inline-flex items-center min-h-[36px] text-sm text-cream/85 hover:text-gold transition-colors"
                >
                  Slightly Salty Cashews
                </Link>
              </li>
              <li>
                <Link
                  to="/shop/pepper-flavoured"
                  className="inline-flex items-center min-h-[36px] text-sm text-cream/85 hover:text-gold transition-colors"
                >
                  Pepper Flavoured Cashews
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="text-eyebrow text-gold mb-4">Policies &amp; Legal</h3>
            <ul className="space-y-2.5">
              {SITE.legalLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex items-center min-h-[36px] text-sm text-cream/85 hover:text-gold transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-1">
            <h3 className="text-eyebrow text-gold mb-3 sm:mb-4">Contact Us</h3>
            <ul className="space-y-2.5 text-sm text-cream/85">
              <li>
                <a
                  href={`mailto:${SITE.contact.email}`}
                  className="inline-flex items-center gap-2.5 min-h-[40px] hover:text-gold transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-gold shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span>{SITE.contact.email}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 min-h-[40px]">
                <Phone className="w-4 h-4 text-gold shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span>
                  <a
                    href={`tel:+${SITE.contact.phoneIntl}`}
                    className="hover:text-gold transition-colors"
                  >
                    Call
                  </a>{' '}
                  /{' '}
                  <a
                    href={buildWhatsAppLink(`Hello ${SITE.parentCompany}! I have a question about Dellicio cashews.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold transition-colors"
                  >
                    WhatsApp
                  </a>
                  :{' '}
                  <a
                    href={`tel:+${SITE.contact.phoneIntl}`}
                    className="hover:text-gold transition-colors whitespace-nowrap"
                  >
                    {SITE.contact.phoneDisplay}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-cream/70">
          <p>
            &copy; {new Date().getFullYear()} {SITE.parentCompany}. All rights reserved.
          </p>
          <p className="text-cream/65">
            {SITE.brandName} &mdash; Handpicked W240 Dry Roasted Cashews, India.
          </p>
        </div>

        {/* Footer Credit */}
        <div className="mt-5 pt-4 border-t border-cream/10 text-center text-xs text-cream/70 tracking-[0.03em]">
          Built by{' '}
          <a
            href="https://growitate.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold uppercase tracking-[0.08em] text-cream hover:text-gold underline underline-offset-4 decoration-gold/60 hover:decoration-gold transition-colors"
          >
            <strong>GROWITATE</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
