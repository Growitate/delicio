import { Link } from 'react-router-dom';
import { ChevronRight, AlertTriangle, FileText } from 'lucide-react';
import { LEGAL_PAGES, LEGAL_REVIEW_NOTICE } from '../data/legal';
import { SITE } from '../data/site';
import { PageMeta } from '../components/PageMeta';

/**
 * Reusable Legal Page Template for /privacy, /terms, /disclaimer, and /refund.
 * Includes a sticky Table of Contents, clean readable typography, and client review note.
 */
export default function Legal({ type = 'privacy' }) {
  const doc = LEGAL_PAGES[type] || LEGAL_PAGES.privacy;

  return (
    <>
      <PageMeta
        title={`${doc.title} | Dellicio by Kairali Delights`}
        description={doc.metaDescription}
        path={`/${doc.slug}`}
      />

      <section className="pt-8 sm:pt-12 pb-16 sm:pb-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brown/70 mb-5"
          >
            <Link to="/" className="hover:text-amber-dark transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-brown" aria-current="page">
              {doc.title}
            </span>
          </nav>

          {/* Header */}
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full bg-peach text-brown">
              <FileText className="w-3.5 h-3.5 text-amber-dark" strokeWidth={1.75} aria-hidden="true" />
              {SITE.parentCompany} • Legal
            </span>
            <h1 className="font-display font-extrabold text-h1 text-brown mt-4">
              {doc.title}
            </h1>
            <p className="text-sm text-ink/65 mt-2">
              Last updated: {doc.lastUpdated}
            </p>
          </div>

          {/* Client Legal Review Reminder */}
          <div className="mt-6 rounded-[20px] bg-peach/65 border border-amber/35 p-4 sm:p-5 flex items-start gap-3 max-w-4xl">
            <AlertTriangle
              className="w-5 h-5 text-amber-dark shrink-0 mt-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-brown leading-relaxed">
              {LEGAL_REVIEW_NOTICE}
            </p>
          </div>

          {/* Sticky TOC + Long-Form Content Grid */}
          <div className="mt-6 sm:mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Collapsible Mobile TOC (keeps policy text immediately visible on phones) */}
            <div className="lg:hidden space-y-3">
              <details className="bg-white rounded-[20px] border border-peach shadow-soft overflow-hidden group">
                <summary className="px-4 py-3.5 text-eyebrow text-amber-dark cursor-pointer flex items-center justify-between list-none min-h-[48px]">
                  <span>On This Page ({doc.sections.length} sections)</span>
                  <ChevronRight className="w-4 h-4 text-brown transition-transform group-open:rotate-90" />
                </summary>
                <nav aria-label="Table of contents" className="px-3 pb-3 border-t border-peach/60 pt-2">
                  <ul className="space-y-1">
                    {doc.sections.map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          className="block py-2 px-3 rounded-xl text-sm font-medium text-brown/85 hover:text-brown hover:bg-cream transition-colors"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </details>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {SITE.legalLinks.map((link) => {
                  const active = link.to === `/${doc.slug}`;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      aria-current={active ? 'page' : undefined}
                      className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center border transition-colors ${
                        active
                          ? 'bg-brown text-cream border-brown'
                          : 'bg-white text-brown border-peach hover:border-amber'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Sticky Table of Contents Sidebar (desktop) */}
            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 space-y-4">
              <div className="bg-white rounded-[24px] p-5 border border-peach shadow-soft">
                <h2 className="text-eyebrow text-amber-dark mb-3">On This Page</h2>
                <nav aria-label="Table of contents">
                  <ul className="space-y-1.5">
                    {doc.sections.map((sec) => (
                      <li key={sec.id}>
                        <a
                          href={`#${sec.id}`}
                          className="block py-1.5 px-3 rounded-xl text-sm font-medium text-brown/85 hover:text-brown hover:bg-cream transition-colors"
                        >
                          {sec.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              <div className="bg-white rounded-[24px] p-5 border border-peach shadow-soft">
                <h2 className="text-eyebrow text-brown/75 mb-3">Other Policies</h2>
                <ul className="space-y-1.5">
                  {SITE.legalLinks.map((link) => {
                    const active = link.to === `/${doc.slug}`;
                    return (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          aria-current={active ? 'page' : undefined}
                          className={`block py-2 px-3 rounded-xl text-sm font-semibold transition-colors ${
                            active
                              ? 'bg-peach text-brown'
                              : 'text-brown/80 hover:bg-cream hover:text-brown'
                          }`}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </aside>

            {/* Main Long-Form Legal Document */}
            <article className="lg:col-span-8 bg-white rounded-[24px] p-5 sm:p-10 border border-peach shadow-soft space-y-7 sm:space-y-8">
              <p className="text-base sm:text-[17px] text-ink/85 leading-relaxed border-b border-peach pb-6">
                {doc.intro}
              </p>

              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-28 space-y-3">
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-brown">
                    {section.heading}
                  </h2>
                  {section.paragraphs.map((para, pIdx) => (
                    <p key={pIdx} className="text-[15px] sm:text-base text-ink/85 leading-relaxed">
                      {para}
                    </p>
                  ))}
                </section>
              ))}

              <div className="pt-6 border-t border-peach text-sm text-ink/75">
                Questions about this policy? Contact{' '}
                <strong className="text-brown">{SITE.parentCompany}</strong> at{' '}
                <a
                  href={`mailto:${SITE.contact.email}`}
                  className="text-amber-dark font-semibold underline hover:text-brown"
                >
                  {SITE.contact.email}
                </a>{' '}
                or visit our{' '}
                <Link to="/contact" className="text-amber-dark font-semibold underline hover:text-brown">
                  Contact page
                </Link>
                .
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
