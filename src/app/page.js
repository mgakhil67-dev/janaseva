import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import OurChildrenSection from '@/components/OurChildrenSection';
import DonationFlow from '@/components/DonationFlow';
import ImpactSection from '@/components/ImpactSection';
import ActivitiesSection from '@/components/ActivitiesSection';
import GallerySection from '@/components/GallerySection';
import VolunteerSection from '@/components/VolunteerSection';
import TransparencySection from '@/components/TransparencySection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import FloatingDonateButton from '@/components/FloatingDonateButton';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { settings, campaigns, gallery, documents, impactStats } =
    await getPublicSiteData();

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <HeroSection settings={settings} />
        <AboutSection settings={settings} />
        <OurChildrenSection />
        <DonationFlow campaigns={campaigns} settings={settings} />
        <ImpactSection impactStats={impactStats} />
        <ActivitiesSection />
        <GallerySection items={gallery} />
        <VolunteerSection />
        <TransparencySection documents={documents} settings={settings} />
        <ContactSection settings={settings} />
      </main>
      <Footer settings={settings} />
      <FloatingDonateButton />
    </div>
  );
}
