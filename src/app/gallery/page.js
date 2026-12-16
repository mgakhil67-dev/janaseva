import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import GallerySection from '@/components/GallerySection';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Photo Gallery',
  description:
    'Explore moments of learning, meals, sports, celebrations, and community life at Janaseva Ashrama.',
};

export default async function GalleryPage() {
  const { settings, gallery } = await getPublicSiteData();
  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <Navbar settings={settings} />
      <main>
        <GallerySection items={gallery} />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
