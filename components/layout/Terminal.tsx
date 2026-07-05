'use client';

import { useEffect, useRef } from 'react';

export interface TerminalLine {
  type: 'info' | 'success' | 'error' | 'warning' | 'command' | 'address';
  text: string;
  timestamp?: string;
}

interface TerminalProps {
  lines: TerminalLine[];
  onClear: () => void;
}

export function Terminal({ lines, onClear }: TerminalProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '4px 12px', background: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border-dim)',
      }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent-cyan)' }}>TERMINAL</span>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{lines.length} lines</span>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ fontSize: '11px', padding: '2px 8px' }} onClick={onClear}>
          Clear
        </button>
      </div>
      <div className="terminal">
        {lines.length === 0 && (
          <div className="terminal-line info">
            <span className="terminal-prefix">$</span>
            OmniDeploy IDE ready. Select a chain, write your contract, and click Compile.
          </div>
        )}
        {lines.map((line, i) => (
          <div key={i} className={`terminal-line ${line.type}`}>
            {line.timestamp && (
              <span style={{ color: 'var(--text-muted)', marginRight: '8px', fontSize: '11px' }}>
                [{line.timestamp}]
              </span>
            )}
            {line.type === 'command' && <span className="terminal-prefix">$</span>}
            {line.type === 'success' && <span style={{ marginRight: '6px' }}>✓</span>}
            {line.type === 'error'   && <span style={{ marginRight: '6px' }}>✗</span>}
            {line.type === 'warning' && <span style={{ marginRight: '6px' }}>⚠</span>}
            {line.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
