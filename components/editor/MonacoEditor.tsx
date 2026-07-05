'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';

const MonacoEditorBase = dynamic(
  () => import('@monaco-editor/react').then((m) => m.default),
  { ssr: false, loading: () => <EditorSkeleton /> }
);

function EditorSkeleton() {
  return (
    <div style={{
      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#020208', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
      fontSize: '13px', gap: '10px',
    }}>
      <div className="spinner" />
      Loading editor...
    </div>
  );
}

const SOLIDITY_TEMPLATE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title MyContract
 * @dev A simple smart contract template
 */
contract MyContract {
    address public owner;
    string public name;
    uint256 public value;

    event ValueChanged(uint256 oldValue, uint256 newValue);

    constructor(string memory _name) {
        owner = msg.sender;
        name = _name;
        value = 0;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not the owner");
        _;
    }

    function setValue(uint256 _value) external onlyOwner {
        emit ValueChanged(value, _value);
        value = _value;
    }

    function getValue() external view returns (uint256) {
        return value;
    }
}
`;

const RUST_TEMPLATE = `use anchor_lang::prelude::*;

declare_id!("YourProgramIdHere");

#[program]
pub mod my_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, data: u64) -> Result<()> {
        let account = &mut ctx.accounts.my_account;
        account.data = data;
        account.authority = ctx.accounts.user.key();
        msg!("Initialized with data: {}", data);
        Ok(())
    }

    pub fn update(ctx: Context<Update>, data: u64) -> Result<()> {
        let account = &mut ctx.accounts.my_account;
        account.data = data;
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(init, payer = user, space = 8 + 8 + 32)]
    pub my_account: Account<'info, MyAccount>,
    #[account(mut)]
    pub user: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Update<'info> {
    #[account(mut, has_one = authority)]
    pub my_account: Account<'info, MyAccount>,
    pub authority: Signer<'info>,
}

#[account]
pub struct MyAccount {
    pub data: u64,
    pub authority: Pubkey,
}
`;

export function getTemplate(language: 'solidity' | 'rust') {
  return language === 'solidity' ? SOLIDITY_TEMPLATE : RUST_TEMPLATE;
}

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: 'solidity' | 'rust' | 'json';
}

function beforeMount(monaco: any) {
  // Register Solidity language
  monaco.languages.register({ id: 'solidity' });
  monaco.languages.setMonarchTokensProvider('solidity', {
    keywords: [
      'pragma','solidity','contract','interface','library','is','function',
      'modifier','event','struct','enum','mapping','address','bool','string',
      'bytes','uint','int','uint256','int256','uint8','public','private',
      'internal','external','view','pure','payable','returns','return',
      'memory','storage','calldata','if','else','for','while','do','break',
      'continue','new','delete','emit','require','revert','assert','this',
      'msg','block','tx','now','true','false','constructor','fallback',
      'receive','override','virtual','abstract','import','from','as',
      'using','type','immutable','constant',
    ],
    tokenizer: {
      root: [
        [/\/\/.*$/, 'comment'],
        [/\/\*/, 'comment', '@comment'],
        [/"([^"\\]|\\.)*"/, 'string'],
        [/'([^'\\]|\\.)*'/, 'string'],
        [/\b\d+(\.\d+)?\b/, 'number'],
        [/\b(0x[0-9a-fA-F]+)\b/, 'number'],
        [/[a-zA-Z_$][\w$]*/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }],
        [/[{}()\[\]]/, 'delimiter.bracket'],
        [/[;,.]/, 'delimiter'],
        [/[+\-*/%=!<>&|^~?:]/, 'operator'],
      ],
      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[/*]/, 'comment'],
      ],
    },
  });
}

export default function MonacoEditor({ value, onChange, language }: MonacoEditorProps) {
  const monacoLang = language === 'solidity' ? 'solidity' : language;

  return (
    <MonacoEditorBase
      height="100%"
      language={monacoLang}
      value={value}
      beforeMount={beforeMount}
      onChange={(val) => onChange(val ?? '')}
      theme="vs-dark"
      options={{
        fontSize: 14,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        lineHeight: 22,
        minimap: { enabled: true, scale: 0.8 },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        wordWrap: 'on',
        renderLineHighlight: 'all',
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        smoothScrolling: true,
        padding: { top: 12, bottom: 12 },
        bracketPairColorization: { enabled: true },
        guides: { bracketPairs: true },
        renderWhitespace: 'selection',
        colorDecorators: true,
      }}
    />
  );
}
