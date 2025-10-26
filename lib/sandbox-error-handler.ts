/**
 * Centralized sandbox error handling utility
 * Detects and handles sandbox expiration (410 errors)
 */

export interface SandboxError {
  status?: number;
  code?: string;
  message?: string;
  response?: {
    status?: number;
  };
}

export function isSandboxStopped(error: any): boolean {
  if (!error) return false;
  
  // Check various error formats
  return (
    error.status === 410 ||
    error.response?.status === 410 ||
    error.code === 'SANDBOX_STOPPED' ||
    error.message?.includes('410') ||
    error.message?.includes('sandbox_stopped') ||
    error.message?.includes('Sandbox has stopped') ||
    error.message?.includes('no longer available')
  );
}

export function getSandboxErrorMessage(error: any): string {
  if (isSandboxStopped(error)) {
    return 'Your workspace expired. Creating a fresh one...';
  }
  
  if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
    return 'Network connection issue. Please check your internet.';
  }
  
  if (error.status === 503) {
    return 'Service temporarily unavailable. Retrying...';
  }
  
  if (error.status === 401 || error.status === 403) {
    return 'Authentication failed. Please check your API keys.';
  }
  
  if (error.status === 429) {
    return 'Rate limit exceeded. Please wait a moment.';
  }
  
  return error.message || 'An unexpected error occurred';
}

export async function withSandboxErrorHandling<T>(
  operation: () => Promise<T>,
  onSandboxStopped?: () => Promise<void>,
  retryCount = 1
): Promise<T> {
  try {
    return await operation();
  } catch (error: any) {
    if (isSandboxStopped(error) && onSandboxStopped && retryCount > 0) {
      console.log('[SandboxErrorHandler] Sandbox stopped, attempting recreation...');
      await onSandboxStopped();
      // Retry the operation once after recreation
      return withSandboxErrorHandling(operation, onSandboxStopped, retryCount - 1);
    }
    throw error;
  }
}
