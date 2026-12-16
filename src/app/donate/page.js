import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import DonationFlow from '@/components/DonationFlow';
import ImpactSection from '@/components/ImpactSection';
import TransparencySection from '@/components/TransparencySection';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Donate Online',
  description:
    'Support 25 children at Janaseva Ashrama through secure UPI, Google Pay, PhonePe, Cards, or Net Banking via Razorpay.',
};

export default async function DonatePage() {
  const { settings, campaigns, documents, impactStats } =
    await getPublicSiteData();

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <DonationFlow campaigns={campaigns} settings={settings} />
        <ImpactSection impactStats={impactStats} />
        <TransparencySection documents={documents} settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
