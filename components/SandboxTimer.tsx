'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

interface SandboxTimerProps {
  sandboxCreatedAt?: Date | null;
  onExpiringSoon?: () => void;
  onExpired?: () => void;
  timeoutMinutes?: number;
}

export default function SandboxTimer({ 
  sandboxCreatedAt, 
  onExpiringSoon,
  onExpired,
  timeoutMinutes = 5 
}: SandboxTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [hasWarned, setHasWarned] = useState(false);

  useEffect(() => {
    if (!sandboxCreatedAt) {
      setTimeRemaining(null);
      setHasWarned(false);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const created = new Date(sandboxCreatedAt).getTime();
      const elapsed = now - created;
      const timeout = timeoutMinutes * 60 * 1000;
      const remaining = timeout - elapsed;

      if (remaining <= 0) {
        setTimeRemaining(0);
        clearInterval(interval);
        if (onExpired) {
          onExpired();
        }
      } else {
        setTimeRemaining(remaining);

        // Warn at 1 minute remaining
        if (remaining <= 60000 && !hasWarned) {
          setHasWarned(true);
          toast.warning('Sandbox expires in 1 minute. Your work will be saved.');
          if (onExpiringSoon) {
            onExpiringSoon();
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [sandboxCreatedAt, timeoutMinutes, hasWarned, onExpiringSoon, onExpired]);

  if (!timeRemaining) return null;

  const minutes = Math.floor(timeRemaining / 60000);
  const seconds = Math.floor((timeRemaining % 60000) / 1000);

  const isExpiringSoon = timeRemaining <= 60000;
  const isWarning = timeRemaining <= 120000;

  return (
    <div 
      className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
        isExpiringSoon 
          ? 'bg-red-100 text-red-700 border border-red-200' 
          : isWarning
          ? 'bg-orange-100 text-orange-700 border border-orange-200'
          : 'bg-gray-100 text-gray-600 border border-gray-200'
      }`}
      title="Sandbox will automatically refresh when expired"
    >
      <svg 
        width="14" 
        height="14" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2"
        className={isExpiringSoon ? 'animate-pulse' : ''}
      >
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
      <span>
        {minutes}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
}
