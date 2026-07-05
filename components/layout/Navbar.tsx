'use client';

import Link from 'next/link';
import { useAppKit, useAppKitAccount } from '@reown/appkit/react';
import { CHAIN_CONFIGS, type ChainKey } from '@/lib/wagmi-config';
import { ChainSelector, WalletButton } from '@/components/wallet/WalletButton';

interface NavbarProps {
  selectedChain: ChainKey;
  onChainChange: (chain: ChainKey) => void;
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onSaveProject: () => void;
  isSaving: boolean;
}

export function Navbar({
  selectedChain,
  onChainChange,
  projectName,
  onProjectNameChange,
  onSaveProject,
  isSaving,
}: NavbarProps) {
  return (
    <nav className="navbar">
      {/* Logo */}
      <Link href="/" style={{ textDecoration: 'none' }}>
        <div className="navbar-logo">
          <div className="logo-icon">⬡</div>
          OmniDeploy
        </div>
      </Link>

      <div style={{ width: '1px', height: '24px', background: 'var(--border-dim)', margin: '0 4px' }} />

      {/* Project Name */}
      <input
        className="input"
        value={projectName}
        onChange={(e) => onProjectNameChange(e.target.value)}
        style={{
          width: '180px', fontSize: '13px', fontWeight: 600,
          padding: '5px 10px', background: 'transparent',
          border: '1px solid transparent',
        }}
        onFocus={(e) => e.target.style.borderColor = 'var(--border-base)'}
        onBlur={(e) => e.target.style.borderColor = 'transparent'}
      />

      <div style={{ flex: 1 }} />

      {/* Chain Selector */}
      <ChainSelector selectedChain={selectedChain} onChainChange={onChainChange} />

      <div style={{ width: '1px', height: '24px', background: 'var(--border-dim)', margin: '0 4px' }} />

      {/* Save */}
      <button
        className="btn btn-secondary btn-sm"
        onClick={onSaveProject}
        disabled={isSaving}
        style={{ fontSize: '12px' }}
      >
        {isSaving ? <><div className="spinner" style={{ width: '12px', height: '12px' }} /> Saving…</> : '💾 Save'}
      </button>

      {/* Wallet */}
      <WalletButton selectedChain={selectedChain} />

      {/* Dashboard link */}
      <Link href="/dashboard" className="btn btn-ghost btn-sm" style={{ fontSize: '12px' }}>
        📁 Projects
      </Link>
    </nav>
  );
}
