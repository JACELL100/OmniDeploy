'use client';

import { useState } from 'react';
import { CHAIN_CONFIGS, type ChainKey } from '@/lib/wagmi-config';
import type { TerminalLine } from '@/components/layout/Terminal';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

interface CompileResult {
  contractName: string;
  abi: any[];
  bytecode: string;
  deployedBytecode: string;
}

interface CompilePanelProps {
  code: string;
  chain: ChainKey;
  onCompileSuccess: (results: CompileResult[]) => void;
  onLog: (line: TerminalLine) => void;
}

const COMPILER_VERSIONS = [
  '0.8.24', '0.8.20', '0.8.19', '0.8.17', '0.8.0', '0.7.6', '0.6.12',
];

export function CompilePanel({ code, chain, onCompileSuccess, onLog }: CompilePanelProps) {
  const [compiling, setCompiling] = useState(false);
  const [version, setVersion]     = useState('0.8.24');
  const [optimize, setOptimize]   = useState(true);
  const [results, setResults]     = useState<CompileResult[]>([]);
  const [errors, setErrors]       = useState<string[]>([]);
  const [warnings, setWarnings]   = useState<string[]>([]);
  const chainCfg = CHAIN_CONFIGS[chain];

  async function handleCompile() {
    if (!code.trim()) {
      onLog({ type: 'warning', text: 'Editor is empty. Write a contract first.' });
      return;
    }
    setCompiling(true);
    setErrors([]);
    setWarnings([]);
    setResults([]);
    const ts = new Date().toLocaleTimeString();
    onLog({ type: 'command', text: `Compiling with solc ${version}...`, timestamp: ts });

    try {
      const res = await fetch(`${BACKEND_URL}/api/compile/solidity`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_code: code, compiler_version: version, optimize }),
      });
      const data = await res.json();

      if (data.success && data.contracts?.length > 0) {
        const compiled: CompileResult[] = data.contracts.map((c: any) => ({
          contractName: c.contract_name,
          abi: c.abi,
          bytecode: c.bytecode,
          deployedBytecode: c.deployed_bytecode,
        }));
        setResults(compiled);
        onCompileSuccess(compiled);
        onLog({ type: 'success', text: `Compiled ${compiled.length} contract(s): ${compiled.map(c => c.contractName).join(', ')}`, timestamp: new Date().toLocaleTimeString() });
        if (data.warnings?.length) {
          data.warnings.forEach((w: string) => onLog({ type: 'warning', text: w }));
          setWarnings(data.warnings);
        }
      } else {
        const errs = data.errors || ['Compilation failed'];
        setErrors(errs);
        errs.forEach((e: string) => onLog({ type: 'error', text: e, timestamp: new Date().toLocaleTimeString() }));
      }
    } catch (err: any) {
      const msg = 'Backend unreachable. Is FastAPI running on port 8000?';
      setErrors([msg]);
      onLog({ type: 'error', text: msg });
    } finally {
      setCompiling(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="panel-tabs">
        <div className="panel-tab active">⚙ Compile</div>
      </div>
      <div className="panel-content">
        {/* Compiler Settings */}
        <div className="panel-section">
          <div className="panel-section-title">Compiler Settings</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>
              <label style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                Solc Version
              </label>
              <select
                className="input"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                style={{ fontSize: '13px' }}
              >
                {COMPILER_VERSIONS.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={optimize}
                onChange={(e) => setOptimize(e.target.checked)}
                style={{ accentColor: 'var(--accent-purple)' }}
              />
              Enable Optimizer
            </label>
          </div>
        </div>

        {/* Target chain info */}
        <div className="panel-section">
          <div className="panel-section-title">Target Network</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
            <div className="chain-dot" style={{ background: chainCfg.color }} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{chainCfg.name}</span>
            <span className="badge badge-purple" style={{ marginLeft: 'auto' }}>
              {chainCfg.type.toUpperCase()}
            </span>
          </div>
          <div style={{ marginTop: '6px', fontSize: '11px', color: 'var(--text-muted)' }}>
            Chain ID: {chainCfg.id || 'N/A'} · {chainCfg.symbol}
          </div>
        </div>

        {/* Compile Button */}
        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '10px' }}
          onClick={handleCompile}
          disabled={compiling}
        >
          {compiling ? <><div className="spinner" /> Compiling…</> : '⚡ Compile Contract'}
        </button>

        {/* Errors */}
        {errors.length > 0 && (
          <div style={{
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
            borderRadius: '8px', padding: '10px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-red)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              ✗ Compilation Errors
            </div>
            {errors.map((e, i) => (
              <div key={i} style={{ fontSize: '12px', color: '#fca5a5', fontFamily: 'var(--font-mono)', lineHeight: 1.6, marginBottom: '4px' }}>
                {e}
              </div>
            ))}
          </div>
        )}

        {/* Warnings */}
        {warnings.length > 0 && (
          <div style={{
            background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
            borderRadius: '8px', padding: '10px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-yellow)', marginBottom: '6px', textTransform: 'uppercase' }}>
              ⚠ Warnings
            </div>
            {warnings.map((w, i) => (
              <div key={i} style={{ fontSize: '12px', color: '#fcd34d', fontFamily: 'var(--font-mono)', lineHeight: 1.5 }}>
                {w}
              </div>
            ))}
          </div>
        )}

        {/* Results */}
        {results.map((r) => (
          <div key={r.contractName} className="panel-section animate-fade-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div className="status-dot connected" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-green)' }}>
                {r.contractName}
              </span>
              <span className="badge badge-green" style={{ marginLeft: 'auto' }}>Compiled</span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>
              ABI ({r.abi.length} items) · Bytecode ({Math.floor(r.bytecode.length / 2 - 1)} bytes)
            </div>
            <div className="abi-viewer">{JSON.stringify(r.abi, null, 2)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
