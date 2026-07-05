import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/providers/Providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'OmniDeploy IDE — Multi-Chain Smart Contract IDE',
  description:
    'Write, compile, and deploy Solidity & Rust smart contracts to Ethereum Sepolia, Monad, Polygon, Arbitrum, and Solana from one unified IDE.',
  keywords: [
    'smart contract', 'IDE', 'Solidity', 'Ethereum', 'Solana',
    'Monad', 'Polygon', 'Arbitrum', 'blockchain', 'deploy', 'Remix IDE',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
