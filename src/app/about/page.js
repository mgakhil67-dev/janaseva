import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import AboutSection from '@/components/AboutSection';
import OurChildrenSection from '@/components/OurChildrenSection';
import TransparencySection from '@/components/TransparencySection';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us',
  description:
    'Learn about Janaseva Ashrama, our mission, facilities, child safeguarding commitment, and verified transparency records.',
};

export default async function AboutPage() {
  const { settings, documents } = await getPublicSiteData();
  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <AboutSection settings={settings} />
        <OurChildrenSection />
        <TransparencySection documents={documents} settings={settings} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
