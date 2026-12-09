'use client';

import { FileCheck2, FileText, LockKeyhole, ShieldCheck } from 'lucide-react';

export default function TransparencySection({ documents = [], settings = {} }) {
  return (
    <section id="transparency" className="bg-[#FAF8F3] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#C89D42]">
            Transparency &amp; Trust
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold text-[#1F2421] sm:text-4xl">
            Accountability in Every Rupee Contributed
          </h2>
          <p className="mt-3 text-base text-[#525B56]">
            We believe trust is earned through clear reporting, verified payment
            records, and honest disclosures.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm">
            <ShieldCheck className="h-6 w-6 text-[#1B4332]" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
              How Donations Are Used
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
              Contributions are directed toward nutritious meals, school tuition
              and books, clothing, medical checkups, and maintaining a safe,
              hygienic home for our 25 children.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm">
            <LockKeyhole className="h-6 w-6 text-[#1B4332]" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
              Server-Verified Accountability
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
              Every online transaction is verified cryptographically on the
              server with Razorpay before a receipt is issued. Impact counters
              are computed directly from verified records.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E5DEC9] bg-white p-6 shadow-sm">
            <FileCheck2 className="h-6 w-6 text-[#1B4332]" />
            <h3 className="mt-4 font-serif text-2xl font-bold text-[#1F2421]">
              Honest Tax &amp; Registration Policy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#525B56]">
              {settings?.tax_exemption_enabled &&
              settings?.tax_exemption_details
                ? settings.tax_exemption_details
                : 'We never display unverified tax-exemption claims. Ordinary donation acknowledgement receipts are issued immediately, and official registration or 80G records appear below only once verified and uploaded by the organization.'}
            </p>
          </div>
        </div>

        {/* Verified Documents Uploaded by Admin */}
        <div className="mt-10 rounded-3xl border border-[#E2DACB] bg-[#F2EDE2] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-serif text-2xl font-bold text-[#1F2421]">
                Verified Registration &amp; Financial Documents
              </h3>
              <p className="text-sm text-[#525B56]">
                Official records published directly by organization
                administrators.
              </p>
            </div>
          </div>

          {documents.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-[#CFC4AC] bg-[#FAF8F3] p-6 text-center text-sm text-[#525B56]">
              No registration certificates or annual financial reports have been
              uploaded yet. Verified documents uploaded via the Admin Dashboard
              will appear here automatically.
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {documents.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 rounded-2xl border border-[#DFD4BC] bg-white p-4 transition hover:border-[#1B4332] hover:shadow-sm"
                >
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#1B4332]" />
                  <div>
                    <p className="font-semibold text-[#1F2421]">{doc.title}</p>
                    <p className="mt-0.5 text-xs uppercase tracking-wider text-[#C89D42]">
                      {doc.document_type.replace('_', ' ')}
                      {doc.published_year ? ` • ${doc.published_year}` : ''}
                    </p>
                    {doc.description && (
                      <p className="mt-1 text-xs text-[#525B56]">
                        {doc.description}
                      </p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
