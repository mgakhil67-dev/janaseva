import { getPublicSiteData } from '@/lib/public-data';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ReceiptViewer from '@/components/ReceiptViewer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Donation Receipt',
  description: 'Verified donation acknowledgement and receipt download.',
};

export default async function ReceiptPage({ searchParams }) {
  const { settings } = await getPublicSiteData();
  const params = await searchParams;

  return (
    <div className="min-h-screen bg-[#FAF8F3]">
      <div className="no-print">
        <Navbar settings={settings} />
      </div>
      <main className="px-4 py-12 sm:px-6 lg:px-8">
        <ReceiptViewer
          receiptNumber={params?.receipt || ''}
          orderId={params?.orderId || ''}
          token={params?.token || ''}
        />
      </main>
      <div className="no-print">
        <Footer settings={settings} />
      </div>
    </div>
  );
}
