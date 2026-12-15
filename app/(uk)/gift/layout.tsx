import { JetBrains_Mono } from 'next/font/google';
import './gift.css';

// Small labels of the campaign pages; loaded only under /gift.
const mono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  weight: ['500', '600'],
  variable: '--font-gift-mono',
  display: 'swap',
});

export default function GiftLayout({ children }: { children: React.ReactNode }) {
  return <div className={mono.variable}>{children}</div>;
}
