'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Terminal, type TerminalLine } from '@/components/layout/Terminal';
import { FileExplorer } from '@/components/editor/FileExplorer';
import { EditorTabs, type FileTab } from '@/components/editor/EditorTabs';
import MonacoEditor from '@/components/editor/MonacoEditor';
import { CompilePanel } from '@/components/deploy/CompilePanel';
import { DeployPanel } from '@/components/deploy/DeployPanel';
import { type ChainKey, CHAIN_CONFIGS } from '@/lib/wagmi-config';
import { useAppKitAccount } from '@reown/appkit/react';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

const DEFAULT_FILES: FileTab[] = [
  {
    id: 'f1',
    name: 'Contract.sol',
    language: 'solidity',
    content: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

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
}`,
  },
];

const ERC20_TEMPLATE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ERC20Token {
    string public name;
    string public symbol;
    uint8 public decimals = 18;
    uint256 public totalSupply;

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    constructor(string memory _name, string memory _symbol, uint256 _initialSupply) {
        name = _name;
        symbol = _symbol;
        totalSupply = _initialSupply * 10 ** decimals;
        _balances[msg.sender] = totalSupply;
        emit Transfer(address(0), msg.sender, totalSupply);
    }

    function balanceOf(address account) public view returns (uint256) {
        return _balances[account];
    }

    function transfer(address to, uint256 amount) public returns (bool) {
        require(_balances[msg.sender] >= amount, "Insufficient balance");
        _balances[msg.sender] -= amount;
        _balances[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) public returns (bool) {
        _allowances[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        require(_allowances[from][msg.sender] >= amount, "Allowance exceeded");
        require(_balances[from] >= amount, "Insufficient balance");
        _allowances[from][msg.sender] -= amount;
        _balances[from] -= amount;
        _balances[to] += amount;
        emit Transfer(from, to, amount);
        return true;
    }
}`;

const ERC721_TEMPLATE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SimpleNFT {
    string public name;
    string public symbol;
    uint256 private _tokenIds;

    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;
    mapping(uint256 => string)  private _tokenURIs;
    mapping(uint256 => address) private _tokenApprovals;

    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);

    constructor(string memory _name, string memory _symbol) {
        name = _name;
        symbol = _symbol;
    }

    function mint(address to, string memory uri) public returns (uint256) {
        _tokenIds++;
        uint256 newId = _tokenIds;
        _owners[newId] = to;
        _balances[to]++;
        _tokenURIs[newId] = uri;
        emit Transfer(address(0), to, newId);
        return newId;
    }

    function ownerOf(uint256 tokenId) public view returns (address) {
        return _owners[tokenId];
    }

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        return _tokenURIs[tokenId];
    }

    function balanceOf(address owner) public view returns (uint256) {
        return _balances[owner];
    }
}`;

const ANCHOR_TEMPLATE = `use anchor_lang::prelude::*;

declare_id!("YourProgramIdHere11111111111111111111111111");

#[program]
pub mod my_program {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>, data: u64) -> Result<()> {
        let account = &mut ctx.accounts.my_account;
        account.data = data;
        account.authority = ctx.accounts.user.key();
        msg!("Program initialized with data: {}", data);
        Ok(())
    }

    pub fn update(ctx: Context<Update>, data: u64) -> Result<()> {
        let account = &mut ctx.accounts.my_account;
        require!(
            ctx.accounts.authority.key() == account.authority,
            MyError::Unauthorized
        );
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
    #[account(mut)]
    pub my_account: Account<'info, MyAccount>,
    pub authority: Signer<'info>,
}

#[account]
pub struct MyAccount {
    pub data: u64,
    pub authority: Pubkey,
}

#[error_code]
pub enum MyError {
    #[msg("You are not authorized")]
    Unauthorized,
}`;

function getTemplateContent(name: string, lang: 'solidity' | 'rust'): string {
  if (name.toLowerCase().includes('erc20') || name.toLowerCase().includes('token')) return ERC20_TEMPLATE;
  if (name.toLowerCase().includes('erc721') || name.toLowerCase().includes('nft')) return ERC721_TEMPLATE;
  if (lang === 'rust') return ANCHOR_TEMPLATE;
  return DEFAULT_FILES[0].content;
}

type RightPanelTab = 'compile' | 'deploy';

export default function IDEPage() {
  const { address } = useAppKitAccount();
  const [files, setFiles]               = useState<FileTab[]>(DEFAULT_FILES);
  const [activeTabId, setActiveTabId]   = useState(DEFAULT_FILES[0].id);
  const [selectedChain, setSelectedChain] = useState<ChainKey>('sepolia');
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [rightTab, setRightTab]         = useState<RightPanelTab>('compile');
  const [compileResults, setCompileResults] = useState<any[]>([]);
  const [projectName, setProjectName]   = useState('Untitled Project');
  const [isSaving, setIsSaving]         = useState(false);
  const [bottomH, setBottomH]           = useState(240);
  const resizingRef = useRef(false);

  const activeFile = files.find(f => f.id === activeTabId) ?? files[0];
  const chainCfg = CHAIN_CONFIGS[selectedChain];

  const log = useCallback((line: TerminalLine) => {
    setTerminalLines(prev => [...prev, { ...line, timestamp: line.timestamp ?? new Date().toLocaleTimeString() }]);
  }, []);

  // Detect language from chain
  useEffect(() => {
    if (selectedChain === 'solana' && activeFile?.language === 'solidity') {
      log({ type: 'info', text: `Switched to Solana Devnet. Consider using Rust/Anchor for Solana programs.` });
    }
  }, [selectedChain]);

  function updateFileContent(id: string, content: string) {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, content, isDirty: true } : f));
  }

  function closeTab(id: string) {
    if (files.length === 1) return;
    setFiles(prev => prev.filter(f => f.id !== id));
    if (activeTabId === id) {
      const remaining = files.filter(f => f.id !== id);
      setActiveTabId(remaining[remaining.length - 1].id);
    }
  }

  function addFile(name: string, language: 'solidity' | 'rust' | 'json') {
    const id = generateId();
    const newFile: FileTab = {
      id,
      name,
      language: language as any,
      content: getTemplateContent(name, language as any),
      isDirty: false,
    };
    setFiles(prev => [...prev, newFile]);
    setActiveTabId(id);
    log({ type: 'info', text: `Created new file: ${name}` });
  }

  function deleteFile(id: string) {
    if (files.length === 1) return;
    const file = files.find(f => f.id === id);
    setFiles(prev => prev.filter(f => f.id !== id));
    if (activeTabId === id) {
      const remaining = files.filter(f => f.id !== id);
      setActiveTabId(remaining[0].id);
    }
    log({ type: 'info', text: `Deleted: ${file?.name}` });
  }

  async function saveProject() {
    setIsSaving(true);
    try {
      const payload = {
        name: projectName,
        chain: selectedChain,
        language: activeFile?.language || 'solidity',
        user_wallet: address || '0x0000000000000000000000000000000000000000',
        files: files.map(f => ({ name: f.name, content: f.content, language: f.language })),
      };
      const res = await fetch(`${BACKEND_URL}/api/projects/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        log({ type: 'success', text: `Project "${projectName}" saved!` });
        setFiles(prev => prev.map(f => ({ ...f, isDirty: false })));
      } else {
        log({ type: 'warning', text: 'Save failed — is the backend running?' });
      }
    } catch {
      log({ type: 'warning', text: 'Could not reach backend. Project saved locally only.' });
    } finally {
      setIsSaving(false);
    }
  }

  // Bottom panel resize
  function startResize(e: React.MouseEvent) {
    resizingRef.current = true;
    const startY = e.clientY;
    const startH = bottomH;
    function onMove(ev: MouseEvent) {
      if (!resizingRef.current) return;
      const delta = startY - ev.clientY;
      setBottomH(Math.max(100, Math.min(500, startH + delta)));
    }
    function onUp() {
      resizingRef.current = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  return (
    <div className="ide-root">
      {/* Navbar */}
      <Navbar
        selectedChain={selectedChain}
        onChainChange={(c) => { setSelectedChain(c); setCompileResults([]); }}
        projectName={projectName}
        onProjectNameChange={setProjectName}
        onSaveProject={saveProject}
        isSaving={isSaving}
      />

      <div className="ide-body">
        {/* Left Sidebar */}
        <aside className="ide-sidebar">
          <FileExplorer
            files={files}
            activeFileId={activeTabId}
            onFileSelect={setActiveTabId}
            onNewFile={addFile}
            onDeleteFile={deleteFile}
            projectName={projectName}
          />
        </aside>

        {/* Main editor area */}
        <main className="ide-main">
          {/* Editor region */}
          <div className="ide-editor-area">
            <EditorTabs
              tabs={files}
              activeTabId={activeTabId}
              onTabSelect={setActiveTabId}
              onTabClose={closeTab}
            />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {activeFile && (
                <MonacoEditor
                  key={activeFile.id}
                  value={activeFile.content}
                  onChange={(v) => updateFileContent(activeFile.id, v)}
                  language={activeFile.language}
                />
              )}
            </div>
          </div>

          {/* Bottom Terminal — resizable */}
          <div
            style={{ cursor: 'ns-resize', height: '4px', background: 'var(--border-dim)', flexShrink: 0 }}
            onMouseDown={startResize}
          />
          <div className="ide-bottom-panel" style={{ height: bottomH }}>
            <Terminal
              lines={terminalLines}
              onClear={() => setTerminalLines([])}
            />
          </div>
        </main>

        {/* Right Panel */}
        <aside className="ide-right-panel">
          {/* Panel toggle tabs */}
          <div className="panel-tabs" style={{ borderBottom: '1px solid var(--border-dim)' }}>
            <div
              className={`panel-tab${rightTab === 'compile' ? ' active' : ''}`}
              onClick={() => setRightTab('compile')}
            >
              ⚙ Compile
            </div>
            <div
              className={`panel-tab${rightTab === 'deploy' ? ' active' : ''}`}
              onClick={() => setRightTab('deploy')}
            >
              🚀 Deploy
            </div>
          </div>

          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {rightTab === 'compile' ? (
              <CompilePanel
                code={activeFile?.content ?? ''}
                chain={selectedChain}
                onCompileSuccess={(results) => {
                  setCompileResults(results);
                  setRightTab('deploy');
                }}
                onLog={log}
              />
            ) : (
              <DeployPanel
                compileResults={compileResults}
                chain={selectedChain}
                onLog={log}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
