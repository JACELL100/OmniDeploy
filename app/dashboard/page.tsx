'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAppKitAccount } from '@reown/appkit/react';
import { CHAIN_CONFIGS } from '@/lib/wagmi-config';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

interface Project {
  id: string;
  name: string;
  chain: string;
  language: string;
  user_wallet: string;
  created_at: string;
  updated_at: string;
}

interface Deployment {
  id: string;
  contract_name: string;
  contract_address: string;
  tx_hash: string;
  chain: string;
  chain_id: number;
  deployed_at: string;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function DashboardPage() {
  const { address, isConnected } = useAppKitAccount();
  const [projects, setProjects]       = useState<Project[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading]         = useState(true);
  const [activeTab, setActiveTab]     = useState<'projects' | 'deployments'>('projects');

  useEffect(() => {
    if (!address) { setLoading(false); return; }
    Promise.all([
      fetch(`${BACKEND_URL}/api/projects/user/${address}`).then(r => r.json()).catch(() => ({ projects: [] })),
      fetch(`${BACKEND_URL}/api/deployments/user/${address}`).then(r => r.json()).catch(() => ({ deployments: [] })),
    ]).then(([pData, dData]) => {
      setProjects(pData.projects || []);
      setDeployments(dData.deployments || []);
      setLoading(false);
    });
  }, [address]);

  async function deleteProject(id: string) {
    await fetch(`${BACKEND_URL}/api/projects/${id}`, { method: 'DELETE' });
    setProjects(prev => prev.filter(p => p.id !== id));
  }

  const chainColor = (chainName: string) => {
    const entry = Object.values(CHAIN_CONFIGS).find(c => c.name.toLowerCase().includes(chainName.toLowerCase()));
    return entry?.color || '#6366f1';
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Navbar */}
      <nav style={{
        height: '56px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-dim)',
        display: 'flex', alignItems: 'center', padding: '0 24px', gap: '12px', position: 'sticky', top: 0, zIndex: 100,
      }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <div className="navbar-logo">
            <div className="logo-icon">⬡</div>
            OmniDeploy
          </div>
        </Link>
        <div style={{ flex: 1 }} />
        <Link href="/ide" className="btn btn-primary btn-sm">⚡ Open IDE</Link>
      </nav>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '32px 24px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
            {isConnected ? '📁 My Projects' : '📁 Dashboard'}
          </h1>
          {isConnected && address ? (
            <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>
              Wallet: {address.slice(0, 12)}…{address.slice(-8)}
            </p>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>Connect your wallet to view your projects and deployments.</p>
          )}
        </div>

        {!isConnected && (
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-base)',
            borderRadius: '12px', padding: '40px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔌</div>
            <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Connect your wallet</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Connect MetaMask or WalletConnect to view your saved projects.</p>
            <Link href="/ide" className="btn btn-primary">⚡ Go to IDE</Link>
          </div>
        )}

        {isConnected && (
          <>
            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid var(--border-dim)', marginBottom: '24px' }}>
              {(['projects', 'deployments'] as const).map(tab => (
                <div
                  key={tab}
                  className={`panel-tab${activeTab === tab ? ' active' : ''}`}
                  style={{ fontSize: '13px', padding: '10px 20px', cursor: 'pointer' }}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab === 'projects' ? `📁 Projects (${projects.length})` : `🚀 Deployments (${deployments.length})`}
                </div>
              ))}
            </div>

            {loading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '60px', gap: '12px', color: 'var(--text-muted)' }}>
                <div className="spinner" /> Loading…
              </div>
            ) : activeTab === 'projects' ? (
              <>
                {projects.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>📄</div>
                    <p>No projects yet. Create one in the IDE!</p>
                    <Link href="/ide" className="btn btn-primary" style={{ marginTop: '16px' }}>⚡ Start Coding</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                    {projects.map(p => (
                      <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                          <div style={{ fontSize: '24px' }}>{p.language === 'rust' ? '🦀' : '📄'}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {p.name}
                            </div>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <span className="badge badge-purple" style={{ fontSize: '10px' }}>{p.language}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: chainColor(p.chain) }} />
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.chain}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Updated {timeAgo(p.updated_at)}
                        </div>
                        <div style={{ display: 'flex', gap: '6px', marginTop: 'auto' }}>
                          <Link href="/ide" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: '12px' }}>
                            Open →
                          </Link>
                          <button
                            className="btn btn-danger btn-sm"
                            style={{ fontSize: '12px' }}
                            onClick={() => deleteProject(p.id)}
                          >
                            🗑
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {deployments.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                    <div style={{ fontSize: '40px', marginBottom: '12px' }}>🚀</div>
                    <p>No deployments yet. Deploy a contract from the IDE!</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {deployments.map(d => {
                      const explorerBase = Object.values(CHAIN_CONFIGS).find(c => c.id === d.chain_id)?.explorer || '';
                      return (
                        <div key={d.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                              <div className="status-dot connected" />
                              <span style={{ fontWeight: 700, fontSize: '14px' }}>{d.contract_name}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginLeft: 'auto' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: chainColor(d.chain) }} />
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{d.chain}</span>
                              </div>
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#c084fc', marginBottom: '4px' }}>
                              {d.contract_address}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {timeAgo(d.deployed_at)}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              className="btn btn-ghost btn-sm"
                              style={{ fontSize: '11px' }}
                              onClick={() => navigator.clipboard.writeText(d.contract_address)}
                            >
                              📋
                            </button>
                            {explorerBase && (
                              <a
                                href={`${explorerBase}/address/${d.contract_address}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-secondary btn-sm"
                                style={{ fontSize: '11px' }}
                              >
                                🔍 View
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
