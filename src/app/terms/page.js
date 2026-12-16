import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Terms & Conditions',
};

export default async function TermsPage() {
  const { settings } = await getPublicSiteData();
  const orgName = settings?.organization_name || 'Janaseva Ashrama';

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#DFD4BC] bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-serif text-4xl font-bold text-[#1B4332]">
            Terms &amp; Conditions
          </h1>
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3F4742]">
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                1. Purpose of Platform
              </h2>
              <p className="mt-2">
                This website is operated by {orgName} to share verified updates
                about our residential care for 25 children, facilitate voluntary
                donations through Razorpay, and coordinate community
                volunteers.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                2. Voluntary Contributions &amp; Receipts
              </h2>
              <p className="mt-2">
                All donations are voluntary. Official digital acknowledgement
                receipts are issued only after server-side cryptographic
                verification with Razorpay. Tax-exemption certificates are
                issued solely if and when the organization holds valid,
                published registration eligibility.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                3. Campus Visits &amp; Volunteering
              </h2>
              <p className="mt-2">
                All campus visits and volunteer engagements are subject to prior
                coordination and child safeguarding guidelines.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
