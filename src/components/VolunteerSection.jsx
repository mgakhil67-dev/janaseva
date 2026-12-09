'use client';

import { useState } from 'react';
import { CheckCircle2, HandHeart, Loader2 } from 'lucide-react';
import { VOLUNTEER_INTERESTS } from '@/constants/site';

export default function VolunteerSection() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    interest: VOLUNTEER_INTERESTS[0],
    availability: 'Weekends',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit application.');
      } else {
        setSubmitted(true);
        setForm({
          fullName: '',
          email: '',
          phone: '',
          interest: VOLUNTEER_INTERESTS[0],
          availability: 'Weekends',
          message: '',
        });
      }
    } catch {
      setError('Network error while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="volunteer" className="bg-[#F2EDE2] py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B4332] text-[#E9D9B3]">
            <HandHeart className="h-6 w-6" />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#C89D42]">
            Share Your Time &amp; Skills
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
            Become a Volunteer Mentor or Community Helper
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#525B56]">
            Whether you enjoy teaching mathematics, coaching sports, organizing
            health checkups, or assisting during celebrations, your presence
            brings warmth and encouragement to our 25 children.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-[#1F2421]">
            <li className="rounded-xl border border-[#DFD4BC] bg-[#FAF8F3] px-4 py-3">
              <strong>Evening Tutors:</strong> Help with school homework,
              English reading, science, and math.
            </li>
            <li className="rounded-xl border border-[#DFD4BC] bg-[#FAF8F3] px-4 py-3">
              <strong>Skill Mentors:</strong> Music, art, yoga, computers, and
              sports coaching.
            </li>
            <li className="rounded-xl border border-[#DFD4BC] bg-[#FAF8F3] px-4 py-3">
              <strong>Community Coordinators:</strong> Nutrition drives,
              festivals, and medical camps.
            </li>
          </ul>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#DFD4BC] bg-white p-6 shadow-md sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#1B4332]" />
                <h3 className="mt-4 font-serif text-3xl font-bold text-[#1F2421]">
                  Thank You for Volunteering!
                </h3>
                <p className="mt-2 text-sm text-[#525B56]">
                  Your volunteer application has been saved securely. Our
                  Ashrama coordinator will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 rounded-full border border-[#1B4332] px-6 py-2.5 text-sm font-semibold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
                >
                  Submit Another Response
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                  Volunteer Registration Form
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
                      htmlFor="vol-name"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="vol-name"
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="vol-phone"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="vol-phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="vol-email"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="vol-email"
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

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="vol-interest"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Area of Interest *
                    </label>
                    <select
                      id="vol-interest"
                      value={form.interest}
                      onChange={(e) =>
                        setForm({ ...form, interest: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    >
                      {VOLUNTEER_INTERESTS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="vol-availability"
                      className="block text-sm font-semibold text-[#1F2421]"
                    >
                      Availability *
                    </label>
                    <select
                      id="vol-availability"
                      value={form.availability}
                      onChange={(e) =>
                        setForm({ ...form, availability: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#DCD4C0] bg-[#FAF8F3] px-4 py-2.5 text-sm focus:border-[#1B4332] focus:bg-white focus:outline-none"
                    >
                      <option value="Weekends">Weekends</option>
                      <option value="Weekday Evenings">Weekday Evenings</option>
                      <option value="Flexible / Monthly">
                        Flexible / Monthly
                      </option>
                      <option value="Special Events Only">
                        Special Events Only
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="vol-message"
                    className="block text-sm font-semibold text-[#1F2421]"
                  >
                    Message / Experience (Optional)
                  </label>
                  <textarea
                    id="vol-message"
                    rows={3}
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Tell us how you would like to help..."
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
                      Submitting Application...
                    </>
                  ) : (
                    'Register as Volunteer'
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
