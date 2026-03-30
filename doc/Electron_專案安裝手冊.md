# 專案安裝手冊

**Vite + React + TypeScript + Electron + Tailwind v4 + shadcn/ui**

版本 1.0 · 2025 年

| Vite 6 | React 19 | TypeScript | Electron | Tailwind v4 | shadcn/ui |
|--------|----------|------------|----------|-------------|-----------|

---

## 1. 環境需求

執行以下指令確認版本符合需求：

| 工具 | 最低版本要求 |
|------|-------------|
| Node.js | v18.0.0 以上（建議 v20 LTS） |
| npm | v9.0.0 以上 |
| Git | v2.x 以上 |
| VS Code | 建議安裝（配合 ESLint / Tailwind IntelliSense） |

```bash
# 確認 Node.js 版本
node --version  # 應顯示 v18 以上

# 確認 npm 版本
npm --version   # 應顯示 v9 以上
```

---

## 2. 建立專案

### 2.1 使用 Vite 建立 React + TypeScript 專案

以下指令會建立名為 `my-app` 的新專案，並使用 `react-ts` template。

```bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
```

> **ℹ️ 說明**：`my-app` 可替換成你的專案名稱。`--template react-ts` 代表 React + TypeScript。

---

## 3. 安裝所有相依套件

請依序執行下列每一組指令，**順序不可顛倒**。

### 3.1 Electron 相關套件

```bash
npm install electron --save-dev
npm install electron-builder --save-dev
npm install vite-plugin-electron --save-dev
npm install electron-is-dev
```

| 套件 | 用途 |
|------|------|
| electron | 桌面應用程式框架主體 |
| electron-builder | 打包 / 發布 Electron 應用程式 |
| vite-plugin-electron | 整合 Vite 與 Electron（Hot Reload） |
| electron-is-dev | 偵測目前是開發或生產環境 |

### 3.2 Tailwind CSS v4

```bash
npm install tailwindcss @tailwindcss/vite
```

> **⚠️ 注意**：Tailwind v4 不使用 `tailwind.config.js`，改用 CSS-first 設定方式，需配合 `@tailwindcss/vite` plugin。

### 3.3 shadcn/ui 及 UI 工具套件

```bash
npm install shadcn class-variance-authority clsx tailwind-merge lucide-react tw-animate-css
```

| 套件 | 用途 |
|------|------|
| shadcn | shadcn/ui CLI 工具 |
| class-variance-authority | 元件 variant 管理（CVA） |
| clsx | 條件式 className 合併 |
| tailwind-merge | 智慧合併 Tailwind class（避免衝突） |
| lucide-react | SVG icon 套件 |
| tw-animate-css | Tailwind 動畫擴充 |

### 3.4 其他工具套件

```bash
npm install zustand
npm install @radix-ui/react-icons
npm install -D @types/node
```

| 套件 | 用途 |
|------|------|
| zustand | 輕量級全域狀態管理 |
| @radix-ui/react-icons | Radix UI 官方 icon 集 |
| @types/node（devDependency） | Node.js TypeScript 型別定義，解決 `path` 模組 TS 報錯 |

---

## 4. 關鍵設定步驟（必做）

> **🚨 重要**：這是大多數人遇到 `shadcn init` 失敗的根本原因。`npm create vite` 只建立專案骨架，不含 Tailwind 設定。以下三個檔案**必須手動修改**。

### 4.1 修改 `vite.config.ts`

加入 Tailwind v4 Vite plugin 及 `@` 路徑別名。

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'  // ← 新增
import path from 'path'                       // ← 新增

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),  // ← 新增
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),  // ← 新增
    },
  },
})
```

### 4.2 修改 `src/index.css`

將原本的 Vite 預設 CSS 內容全部替換成 Tailwind v4 import。

```css
/* 刪除所有原有內容，只保留這一行 */
@import "tailwindcss";
```

> **ℹ️ 說明**：Tailwind v4 採用 CSS-first 架構，不再需要 `@tailwind base / components / utilities` 三行語法，也不需要 `tailwind.config.js`。

### 4.3 修改 `tsconfig.json`

加入 `baseUrl` 及 `paths`，讓 TypeScript 認識 `@` 路徑別名。

```json
{
  "compilerOptions": {
    "baseUrl": ".",          // ← 新增
    "paths": {
      "@/*": ["./src/*"]     // ← 新增
    },
    // ... 其餘原有設定保持不變
  }
}
```

---

## 5. 初始化 shadcn/ui

完成 Section 4 所有設定後，執行以下指令：

```bash
npx shadcn@latest init -t vite
```

互動式問答選項說明：

| 問題 | 建議選項 |
|------|---------|
| Select a component library | Radix |
| Which preset would you like to use? | Nova（或依個人喜好） |

> **✅ 成功標誌**：看到 `√ Preflight checks` `√ Verifying framework` `√ Validating Tailwind CSS` `√ Validating import alias` 全部打勾即表示成功。

### 5.1 新增第一個元件

```bash
npx shadcn@latest add button
```

---

## 6. 驗證安裝

### 6.1 啟動開發伺服器

```bash
npm run dev
```

瀏覽器開啟 `http://localhost:5173`，確認頁面正常顯示。

### 6.2 測試 shadcn Button

修改 `src/App.tsx` 加入 Button 測試：

```tsx
import { Button } from '@/components/ui/button'

function App() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Button>Hello shadcn!</Button>
    </div>
  )
}

export default App
```

---

## 7. 完整指令速查表

所有安裝指令依正確執行順序排列：

| 指令 | 說明 |
|------|------|
| `npm create vite@latest my-app -- --template react-ts` | 建立 Vite React TypeScript 專案 |
| `cd my-app` | 進入專案目錄 |
| `npm install` | 安裝基礎相依套件 |
| `npm install electron --save-dev` | 安裝 Electron |
| `npm install electron-builder --save-dev` | 安裝 Electron 打包工具 |
| `npm install vite-plugin-electron --save-dev` | 安裝 Vite-Electron 整合 plugin |
| `npm install electron-is-dev` | 安裝環境偵測工具 |
| `npm install tailwindcss @tailwindcss/vite` | 安裝 Tailwind CSS v4 |
| `npm install shadcn class-variance-authority clsx tailwind-merge lucide-react tw-animate-css` | 安裝 shadcn/ui 相關套件 |
| `npm install zustand` | 安裝狀態管理 |
| `npm install @radix-ui/react-icons` | 安裝 Radix Icons |
| `npm install -D @types/node` | 安裝 Node.js 型別定義 |
| （手動修改 `vite.config.ts`） | 加入 `tailwindcss()` plugin 及 `@` alias |
| （手動修改 `src/index.css`） | 替換為 `@import "tailwindcss"` |
| （手動修改 `tsconfig.json`） | 加入 `baseUrl` 及 `paths` |
| `npx shadcn@latest init -t vite` | 初始化 shadcn/ui（Vite 專用旗標） |
| `npx shadcn@latest add button` | 新增 Button 元件 |
| `npm run dev` | 啟動開發伺服器 |

---

## 8. 常見錯誤排查

| 錯誤訊息 | 解決方式 |
|---------|---------|
| No Tailwind CSS configuration found | 確認 `vite.config.ts` 已加入 `tailwindcss()` plugin，且 `index.css` 已改為 `@import "tailwindcss"` |
| No import alias found in your tsconfig.json | 確認 `tsconfig.json` 已加入 `baseUrl` 與 `paths` 設定 |
| Cannot find module 'path' | 執行 `npm install -D @types/node` |
| shadcn init 仍然失敗 | 使用 `npx shadcn@latest init -t vite`（加上 `-t vite` 旗標） |
| Tailwind class 無效果 | 確認 `index.css` 已匯入到 `main.tsx`，且只有一行 `@import "tailwindcss"` |

---

## 9. 技術補充：Tailwind v3 vs v4 差異

| 項目 | Tailwind v3 | Tailwind v4 |
|------|-------------|-------------|
| 設定檔 | `tailwind.config.js` | 不需要（CSS-first） |
| CSS 入口語法 | `@tailwind base/components/utilities` | `@import "tailwindcss"` |
| Vite 整合 | postcss plugin | `@tailwindcss/vite` plugin |
| 安裝指令 | `npm i tailwindcss postcss autoprefixer` | `npm i tailwindcss @tailwindcss/vite` |

---

*--- 安裝完成，開始開發 ---*
