import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import VolunteerSection from '@/components/VolunteerSection';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Volunteer',
  description:
    'Register as a volunteer mentor, tutor, or community supporter with Janaseva Ashrama.',
};

export default async function VolunteerPage() {
  const { settings } = await getPublicSiteData();
  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <VolunteerSection />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
