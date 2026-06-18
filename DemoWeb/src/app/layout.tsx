import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MAGI Decks — The Audit.',
  description: 'Stop guessing why you got rejected. Run the objective diagnostic for your resume, portfolio, or LinkedIn.',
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

