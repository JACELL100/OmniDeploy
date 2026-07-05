'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CHAIN_CONFIGS } from '@/lib/wagmi-config';

const FEATURES = [
  {
    icon: '⚡',
    title: 'Multi-Chain Deploy',
    desc: 'Deploy to Ethereum Sepolia, Monad Testnet, Polygon Amoy, Arbitrum Sepolia & Solana Devnet.',
  },
  {
    icon: '🧠',
    title: 'Smart Compiler',
    desc: 'Server-side Solidity compilation via solc with ABI & bytecode output. Rust/Anchor support for Solana.',
  },
  {
    icon: '🦊',
    title: 'Wallet Integration',
    desc: 'Connect MetaMask or any WalletConnect wallet for EVM chains. Phantom for Solana.',
  },
  {
    icon: '📁',
    title: 'Project Manager',
    desc: 'Save and load your projects from the cloud. Multi-file workspace with tabbed editing.',
  },
  {
    icon: '🖥️',
    title: 'VS Code Editor',
    desc: 'Monaco editor with Solidity & Rust syntax highlighting — the same engine powering VS Code.',
  },
  {
    icon: '📋',
    title: 'Deployment History',
    desc: 'Track every deployment. View contract addresses, tx hashes & block explorer links.',
  },
];

const CHAIN_PILLS = [
  { key: 'sepolia',        label: 'Ethereum Sepolia', color: '#627EEA' },
  { key: 'monad',          label: 'Monad Testnet',    color: '#836EF9' },
  { key: 'polygonAmoy',    label: 'Polygon Amoy',     color: '#8247E5' },
  { key: 'arbitrumSepolia',label: 'Arbitrum Sepolia', color: '#28A0F0' },
  { key: 'solana',         label: 'Solana Devnet',    color: '#9945FF' },
];

export default function LandingPage() {
  return (
    <main className="landing-hero">
      {/* Background */}
      <div className="landing-bg" />
      <div className="landing-grid" />

      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0,
        height: '56px', display: 'flex', alignItems: 'center',
        padding: '0 24px', gap: '12px',
        background: 'rgba(5,5,15,0.8)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(99,102,241,0.12)',
        zIndex: 100,
      }}>
        <div className="navbar-logo">
          <div className="logo-icon">⬡</div>
          OmniDeploy
        </div>
        <div style={{ flex: 1 }} />
        <Link href="/ide" className="btn btn-primary btn-sm">
          Open IDE →
        </Link>
      </nav>

      {/* Hero */}
      <div style={{ position: 'relative', zIndex: 1, marginTop: '56px' }}>
        <div className="badge badge-purple" style={{ marginBottom: '24px', fontSize: '12px' }}>
          🚀 Multi-Chain Smart Contract IDE — Now in Beta
        </div>

        <h1 className="landing-title">
          One IDE for{' '}
          <span className="gradient-text">Every Chain</span>
        </h1>

        <p className="landing-subtitle">
          Write, compile, and deploy Solidity &amp; Rust smart contracts to any blockchain —
          no more switching between Remix and Solana Playground.
        </p>

        {/* Chain pills */}
        <div className="landing-chains">
          {CHAIN_PILLS.map((chain) => (
            <div
              key={chain.key}
              className="chain-pill"
              style={{
                color: chain.color,
                borderColor: `${chain.color}40`,
                background: `${chain.color}15`,
              }}
            >
              <div className="chain-dot" style={{ background: chain.color }} />
              {chain.label}
            </div>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/ide" className="btn btn-primary btn-lg" style={{ fontSize: '16px', padding: '14px 32px' }}>
            ⚡ Launch IDE
          </Link>
          <Link href="/dashboard" className="btn btn-secondary btn-lg" style={{ fontSize: '16px', padding: '14px 32px' }}>
            📁 My Projects
          </Link>
        </div>

        {/* IDE Preview Mockup */}
        <div style={{
          marginTop: '60px',
          width: '100%',
          maxWidth: '900px',
          height: '340px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-base)',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 20px 80px rgba(0,0,0,0.6), 0 0 40px rgba(99,102,241,0.15)',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Mock titlebar */}
          <div style={{
            height: '36px', background: 'var(--bg-elevated)',
            borderBottom: '1px solid var(--border-dim)',
            display: 'flex', alignItems: 'center', padding: '0 14px', gap: '6px',
          }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
            <span style={{ marginLeft: '12px', fontSize: '12px', color: 'var(--text-muted)' }}>
              OmniDeploy IDE — Contract.sol
            </span>
          </div>
          {/* Mock editor */}
          <div style={{ display: 'flex', flex: 1 }}>
            {/* Sidebar */}
            <div style={{ width: '140px', background: 'var(--bg-surface)', borderRight: '1px solid var(--border-dim)', padding: '8px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '4px 6px', marginBottom: '6px' }}>Explorer</div>
              {['📄 Contract.sol', '📄 Token.sol', '📝 README.md'].map((f, i) => (
                <div key={i} style={{
                  padding: '4px 8px', fontSize: '12px', borderRadius: '4px',
                  color: i === 0 ? 'var(--accent-purple)' : 'var(--text-muted)',
                  background: i === 0 ? 'rgba(99,102,241,0.1)' : 'transparent',
                  marginBottom: '2px',
                }}>{f}</div>
              ))}
            </div>
            {/* Code */}
            <div style={{ flex: 1, padding: '14px', fontFamily: 'var(--font-mono)', fontSize: '12px', lineHeight: '1.7', overflow: 'hidden' }}>
              <div><span style={{ color: '#7c3aed' }}>pragma</span> <span style={{ color: '#06b6d4' }}>solidity</span> <span style={{ color: '#10b981' }}>^0.8.24;</span></div>
              <div style={{ marginTop: '8px' }}><span style={{ color: '#7c3aed' }}>contract</span> <span style={{ color: '#f59e0b' }}>MyToken</span> {'{'}</div>
              <div style={{ paddingLeft: '20px' }}><span style={{ color: '#6366f1' }}>string</span> <span style={{ color: '#a0a0c8' }}>public</span> name = <span style={{ color: '#10b981' }}>&quot;OmniToken&quot;</span>;</div>
              <div style={{ paddingLeft: '20px', marginTop: '6px' }}><span style={{ color: '#6366f1' }}>uint256</span> <span style={{ color: '#a0a0c8' }}>public</span> totalSupply;</div>
              <div style={{ paddingLeft: '20px', marginTop: '6px', color: 'var(--text-muted)' }}>{'// ...'}</div>
              <div>{'}'}</div>
            </div>
            {/* Right panel */}
            <div style={{ width: '180px', background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-dim)', padding: '10px' }}>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Deploy</div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>Network</div>
              <div style={{ padding: '5px 8px', background: 'var(--bg-elevated)', border: '1px solid var(--border-base)', borderRadius: '6px', fontSize: '11px', color: '#836EF9', marginBottom: '10px' }}>
                ● Monad Testnet
              </div>
              <div style={{ padding: '7px', background: 'var(--grad-brand)', borderRadius: '6px', fontSize: '11px', fontWeight: '700', color: '#fff', textAlign: 'center', cursor: 'pointer' }}>
                ⚡ Deploy
              </div>
              <div style={{ marginTop: '10px', fontSize: '10px', color: 'var(--accent-green)' }}>✓ Compiled successfully</div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="landing-features">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card animate-fade-in">
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '80px', color: 'var(--text-muted)', fontSize: '13px' }}>
          Built with Next.js · FastAPI · Supabase · wagmi · Monaco Editor
        </div>
      </div>
    </main>
  );
}
