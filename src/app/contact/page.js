import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description:
    'Contact Janaseva Ashrama for campus visits, meal sponsorships, volunteering, and donor inquiries.',
};

export default async function ContactPage() {
  const { settings } = await getPublicSiteData();
  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <ContactSection settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
