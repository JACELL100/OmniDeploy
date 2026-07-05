import { WagmiAdapter } from '@reown/appkit-adapter-wagmi';
import { QueryClient } from '@tanstack/react-query';
import { sepolia, polygonAmoy, arbitrumSepolia } from '@reown/appkit/networks';
import type { AppKitNetwork } from '@reown/appkit/networks';

// ── Monad Testnet (custom chain) ───────────────────────────────────────────
const monadTestnet: AppKitNetwork = {
  id: 10143,
  name: 'Monad Testnet',
  nativeCurrency: { name: 'MON', symbol: 'MON', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://testnet-rpc.monad.xyz'] },
  },
  blockExplorers: {
    default: { name: 'MonadScan', url: 'https://monad-testnet.socialscan.io' },
  },
  testnet: true,
};

// ── Public config ──────────────────────────────────────────────────────────
export const projectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'demo-project-id';

export const networks: [AppKitNetwork, ...AppKitNetwork[]] = [
  sepolia,
  monadTestnet,
  polygonAmoy,
  arbitrumSepolia,
];

export const queryClient = new QueryClient();

export const wagmiAdapter = new WagmiAdapter({
  projectId,
  networks,
});

// ── Chain metadata used throughout the UI ─────────────────────────────────
export const CHAIN_CONFIGS = {
  sepolia: {
    id: 11155111,
    name: 'Ethereum Sepolia',
    symbol: 'ETH',
    color: '#627EEA',
    explorer: 'https://sepolia.etherscan.io',
    rpc: 'https://rpc.sepolia.org',
    type: 'evm' as const,
    faucet: 'https://sepoliafaucet.com',
  },
  monad: {
    id: 10143,
    name: 'Monad Testnet',
    symbol: 'MON',
    color: '#836EF9',
    explorer: 'https://monad-testnet.socialscan.io',
    rpc: 'https://testnet-rpc.monad.xyz',
    type: 'evm' as const,
    faucet: 'https://faucet.monad.xyz',
  },
  polygonAmoy: {
    id: 80002,
    name: 'Polygon Amoy',
    symbol: 'MATIC',
    color: '#8247E5',
    explorer: 'https://amoy.polygonscan.com',
    rpc: 'https://rpc-amoy.polygon.technology',
    type: 'evm' as const,
    faucet: 'https://faucet.polygon.technology',
  },
  arbitrumSepolia: {
    id: 421614,
    name: 'Arbitrum Sepolia',
    symbol: 'ETH',
    color: '#28A0F0',
    explorer: 'https://sepolia.arbiscan.io',
    rpc: 'https://sepolia-rollup.arbitrum.io/rpc',
    type: 'evm' as const,
    faucet: 'https://faucet.arbitrum.io',
  },
  solana: {
    id: 0,
    name: 'Solana Devnet',
    symbol: 'SOL',
    color: '#9945FF',
    explorer: 'https://explorer.solana.com/?cluster=devnet',
    rpc: 'https://api.devnet.solana.com',
    type: 'solana' as const,
    faucet: 'https://faucet.solana.com',
  },
} as const;

export type ChainKey = keyof typeof CHAIN_CONFIGS;
