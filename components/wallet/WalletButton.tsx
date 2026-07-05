'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppKit, useAppKitAccount } from '@reown/appkit/react';
import { CHAIN_CONFIGS, type ChainKey } from '@/lib/wagmi-config';

const CHAIN_KEYS = Object.keys(CHAIN_CONFIGS) as ChainKey[];

/* ── Chain Selector ──────────────────────────────────────────────────────── */
interface ChainSelectorProps {
  selectedChain: ChainKey;
  onChainChange: (chain: ChainKey) => void;
}

export function ChainSelector({ selectedChain, onChainChange }: ChainSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const chain = CHAIN_CONFIGS[selectedChain];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="chain-selector" onClick={() => setOpen(!open)}>
      <div className="chain-dot" style={{ background: chain.color }} />
      <span style={{ fontSize: '13px', fontWeight: 600 }}>{chain.name}</span>
      <span style={{ color: 'var(--text-muted)', fontSize: '11px', marginLeft: '2px' }}>▾</span>

      {open && (
        <div className="chain-dropdown animate-fade-in">
          {CHAIN_KEYS.map((key) => {
            const c = CHAIN_CONFIGS[key];
            return (
              <div
                key={key}
                className={`chain-option${key === selectedChain ? ' selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChainChange(key);
                  setOpen(false);
                }}
              >
                <div className="chain-dot" style={{ background: c.color }} />
                <div style={{ flex: 1 }}>
                  <div className="chain-option-name">{c.name}</div>
                  <div className="chain-option-type">
                    {c.type === 'evm' ? `EVM · ${c.symbol}` : 'Solana · SOL'}
                  </div>
                </div>
                {key === selectedChain && (
                  <span style={{ color: 'var(--accent-purple)', fontSize: '12px' }}>✓</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── Wallet Button ───────────────────────────────────────────────────────── */
interface WalletButtonProps {
  selectedChain: ChainKey;
}

export function WalletButton({ selectedChain }: WalletButtonProps) {
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();

  const shortAddr = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : '';

  if (isConnected && address) {
    return (
      <button
        style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '6px 12px',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: '8px',
          fontSize: '13px', fontWeight: 600,
          color: 'var(--accent-green)',
          cursor: 'pointer',
          fontFamily: 'var(--font-sans)',
        }}
        onClick={() => open()}
      >
        <div className="status-dot connected" />
        {shortAddr}
      </button>
    );
  }

  return (
    <button className="btn btn-primary btn-sm" onClick={() => open()}>
      🔗 Connect Wallet
    </button>
  );
}
