'use client';

import { useState } from 'react';
import type { FileTab } from './EditorTabs';

interface FileExplorerProps {
  files: FileTab[];
  activeFileId: string;
  onFileSelect: (id: string) => void;
  onNewFile: (name: string, language: 'solidity' | 'rust' | 'json') => void;
  onDeleteFile: (id: string) => void;
  projectName: string;
}

const LANG_ICONS: Record<string, string> = {
  solidity: '📄',
  rust: '🦀',
  json: '{}',
};

export function FileExplorer({
  files,
  activeFileId,
  onFileSelect,
  onNewFile,
  onDeleteFile,
  projectName,
}: FileExplorerProps) {
  const [showNewFile, setShowNewFile] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [rightClickId, setRightClickId] = useState<string | null>(null);

  function detectLanguage(name: string): 'solidity' | 'rust' | 'json' {
    if (name.endsWith('.sol')) return 'solidity';
    if (name.endsWith('.rs')) return 'rust';
    return 'json';
  }

  function handleCreate() {
    if (!newFileName.trim()) return;
    let fname = newFileName.trim();
    if (!fname.includes('.')) fname += '.sol';
    onNewFile(fname, detectLanguage(fname));
    setNewFileName('');
    setShowNewFile(false);
  }

  return (
    <div className="file-explorer">
      <div className="file-explorer-header">
        <span title={projectName} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '140px' }}>
          📁 {projectName}
        </span>
        <button
          className="btn btn-ghost btn-sm"
          style={{ padding: '2px 6px', fontSize: '16px', lineHeight: 1 }}
          title="New file"
          onClick={() => setShowNewFile(true)}
        >
          +
        </button>
      </div>

      {showNewFile && (
        <div style={{ padding: '6px 10px' }}>
          <input
            className="input"
            style={{ fontSize: '12px', padding: '5px 8px' }}
            placeholder="filename.sol"
            value={newFileName}
            autoFocus
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleCreate();
              if (e.key === 'Escape') setShowNewFile(false);
            }}
          />
          <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
            <button className="btn btn-primary btn-sm" style={{ flex: 1, fontSize: '11px' }} onClick={handleCreate}>Create</button>
            <button className="btn btn-ghost btn-sm" style={{ fontSize: '11px' }} onClick={() => setShowNewFile(false)}>✕</button>
          </div>
        </div>
      )}

      {files.map((file) => (
        <div
          key={file.id}
          className={`file-item${file.id === activeFileId ? ' active' : ''}`}
          onClick={() => onFileSelect(file.id)}
          onContextMenu={(e) => {
            e.preventDefault();
            setRightClickId(rightClickId === file.id ? null : file.id);
          }}
        >
          <span className="file-icon">{LANG_ICONS[file.language] || '📄'}</span>
          <span style={{ flex: 1, fontSize: '13px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {file.name}
          </span>
          {rightClickId === file.id && files.length > 1 && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ padding: '1px 4px', fontSize: '10px', color: 'var(--accent-red)', opacity: 0.8 }}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteFile(file.id);
                setRightClickId(null);
              }}
              title="Delete file"
            >
              🗑
            </button>
          )}
        </div>
      ))}

      <div style={{ padding: '12px 12px 4px', marginTop: '8px', borderTop: '1px solid var(--border-dim)' }}>
        <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
          Templates
        </div>
        {[
          { name: 'ERC-20 Token', lang: 'solidity' as const, icon: '🪙' },
          { name: 'ERC-721 NFT', lang: 'solidity' as const, icon: '🖼️' },
          { name: 'Anchor Program', lang: 'rust' as const, icon: '⚓' },
        ].map((t) => (
          <div
            key={t.name}
            className="file-item"
            style={{ opacity: 0.7 }}
            onClick={() => onNewFile(`${t.name.replace(/\s+/g, '')}.${t.lang === 'solidity' ? 'sol' : 'rs'}`, t.lang)}
          >
            <span>{t.icon}</span>
            <span style={{ fontSize: '12px' }}>{t.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
