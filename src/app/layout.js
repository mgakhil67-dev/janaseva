import Script from 'next/script';
import './globals.css';

export const metadata = {
  title: {
    default: 'JANASEVA | Janaseva Ashrama — Supporting 25 Children',
    template: '%s | JANASEVA — Janaseva Ashrama',
  },
  description:
    'Janaseva Ashrama is a community-supported home in Bangalore nurturing 25 children with nutritious meals, quality education, safe shelter, and healthcare.',
  keywords: [
    'Janaseva',
    'Janaseva Ashrama',
    'children home Bangalore',
    'support child education India',
    'annadana meal donation',
  ],
  openGraph: {
    title: 'JANASEVA — Janaseva Ashrama',
    description:
      '25 Children. One Family. A Brighter Future. Support education, nutritious meals, healthcare, and a safe home.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF8F3] text-[#1F2421] selection:bg-[#1B4332] selection:text-white">
        {children}
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
