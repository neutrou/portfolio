import { Inter } from 'next/font/google';
import { ReactNode } from 'react';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F172A',
};

export const metadata = {
  title: 'Victor Algranti',
  description: 'My portfolio is currently being rebranded. The website is temporarily unavailable. Stay connected on GitHub and LinkedIn.',
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`h-screen w-screen ${inter.className} no-scrollbar`}>
      <body className="size-full flex bg-background p-4 sm:p-10">
        {children}
      </body>
    </html>
  );
}
