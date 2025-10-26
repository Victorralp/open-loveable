/**
 * Session persistence utility
 * Saves and restores user progress to prevent data loss
 */

export interface SessionData {
  sandboxId?: string;
  sandboxUrl?: string;
  chatHistory?: any[];
  generatedCode?: string;
  lastGeneratedCode?: string;
  targetUrl?: string;
  selectedModel?: string;
  selectedStyle?: string;
  timestamp: number;
}

const SESSION_KEY = 'open-lovable-session';
const MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

export function saveSession(data: Partial<SessionData>): void {
  try {
    const existing = loadSession();
    const updated: SessionData = {
      ...existing,
      ...data,
      timestamp: Date.now()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('[SessionStorage] Failed to save session:', error);
  }
}

export function loadSession(): SessionData | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (!stored) return null;

    const data: SessionData = JSON.parse(stored);
    
    // Check if session is too old
    if (Date.now() - data.timestamp > MAX_AGE_MS) {
      clearSession();
      return null;
    }

    return data;
  } catch (error) {
    console.error('[SessionStorage] Failed to load session:', error);
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error('[SessionStorage] Failed to clear session:', error);
  }
}

export function hasSession(): boolean {
  return loadSession() !== null;
}

// Auto-save hook
export function useAutoSave(data: Partial<SessionData>, debounceMs = 1000) {
  if (typeof window === 'undefined') return;

  let timeoutId: NodeJS.Timeout;

  const save = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      saveSession(data);
    }, debounceMs);
  };

  save();

  return () => clearTimeout(timeoutId);
}
