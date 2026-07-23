import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Golden Grab Mobile Game",
  description: "A premium mobile-first gaming experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased font-sans">
      <body className="min-h-full flex flex-col bg-zinc-950 text-white">{children}</body>
    </html>
  );
}
