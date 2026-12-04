import { useState } from 'react';
import {
  Mail,
  Phone,
  Instagram,
  Building2,
  Send,
  MessageCircle,
  Check,
  ExternalLink,
} from 'lucide-react';
import { SITE, buildWhatsAppLink } from '../data/site';
import { PageMeta } from '../components/PageMeta';
import { SectionHeading } from '../components/SectionHeading';
import { FAQ } from '../components/FAQ';
import { useLocalStorage } from '../hooks/useLocalStorage';

export default function Contact() {
  const [inquiries, setInquiries] = useLocalStorage('dellicio_inquiries_v1', []);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.phone.trim() || !/^[0-9+\-\s]{10,15}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid 10-digit phone or WhatsApp number.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.message.trim() || form.message.trim().length < 6) {
      nextErrors.message = 'Please share a brief message or order inquiry.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const foundErrors = validate();
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      return;
    }

    const record = {
      id: `inq-${Date.now()}`,
      ...form,
      createdAt: new Date().toISOString(),
    };
    setInquiries([record, ...inquiries]);
    setSubmittedData(record);
    setErrors({});
    setForm({ name: '', phone: '', email: '', message: '' });
  };

  const buildInquiryWhatsAppHref = (data = form) => {
    const lines = [
      `Hello ${SITE.parentCompany}! Inquiry from the ${SITE.brandName} website:`,
      data.name ? `Name: ${data.name}` : null,
      data.phone ? `Phone: ${data.phone}` : null,
      data.email ? `Email: ${data.email}` : null,
      data.message ? `Message: ${data.message}` : 'I would like to know more about Dellicio cashews.',
    ].filter(Boolean);
    return buildWhatsAppLink(lines.join('\n'));
  };

  return (
    <>
      <PageMeta
        title="Contact Us | Dellicio by Kairali Delights"
        description="Reach Kairali Delights for Dellicio Dry Roasted Cashew orders, bulk gifting queries, or support via email, phone, WhatsApp, or Instagram."
        path="/contact"
      />

      {/* Contact Hero + Grid */}
      <section className="pt-8 sm:pt-12 pb-16 sm:pb-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="We're Here to Help"
            title="Contact Kairali Delights"
            subtitle="Questions about our W240 dry roasted cashews, order status, or family gifting packs? Send us a note or reach us directly on WhatsApp."
            className="mb-10"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Contact Form */}
            <div className="lg:col-span-7 bg-white rounded-[24px] p-5 sm:p-8 shadow-card border border-peach">
              {submittedData ? (
                <div role="status" className="py-4 space-y-5">
                  <div className="w-14 h-14 rounded-full bg-leaf-light text-leaf flex items-center justify-center">
                    <Check className="w-7 h-7" strokeWidth={2.2} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-2xl text-brown">
                      Thank you, {submittedData.name}!
                    </h2>
                    <p className="text-ink/80 mt-2 leading-relaxed">
                      Your message has been saved locally. For the fastest response from {SITE.parentCompany}, you can also send this exact message straight to our WhatsApp desk in one click.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
                    <a
                      href={buildInquiryWhatsAppHref(submittedData)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto min-h-[48px] px-6 rounded-full bg-leaf hover:bg-[#338722] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                      <span>Send Copy on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedData(null)}
                      className="w-full sm:w-auto min-h-[48px] px-6 rounded-full border-2 border-brown text-brown hover:bg-brown hover:text-cream font-display font-bold text-sm transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <h2 className="font-display font-bold text-xl text-brown">
                    Send Us a Message
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-bold uppercase tracking-[0.07em] text-brown mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={form.name}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, name: e.target.value }));
                          if (errors.name) setErrors((err) => ({ ...err, name: '' }));
                        }}
                        placeholder="Your name"
                        aria-invalid={Boolean(errors.name)}
                        className="w-full min-h-[46px] px-4 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                      />
                      {errors.name && (
                        <p role="alert" className="text-xs text-chilli mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-bold uppercase tracking-[0.07em] text-brown mb-1.5"
                      >
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, phone: e.target.value }));
                          if (errors.phone) setErrors((err) => ({ ...err, phone: '' }));
                        }}
                        placeholder="e.g. 9876543210"
                        aria-invalid={Boolean(errors.phone)}
                        className="w-full min-h-[46px] px-4 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                      />
                      {errors.phone && (
                        <p role="alert" className="text-xs text-chilli mt-1">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold uppercase tracking-[0.07em] text-brown mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.email}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, email: e.target.value }));
                        if (errors.email) setErrors((err) => ({ ...err, email: '' }));
                      }}
                      placeholder="you@example.com"
                      aria-invalid={Boolean(errors.email)}
                      className="w-full min-h-[46px] px-4 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                    />
                    {errors.email && (
                      <p role="alert" className="text-xs text-chilli mt-1">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-bold uppercase tracking-[0.07em] text-brown mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, message: e.target.value }));
                        if (errors.message) setErrors((err) => ({ ...err, message: '' }));
                      }}
                      placeholder="Tell us how we can help—flavours, pack sizes, gifting boxes, or delivery questions..."
                      aria-invalid={Boolean(errors.message)}
                      className="w-full p-4 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none resize-none"
                    />
                    {errors.message && (
                      <p role="alert" className="text-xs text-chilli mt-1">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="submit"
                      className="min-h-[48px] px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                    >
                      <Send className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Send Message</span>
                    </button>

                    <a
                      href={buildInquiryWhatsAppHref(form)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[48px] px-6 rounded-full border-2 border-brown text-brown hover:bg-brown hover:text-cream font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>
                </form>
              )}
            </div>

            {/* RIGHT: Direct Contact Cards */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {/* Brand */}
              <div className="bg-white rounded-[22px] p-5 border border-peach shadow-soft flex items-start gap-4">
                <span className="w-11 h-11 rounded-2xl bg-peach text-brown flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark">
                    Brand &amp; Maker
                  </span>
                  <p className="font-display font-bold text-lg text-brown">
                    {SITE.parentCompany}
                  </p>
                  <p className="text-xs text-ink/70 mt-0.5">
                    Makers of {SITE.brandName} &mdash; &ldquo;{SITE.tagline}&rdquo;
                  </p>
                </div>
              </div>

              {/* Email */}
              <a
                href={`mailto:${SITE.contact.email}`}
                className="bg-white rounded-[22px] p-5 border border-peach shadow-soft hover:shadow-card transition-shadow flex items-start gap-4 group"
              >
                <span className="w-11 h-11 rounded-2xl bg-gold/25 text-amber-dark flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark">
                    Email Support
                  </span>
                  <p className="font-display font-bold text-base text-brown group-hover:text-amber-dark transition-colors break-all mt-0.5">
                    {SITE.contact.email}
                  </p>
                  <p className="text-xs text-ink/65 mt-0.5">
                    Order queries, refunds &amp; partnerships
                  </p>
                </div>
              </a>

              {/* Phone & WhatsApp */}
              <div className="bg-white rounded-[22px] p-5 border border-peach shadow-soft flex items-start gap-4">
                <span className="w-11 h-11 rounded-2xl bg-leaf-light text-leaf flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark block">
                    Call / WhatsApp
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <a
                      href={`tel:+${SITE.contact.phoneIntl}`}
                      className="font-display font-bold text-base text-brown hover:text-amber-dark transition-colors"
                    >
                      {SITE.contact.phoneDisplay}
                    </a>
                    <a
                      href={buildWhatsAppLink(`Hello ${SITE.parentCompany}!`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-leaf hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.8} aria-hidden="true" />
                      <span>Chat / Order on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Instagram */}
              <a
                href={SITE.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white rounded-[22px] p-5 border border-peach shadow-soft hover:shadow-card transition-shadow flex items-start gap-4 group"
              >
                <span className="w-11 h-11 rounded-2xl bg-peach text-brown flex items-center justify-center shrink-0">
                  <Instagram className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark">
                    Instagram
                  </span>
                  <p className="font-display font-bold text-base text-brown group-hover:text-amber-dark transition-colors inline-flex items-center gap-1.5 mt-0.5">
                    <span>@{SITE.contact.instagramHandle}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
                  </p>
                  <p className="text-xs text-ink/65 mt-0.5">
                    Follow for fresh batches &amp; updates
                  </p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-16 sm:py-20 bg-white border-t border-peach/70">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Common Questions"
            title="Frequently Asked Questions"
            subtitle="Everything you want to know about W240 grade cashews, oil-free roasting, storage, ordering, and refunds."
            align="center"
            className="mb-10"
          />
          <FAQ />
        </div>
      </section>
    </>
  );
}
