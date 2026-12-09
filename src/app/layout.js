import Script from 'next/script';
import './globals.css';

export const metadata = {
  title: {
    default: 'Ashrama Care | Supporting 25 Children With Dignity & Education',
    template: '%s | Ashrama Care',
  },
  description:
    'Ashrama Care is a community-supported home nurturing 25 children with nutritious meals, quality education, safe shelter, and healthcare. Donate transparently today.',
  keywords: [
    'Ashrama Care',
    'children home donation',
    'support child education India',
    'annadana meal donation',
    'transparent charity platform',
  ],
  openGraph: {
    title: 'Ashrama Care — Every Child Deserves a Better Tomorrow',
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
