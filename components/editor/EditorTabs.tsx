'use client';

import { useState } from 'react';

export interface FileTab {
  id: string;
  name: string;
  content: string;
  language: 'solidity' | 'rust' | 'json';
  isDirty?: boolean;
}

interface EditorTabsProps {
  tabs: FileTab[];
  activeTabId: string;
  onTabSelect: (id: string) => void;
  onTabClose: (id: string) => void;
}

const LANG_ICONS: Record<string, string> = {
  solidity: '📄',
  rust: '🦀',
  json: '{}',
};

export function EditorTabs({ tabs, activeTabId, onTabSelect, onTabClose }: EditorTabsProps) {
  return (
    <div className="editor-tabs">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={`editor-tab${tab.id === activeTabId ? ' active' : ''}`}
          onClick={() => onTabSelect(tab.id)}
        >
          <span style={{ fontSize: '13px' }}>{LANG_ICONS[tab.language] || '📄'}</span>
          <span>{tab.name}</span>
          {tab.isDirty && (
            <span style={{ color: 'var(--accent-yellow)', fontSize: '10px', marginLeft: '-2px' }}>●</span>
          )}
          <span
            className="tab-close"
            onClick={(e) => {
              e.stopPropagation();
              onTabClose(tab.id);
            }}
          >
            ✕
          </span>
        </div>
      ))}
    </div>
  );
}
