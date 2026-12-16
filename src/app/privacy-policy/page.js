import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Privacy Policy',
};

export default async function PrivacyPolicyPage() {
  const { settings } = await getPublicSiteData();
  const orgName = settings?.organization_name || 'Janaseva Ashrama';

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#DFD4BC] bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-serif text-4xl font-bold text-[#1B4332]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#525B56]">
            Effective Date: {new Date().getFullYear()} &bull; {orgName}
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3F4742]">
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                1. Information We Collect
              </h2>
              <p className="mt-2">
                When you donate, register as a volunteer, or submit a contact
                inquiry, we collect the details you voluntarily provide such as
                your full name, email address, phone number, donation amount,
                and optional message. We never collect or store UPI PINs, card
                numbers, CVV codes, or net-banking passwords; all payment
                credentials are processed exclusively by Razorpay.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                2. Child Privacy &amp; Safeguarding
              </h2>
              <p className="mt-2">
                {orgName} strictly safeguards the identity, privacy, and dignity
                of the 25 children in our care. We do not publish individual
                children’s full names, personal histories, school details, or
                unconsented identifying photographs on this website.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                3. Data Protection &amp; Access Control
              </h2>
              <p className="mt-2">
                Donor records, volunteer applications, and contact messages are
                protected with PostgreSQL Row Level Security and are accessible
                only to authorized organization administrators. We never sell,
                rent, or trade donor contact information.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                4. Contact for Privacy Requests
              </h2>
              <p className="mt-2">
                For corrections or data inquiries, please write to{' '}
                <strong>{settings?.email}</strong>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
