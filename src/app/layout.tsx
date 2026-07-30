import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golden Grab Mobile Game",
  description: "A premium mobile-first gaming experience",
};

import type { Viewport } from 'next';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-[100dvh] antialiased font-sans">
      <body className="min-h-[100dvh] flex flex-col bg-zinc-950 text-white touch-manipulation">{children}</body>
    </html>
  );
}
