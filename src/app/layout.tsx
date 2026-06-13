import type { Metadata } from 'next';
import { Inter, Fraunces } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
  weight: ['400', '500', '600', '700', '900'],
});

export const metadata: Metadata = {
  title: {
    default: process.env.NEXT_PUBLIC_RANCHO_NOMBRE || 'Rancho La Esperanza',
    template: `%s | ${process.env.NEXT_PUBLIC_RANCHO_NOMBRE || 'Rancho La Esperanza'}`,
  },
  description: 'Genética bovina premium en México — transferencia embrionaria, razas de élite y pie de cría certificado.',
  icons: { icon: '/logo.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
