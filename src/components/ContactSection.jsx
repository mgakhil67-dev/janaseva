'use client';

import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { DEFAULT_ORG_SETTINGS } from '@/constants/site';

export default function ContactSection({ settings = {} }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const orgName =
    settings?.organization_name || DEFAULT_ORG_SETTINGS.organization_name;
  const phone = settings?.phone || DEFAULT_ORG_SETTINGS.phone;
  const email = settings?.email || DEFAULT_ORG_SETTINGS.email;
  const address = settings?.address || DEFAULT_ORG_SETTINGS.address;
  const regdOffice =
    settings?.regd_office || DEFAULT_ORG_SETTINGS.regd_office;
  const visitingHours =
    settings?.visiting_hours || DEFAULT_ORG_SETTINGS.visiting_hours;
  const mapsUrl = settings?.maps_url || DEFAULT_ORG_SETTINGS.maps_url;
  const whatsappClean = (
    settings?.whatsapp_number || DEFAULT_ORG_SETTINGS.whatsapp_number
  ).replace(/[^\d]/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send message.');
      } else {
        setSent(true);
        setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      }
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-[#F2EDE2] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
            Visit &amp; Connect
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
            Get in Touch With {orgName}
          </h2>
          <p className="mt-3 text-base text-[#525B56]">
            Reach out to schedule a visit, celebrate a family milestone with our
            children, or ask about donations and volunteering.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Visit & Connect Details */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#DFD4BC] bg-white p-6 shadow-sm">
              <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                Visit &amp; Connect
              </h3>
              <ul className="mt-5 space-y-4 text-sm text-[#3F4742]">
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <div>
                    <p className="font-semibold text-[#1F2421]">Phone</p>
                    <a
                      href={`tel:${phone}`}
                      className="font-medium text-[#1B4332] hover:underline"
                    >
                      {phone}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <div>
                    <p className="font-semibold text-[#1F2421]">Email</p>
                    <a
                      href={`mailto:${email}`}
                      className="font-medium text-[#1B4332] hover:underline break-all"
                    >
                      {email}
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <div>
                    <p className="font-semibold text-[#1F2421]">
                      Ashrama Address
                    </p>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1 text-[#1B4332] hover:underline"
                    >
                      <span>{address}</span>
                    </a>
                  </div>
                </li>
                {regdOffice && (
                  <li className="flex items-start gap-3">
                    <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                    <div>
                      <p className="font-semibold text-[#1F2421]">
                        Regd. Office (Form 10AC)
                      </p>
                      <p>{regdOffice}</p>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <div>
                    <p className="font-semibold text-[#1F2421]">Visiting</p>
                    <p>{visitingHours}</p>
                  </div>
                </li>
              </ul>

              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#1B4332] bg-[#FAF8F3] px-5 py-2.5 text-sm font-semibold text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Open Location in Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <a
                  href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
                    `Hello ${orgName}, I would like to connect regarding the children.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#0F2418] transition hover:brightness-105"
                >
                  <MessageCircle className="h-4 w-4" />
                  Connect via WhatsApp
                </a>
              </div>
            </div>

            {settings?.map_embed_url && (
              <div className="overflow-hidden rounded-3xl border border-[#DFD4BC] bg-white shadow-sm">
                <iframe
                  title={`${orgName} Location Map`}
                  src={settings.map_embed_url}
                  className="h-56 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#DFD4BC] bg-white p-6 shadow-sm sm:p-8">
              {sent ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#1B4332]" />
                  <h3 className="mt-4 font-serif text-3xl font-bold text-[#1F2421]">
                    Message Received
                  </h3>
                  <p className="mt-2 text-sm text-[#525B56]">
                    Thank you for reaching out to {orgName}. Our team will get
                    back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-6 rounded-full border border-[#1B4332] px-6 py-2.5 text-sm font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                    Send Us a Message
                  </h3>
                  {error && (
                    <p
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                    >
                      {error}
                    </p>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-semibold text-[#1F2421]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Full name"
                        className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-semibold text-[#1F2421]"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        placeholder="+91 99803 59595"
                        className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-semibold text-[#1F2421]"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-subject"
                        className="block text-sm font-semibold text-[#1F2421]"
                      >
                        Subject
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={form.subject}
                        onChange={(e) =>
                          setForm({ ...form, subject: e.target.value })
                        }
                        placeholder="Campus visit / Donation inquiry"
                        className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) =>
                        setForm({ ...form, message: e.target.value })
                      }
                      placeholder="How can we assist you?"
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1B4332] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#133024] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending Message...
                      </>
                    ) : (
                      'Send Message'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
