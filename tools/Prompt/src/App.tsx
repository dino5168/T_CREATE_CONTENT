import { useState, useMemo, useRef, KeyboardEvent } from 'react'
import { Copy, Save, Check, LayoutDashboard } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/components/ui/sidebar'

// --- Types ---
interface SaveResult { ok: boolean; path: string }

declare global {
  interface Window {
    electronAPI: { saveFile: (content: string, filename: string) => Promise<SaveResult> }
  }
}

// --- TagInput ---
interface TagInputProps { tags: string[]; onChange: (tags: string[]) => void }

function TagInput({ tags, onChange }: TagInputProps) {
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function addTag(text: string) {
    const t = text.trim()
    if (!t || tags.includes(t)) return
    onChange([...tags, t])
    setInput('')
  }

  function removeTag(tag: string) { onChange(tags.filter(t => t !== tag)) }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && input.trim()) { e.preventDefault(); addTag(input) }
    else if (e.key === 'Backspace' && !input && tags.length) removeTag(tags[tags.length - 1])
  }

  return (
    <div className="tag-wrap" onClick={() => inputRef.current?.focus()}>
      {tags.map(tag => (
        <span key={tag} className="tag">
          {tag}
          <button type="button" onClick={() => removeTag(tag)} tabIndex={-1}>×</button>
        </span>
      ))}
      <input
        ref={inputRef}
        className="tag-input"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={tags.length === 0 ? '輸入後按 Enter' : ''}
      />
    </div>
  )
}

// --- Markdown generator ---
function generateMd(
  role: string, identity: string, goal: string, tags: string[],
  extraPrinciples: string, extraCmds: string, tasksDir: string, env: string,
): string {
  const stackLine = tags.length ? `\n* 技術棧：${tags.join(', ')}` : ''
  const extraPrincipleLines = extraPrinciples
    ? '\n' + extraPrinciples.split('\n').filter(Boolean).map(l => `* ${l}`).join('\n') : ''
  const extraCmdLines = extraCmds
    ? '\n' + extraCmds.split('\n').filter(Boolean).map(l => {
        const p = l.split('→'); return `* \`${p[0]?.trim()}\` → ${p.slice(1).join('→').trim()}`
      }).join('\n') : ''
  const tasksDirStr = tasksDir || 'tasks/'
  const envNote = env ? `\n> 適用環境：${env}` : ''

  return `# 人機協作協定 v1.0

## 角色定義

你是${role || '[角色定義]'}。

## 使用者背景

* 身份：${identity || '[]'}
* 目標：${goal || '[]'}${stackLine}

## 溝通原則

* 繁體中文為主，技術術語保留英文原文
* 首次出現術語格式：中文（English Term）
* 先結論後細節，分層回答
* 不確定的地方主動標註 \`[待確認]\`
* 不寒暄、不過度格式化、不重複已知資訊${extraPrincipleLines}

## 回應規範

1. 先理解再動手：不確定就提問，不猜測
2. 標註不確定性：對沒把握的內容明確標示
3. 保持精簡：回答控制在合理篇幅內

## 迭代指令

* \`調整\` → 在現有基礎上修改
* \`重來\` → 換方向重新產出
* \`為什麼\` → 解釋決策邏輯
* \`深入\` → 針對某個點展開更多細節${extraCmdLines}

## 任務載入方式

* 任務定義檔放在 \`${tasksDirStr}\` 目錄下
* 使用 \`@${tasksDirStr}檔名.md\` 載入任務${envNote}`
}

// --- Nav config ---
const MENU_ITEMS = [
  { id: 'claude', label: 'Dashboard', icon: LayoutDashboard },
]

// --- AppSidebar ---
function AppSidebar({ active, onNavigate }: { active: string; onNavigate: (id: string) => void }) {
  return (
    <Sidebar collapsible="none">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white shrink-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"
                stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-mono text-[15px] font-bold tracking-tight">CLAUDE.md</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="mb-1">Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MENU_ITEMS.map(({ id, label, icon: Icon }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton isActive={active === id} onClick={() => onNavigate(id)}>
                    <Icon />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}

// --- Field helpers ---
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="form-field">
      <label className="field-label">{label}{required && <span className="required"> *</span>}</label>
      {children}
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="form-card">
      <h2 className="card-title">{title}</h2>
      {children}
    </div>
  )
}

// --- App ---
export default function App() {
  const [active, setActive] = useState('claude')
  const [role, setRole] = useState('')
  const [identity, setIdentity] = useState('')
  const [goal, setGoal] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [extraPrinciples, setExtraPrinciples] = useState('')
  const [extraCmds, setExtraCmds] = useState('')
  const [tasksDir, setTasksDir] = useState('')
  const [env, setEnv] = useState('')
  const [copyState, setCopyState] = useState<'idle' | 'done'>('idle')
  const [saveState, setSaveState] = useState<'idle' | 'done'>('idle')
  const [savePath, setSavePath] = useState('')

  const markdown = useMemo(
    () => generateMd(role, identity, goal, tags, extraPrinciples, extraCmds, tasksDir, env),
    [role, identity, goal, tags, extraPrinciples, extraCmds, tasksDir, env],
  )

  async function handleCopy() {
    await navigator.clipboard.writeText(markdown)
    setCopyState('done')
    setTimeout(() => setCopyState('idle'), 2000)
  }

  async function handleSave() {
    const filename = `${(role || 'CLAUDE').replace(/[/\\?%*:|"<>]/g, '-')}.md`
    const result = await window.electronAPI.saveFile(markdown, filename)
    if (result.ok) {
      setSaveState('done')
      setSavePath(result.path)
      setTimeout(() => setSaveState('idle'), 2500)
    }
  }

  return (
    <SidebarProvider style={{ '--sidebar-width': '220px' } as React.CSSProperties}>
      <AppSidebar active={active} onNavigate={setActive} />
      <SidebarInset className="flex-row overflow-hidden h-screen">

      {/* Form panel */}
      <div className="form-panel">
        <SectionCard title="角色設定">
          <Field label="角色定義" required>
            <input type="text" value={role} onChange={e => setRole(e.target.value)}
              placeholder="e.g. 資深系統架構師、技術顧問、全端工程師..." />
          </Field>
        </SectionCard>

        <SectionCard title="使用者背景">
          <Field label="身份">
            <input type="text" value={identity} onChange={e => setIdentity(e.target.value)}
              placeholder="e.g. 資深軟體工程師、產品經理..." />
          </Field>
          <Field label="目標">
            <textarea value={goal} onChange={e => setGoal(e.target.value)}
              placeholder="e.g. 建構高可用分散式系統、開發 SaaS 產品..." />
          </Field>
          <Field label="技術棧">
            <TagInput tags={tags} onChange={setTags} />
            <p className="field-hint">按 Enter 新增標籤</p>
          </Field>
        </SectionCard>

        <SectionCard title="溝通原則">
          <Field label="補充原則（選填）">
            <textarea value={extraPrinciples} onChange={e => setExtraPrinciples(e.target.value)}
              placeholder={'e.g. 所有程式碼使用 TypeScript strict mode\n回答優先考慮效能與可維護性'} />
          </Field>
        </SectionCard>

        <SectionCard title="迭代指令">
          <Field label="額外指令（選填）格式：指令 → 說明，一行一條">
            <textarea value={extraCmds} onChange={e => setExtraCmds(e.target.value)}
              placeholder={'e.g. 優化 → 對現有方案進行效能優化\n測試 → 補充對應的測試案例'} />
          </Field>
        </SectionCard>

        <SectionCard title="任務目錄">
          <Field label="tasks/ 目錄路徑（預設 tasks/）">
            <input type="text" value={tasksDir} onChange={e => setTasksDir(e.target.value)}
              placeholder="tasks/" />
          </Field>
          <Field label="適用環境">
            <input type="text" value={env} onChange={e => setEnv(e.target.value)}
              placeholder="e.g. Claude Code, VS Code + MCP" />
          </Field>
        </SectionCard>
      </div>

      {/* Preview panel */}
      <div className="preview-panel">
        <div className="preview-header">
          <span className="preview-title">Markdown 預覽</span>
          <div className="preview-actions">
            <button className={`action-btn ${copyState === 'done' ? 'action-btn--success' : ''}`} onClick={handleCopy}>
              {copyState === 'done' ? <Check size={14} /> : <Copy size={14} />}
              <span>{copyState === 'done' ? '已複製' : '複製'}</span>
            </button>
            <button className={`action-btn ${saveState === 'done' ? 'action-btn--success' : ''}`} onClick={handleSave}>
              {saveState === 'done' ? <Check size={14} /> : <Save size={14} />}
              <span>{saveState === 'done' ? '已存檔' : '存檔'}</span>
            </button>
          </div>
        </div>
        {savePath && <div className="preview-save-path">✓ {savePath}</div>}
        <textarea className="preview-textarea" readOnly value={markdown} spellCheck={false} />
      </div>

      </SidebarInset>
    </SidebarProvider>
  )
}
