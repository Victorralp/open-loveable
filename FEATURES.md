# New Features Added

This document outlines all the new features and improvements added to Open Lovable.

## 🎯 Critical Improvements

### 1. Automatic Sandbox Recreation
**Location:** `lib/sandbox-error-handler.ts`

Automatically detects when a sandbox has stopped (410 error) and recreates it without user intervention.

```typescript
import { withSandboxErrorHandling, isSandboxStopped } from '@/lib/sandbox-error-handler';

// Wrap API calls to auto-handle sandbox errors
await withSandboxErrorHandling(
  () => fetch('/api/some-endpoint'),
  async () => await createSandbox() // Auto-recreate on 410
);
```

### 2. Sandbox Timeout Warning
**Location:** `components/SandboxTimer.tsx`

Shows a countdown timer indicating when the sandbox will expire (default: 5 minutes).

```tsx
import SandboxTimer from '@/components/SandboxTimer';

<SandboxTimer 
  sandboxCreatedAt={sandboxData?.createdAt}
  onExpiringSoon={() => toast.warning('Sandbox expiring soon!')}
  onExpired={() => createNewSandbox()}
/>
```

### 3. Offline Detection
**Location:** `hooks/useOnlineStatus.ts`

Automatically detects network connectivity and shows warnings.

```tsx
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

const isOnline = useOnlineStatus();
// Shows toast when offline/online
```

## 💾 Data Persistence

### 4. Session Storage
**Location:** `lib/session-storage.ts`

Saves user progress to localStorage to prevent data loss on refresh.

```typescript
import { saveSession, loadSession } from '@/lib/session-storage';

// Auto-save progress
saveSession({
  sandboxId,
  chatHistory,
  generatedCode,
  timestamp: Date.now()
});

// Restore on page load
const session = loadSession();
```

## 🎨 UI Components

### 5. Code Diff Viewer
**Location:** `components/CodeDiff.tsx`

Shows before/after comparison when AI edits code.

```tsx
import CodeDiff from '@/components/CodeDiff';

<CodeDiff 
  before={oldCode}
  after={newCode}
  language="javascript"
  fileName="App.jsx"
/>
```

### 6. Loading Skeletons
**Location:** `components/LoadingSkeleton.tsx`

Beautiful loading states instead of blank screens.

```tsx
import LoadingSkeleton, { SearchResultsSkeleton } from '@/components/LoadingSkeleton';

{isLoading ? <SearchResultsSkeleton /> : <Results />}
```

### 7. Download with Fallback
**Location:** `components/DownloadProject.tsx`

Downloads project as ZIP, with fallback to individual files if sandbox expired.

```tsx
import DownloadProject from '@/components/DownloadProject';

<DownloadProject 
  files={generatedFiles}
  projectName="my-app"
/>
```

### 8. Cost Tracker
**Location:** `components/CostTracker.tsx`

Tracks API usage and estimated costs.

```tsx
import CostTracker, { trackTokenUsage } from '@/components/CostTracker';

// Track usage
trackTokenUsage('gpt-4', 1000, 500);

// Display tracker
<CostTracker />
```

## ⌨️ Productivity Features

### 9. Undo/Redo
**Location:** `hooks/useUndoRedo.ts`

Full undo/redo support for AI-generated code.

```tsx
import { useUndoRedo } from '@/hooks/useUndoRedo';

const { value, set, undo, redo, canUndo, canRedo } = useUndoRedo({
  initialValue: '',
  maxHistory: 50
});
```

### 10. Keyboard Shortcuts
**Location:** `hooks/useKeyboardShortcuts.ts`

Global keyboard shortcuts for common actions.

```tsx
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

useKeyboardShortcuts([
  {
    key: 's',
    ctrl: true,
    description: 'Save project',
    action: () => downloadProject()
  },
  {
    key: 'k',
    ctrl: true,
    description: 'Open command palette',
    action: () => setCommandPaletteOpen(true)
  }
]);
```

### 11. Command Palette
**Location:** `components/CommandPalette.tsx`

Quick access to all actions via Cmd/Ctrl+K.

```tsx
import CommandPalette from '@/components/CommandPalette';

<CommandPalette commands={[
  {
    id: 'new-sandbox',
    label: 'Create New Sandbox',
    description: 'Start a fresh workspace',
    action: () => createSandbox(),
    category: 'Sandbox'
  }
]} />
```

## 🌙 Theme Support

### 12. Dark Mode
**Location:** `components/ThemeProvider.tsx`

Full dark mode support with system preference detection.

```tsx
import { ThemeProvider, ThemeToggle, useTheme } from '@/components/ThemeProvider';

// Wrap app
<ThemeProvider>
  <App />
</ThemeProvider>

// Toggle button
<ThemeToggle />

// Use in components
const { theme, setTheme, resolvedTheme } = useTheme();
```

## 📋 Usage Examples

### Complete Integration Example

```tsx
'use client';

import { useState } from 'react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { withSandboxErrorHandling } from '@/lib/sandbox-error-handler';
import { saveSession, loadSession } from '@/lib/session-storage';
import SandboxTimer from '@/components/SandboxTimer';
import DownloadProject from '@/components/DownloadProject';
import CommandPalette from '@/components/CommandPalette';
import CostTracker from '@/components/CostTracker';
import { ThemeToggle } from '@/components/ThemeProvider';

export default function GenerationPage() {
  const isOnline = useOnlineStatus();
  const { value: code, set: setCode, undo, redo, canUndo, canRedo } = useUndoRedo({
    initialValue: '',
    maxHistory: 50
  });

  // Keyboard shortcuts
  useKeyboardShortcuts([
    { key: 'z', ctrl: true, description: 'Undo', action: undo },
    { key: 'y', ctrl: true, description: 'Redo', action: redo },
    { key: 's', ctrl: true, description: 'Download', action: downloadProject }
  ]);

  // Auto-save
  useEffect(() => {
    saveSession({ generatedCode: code });
  }, [code]);

  return (
    <div>
      <header>
        <SandboxTimer sandboxCreatedAt={sandboxData?.createdAt} />
        <CostTracker />
        <ThemeToggle />
      </header>

      <main>
        {/* Your content */}
      </main>

      <footer>
        <DownloadProject files={files} />
      </footer>

      <CommandPalette commands={commands} />
    </div>
  );
}
```

## 🚀 Next Steps

To fully integrate these features:

1. **Update generation page** to use all new components
2. **Add command palette** with all available actions
3. **Integrate cost tracking** in AI API calls
4. **Add dark mode styles** to existing components
5. **Test keyboard shortcuts** across the app

## 📝 Notes

- All components are fully typed with TypeScript
- Dark mode uses Tailwind's `dark:` classes
- Session storage auto-expires after 24 hours
- Keyboard shortcuts don't trigger in input fields
- Cost tracking uses approximate pricing (update as needed)
