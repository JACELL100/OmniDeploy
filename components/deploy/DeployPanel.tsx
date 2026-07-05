'use client';

import { useState } from 'react';
import { useAppKitAccount } from '@reown/appkit/react';
import { useWalletClient, usePublicClient } from 'wagmi';
import { CHAIN_CONFIGS, type ChainKey } from '@/lib/wagmi-config';
import type { TerminalLine } from '@/components/layout/Terminal';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

interface CompileResult {
  contractName: string;
  abi: any[];
  bytecode: string;
  deployedBytecode: string;
}

interface DeployedContract {
  address: string;
  txHash: string;
  contractName: string;
  chain: string;
  timestamp: string;
}

interface DeployPanelProps {
  compileResults: CompileResult[];
  chain: ChainKey;
  onLog: (line: TerminalLine) => void;
}

export function DeployPanel({ compileResults, chain, onLog }: DeployPanelProps) {
  const { address, isConnected } = useAppKitAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const chainCfg = CHAIN_CONFIGS[chain];

  const [deploying, setDeploying] = useState(false);
  const [selectedContract, setSelectedContract] = useState(0);
  const [deployed, setDeployed] = useState<DeployedContract[]>([]);
  const [constructorArgs, setConstructorArgs] = useState('');

  async function handleDeploy() {
    if (!isConnected || !address) {
      onLog({ type: 'error', text: 'Connect your wallet first!' });
      return;
    }
    if (chainCfg.type === 'solana') {
      onLog({ type: 'warning', text: 'Solana deployment: Use Phantom wallet and Solana CLI. Browser-side Solana program deployment coming in Phase 2.' });
      onLog({ type: 'info',    text: 'Your Rust/Anchor code is ready. Run: anchor deploy --provider.cluster devnet' });
      return;
    }
    if (!compileResults.length) {
      onLog({ type: 'error', text: 'Compile your contract first!' });
      return;
    }
    if (!walletClient || !publicClient) {
      onLog({ type: 'error', text: 'Wallet client not ready. Reconnect wallet.' });
      return;
    }

    const result = compileResults[selectedContract];
    setDeploying(true);
    const ts = new Date().toLocaleTimeString();
    onLog({ type: 'command', text: `Deploying ${result.contractName} to ${chainCfg.name}…`, timestamp: ts });

    try {
      // Parse constructor args
      let args: any[] = [];
      if (constructorArgs.trim()) {
        try { args = JSON.parse(`[${constructorArgs}]`); } catch {
          onLog({ type: 'warning', text: 'Could not parse constructor args as JSON — deploying without args.' });
        }
      }

      // Deploy via wagmi walletClient
      const hash = await walletClient.deployContract({
        abi: result.abi,
        bytecode: result.bytecode as `0x${string}`,
        args,
        account: address as `0x${string}`,
      });

      onLog({ type: 'info', text: `Transaction sent: ${hash}`, timestamp: new Date().toLocaleTimeString() });
      onLog({ type: 'info', text: 'Waiting for confirmation…' });

      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      const contractAddress = receipt.contractAddress || '';

      onLog({ type: 'success', text: `✓ Deployed! Contract: ${contractAddress}`, timestamp: new Date().toLocaleTimeString() });
      onLog({ type: 'address', text: `Explorer: ${chainCfg.explorer}/address/${contractAddress}` });

      const record: DeployedContract = {
        address: contractAddress,
        txHash: hash,
        contractName: result.contractName,
        chain: chainCfg.name,
        timestamp: new Date().toLocaleTimeString(),
      };
      setDeployed(prev => [record, ...prev]);

      // Save to backend
      try {
        await fetch(`${BACKEND_URL}/api/deployments/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_wallet: address,
            chain: chainCfg.name,
            chain_id: chainCfg.id,
            contract_name: result.contractName,
            contract_address: contractAddress,
            tx_hash: hash,
            abi: result.abi,
            bytecode: result.bytecode,
          }),
        });
      } catch { /* non-fatal */ }

    } catch (err: any) {
      const msg = err?.shortMessage || err?.message || String(err);
      onLog({ type: 'error', text: `Deploy failed: ${msg}`, timestamp: new Date().toLocaleTimeString() });
    } finally {
      setDeploying(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="panel-tabs">
        <div className="panel-tab active">🚀 Deploy</div>
      </div>
      <div className="panel-content">
        {/* Wallet status */}
        <div className="panel-section">
          <div className="panel-section-title">Wallet</div>
          {isConnected && address ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
              <div className="status-dot connected" />
              <span style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-mono)' }}>
                {address.slice(0, 10)}…{address.slice(-6)}
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <div className="status-dot disconnected" />
              Not connected — click &quot;Connect Wallet&quot; above
            </div>
          )}
        </div>

        {/* Contract selector */}
        {compileResults.length > 1 && (
          <div className="panel-section">
            <div className="panel-section-title">Select Contract</div>
            <select
              className="input"
              value={selectedContract}
              onChange={(e) => setSelectedContract(Number(e.target.value))}
              style={{ fontSize: '13px' }}
            >
              {compileResults.map((r, i) => (
                <option key={i} value={i}>{r.contractName}</option>
              ))}
            </select>
          </div>
        )}

        {/* Constructor args */}
        {compileResults.length > 0 && (
          <div className="panel-section">
            <div className="panel-section-title">Constructor Args (optional)</div>
            <input
              className="input"
              placeholder='e.g. "MyToken", 18, 1000000'
              value={constructorArgs}
              onChange={(e) => setConstructorArgs(e.target.value)}
              style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}
            />
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Comma-separated values — strings in quotes
            </div>
          </div>
        )}

        {/* Network info */}
        <div className="panel-section">
          <div className="panel-section-title">Network</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div className="chain-dot" style={{ background: chainCfg.color }} />
            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{chainCfg.name}</span>
          </div>
          <a
            href={chainCfg.faucet}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm"
            style={{ fontSize: '11px', width: '100%', justifyContent: 'center' }}
          >
            🚰 Get Testnet {chainCfg.symbol}
          </a>
        </div>

        {/* Solana notice */}
        {chainCfg.type === 'solana' && (
          <div style={{
            background: 'rgba(153,69,255,0.1)', border: '1px solid rgba(153,69,255,0.3)',
            borderRadius: '8px', padding: '10px', fontSize: '12px', color: '#c084fc',
          }}>
            <div style={{ fontWeight: 700, marginBottom: '4px' }}>🔮 Solana Support</div>
            Write Anchor/Rust programs in the editor. Browser-side deployment is Phase 2.
            Use <code style={{ background: 'rgba(0,0,0,0.3)', padding: '1px 4px', borderRadius: '3px' }}>anchor deploy</code> in your terminal.
          </div>
        )}

        {/* Deploy Button */}
        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '15px' }}
          onClick={handleDeploy}
          disabled={deploying || !compileResults.length}
        >
          {deploying
            ? <><div className="spinner" /> Deploying…</>
            : compileResults.length
              ? `🚀 Deploy ${compileResults[selectedContract]?.contractName || ''}`
              : '⚙ Compile First'}
        </button>

        {/* Deployed contracts */}
        {deployed.map((d, i) => (
          <div key={i} className="panel-section animate-fade-in" style={{ borderColor: 'rgba(16,185,129,0.3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <div className="status-dot connected" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-green)' }}>
                {d.contractName}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{d.timestamp}</span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Contract Address</div>
            <div style={{
              fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#c084fc',
              background: 'var(--bg-base)', padding: '6px 8px', borderRadius: '6px',
              wordBreak: 'break-all', marginBottom: '8px',
            }}>
              {d.address}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <a
                href={`${CHAIN_CONFIGS[chain].explorer}/address/${d.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
                style={{ flex: 1, justifyContent: 'center', fontSize: '11px' }}
              >
                🔍 Explorer
              </a>
              <button
                className="btn btn-ghost btn-sm"
                style={{ fontSize: '11px' }}
                onClick={() => navigator.clipboard.writeText(d.address)}
              >
                📋 Copy
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
