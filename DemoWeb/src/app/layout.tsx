import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MAGI Decks Demo Web Experience',
  description: 'A public short-form MAGI Decks diagnostic demo for resume, portfolio, and LinkedIn reviews.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

