import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Donation & Refund Policy',
};

export default async function RefundPolicyPage() {
  const { settings } = await getPublicSiteData();
  const orgName = settings?.organization_name || 'Janaseva Ashrama';

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#DFD4BC] bg-white p-8 shadow-sm sm:p-12">
          <h1 className="font-serif text-4xl font-bold text-[#1B4332]">
            Donation &amp; Refund Policy
          </h1>
          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#3F4742]">
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                1. Finality of Donations
              </h2>
              <p className="mt-2">
                Contributions made to {orgName} are immediately allocated toward
                food, schooling, healthcare, and daily care of the 25 children.
                Accordingly, donations once verified are generally non-refundable.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                2. Duplicate or Erroneous Transactions
              </h2>
              <p className="mt-2">
                If an accidental duplicate transaction occurs or an incorrect
                amount is debited due to a technical error, please write to{' '}
                <strong>{settings?.email}</strong> within 7 days of the
                transaction with your Razorpay Payment ID, Receipt Reference,
                and date. Verified erroneous or duplicate charges will be
                refunded to the original payment method within 7–10 business
                days.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-bold text-[#1F2421]">
                3. Failed or Cancelled Payments
              </h2>
              <p className="mt-2">
                Failed or cancelled checkout attempts are never marked as
                successful. If funds were debited by your bank during a failed
                attempt, banks/Razorpay automatically reverse the amount per
                standard settlement timelines.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
