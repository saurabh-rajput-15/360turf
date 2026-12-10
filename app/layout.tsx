import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'The Arcade – Turf, Courts and Gear',
  description: 'Sports venue booking platform for box cricket turf, badminton hall, pickleball court, and bowling machine with live slot holds, equipment rentals, match passes, and academy coaching.',
  openGraph: {
    title: 'The Arcade – Turf, Courts and Gear',
    description: 'Sports venue booking platform for box cricket turf, badminton hall, pickleball court, and bowling machine with live slot holds, equipment rentals, match passes, and academy coaching.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Arcade – Turf, Courts and Gear',
    description: 'Sports venue booking platform for box cricket turf, badminton hall, pickleball court, and bowling machine with live slot holds, equipment rentals, match passes, and academy coaching.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
