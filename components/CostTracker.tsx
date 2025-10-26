'use client';

import { useState, useEffect } from 'react';

interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  model: string;
  timestamp: number;
}

interface CostTrackerProps {
  className?: string;
}

// Approximate pricing per 1M tokens (as of 2024)
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'gpt-4': { input: 30, output: 60 },
  'gpt-4-turbo': { input: 10, output: 30 },
  'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
  'claude-3-opus': { input: 15, output: 75 },
  'claude-3-sonnet': { input: 3, output: 15 },
  'claude-3-haiku': { input: 0.25, output: 1.25 },
  'gemini-pro': { input: 0.5, output: 1.5 },
  'groq-llama': { input: 0.1, output: 0.1 },
};

export default function CostTracker({ className = '' }: CostTrackerProps) {
  const [usage, setUsage] = useState<TokenUsage[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Load from localStorage
    const stored = localStorage.getItem('token-usage');
    if (stored) {
      try {
        setUsage(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load token usage:', e);
      }
    }

    // Listen for new usage events
    const handleUsage = (event: CustomEvent<TokenUsage>) => {
      setUsage((prev) => {
        const updated = [...prev, event.detail];
        localStorage.setItem('token-usage', JSON.stringify(updated));
        return updated;
      });
    };

    window.addEventListener('token-usage' as any, handleUsage);
    return () => window.removeEventListener('token-usage' as any, handleUsage);
  }, []);

  const calculateCost = () => {
    return usage.reduce((total, item) => {
      const pricing = MODEL_PRICING[item.model] || { input: 1, output: 2 };
      const inputCost = (item.inputTokens / 1_000_000) * pricing.input;
      const outputCost = (item.outputTokens / 1_000_000) * pricing.output;
      return total + inputCost + outputCost;
    }, 0);
  };

  const totalTokens = usage.reduce(
    (acc, item) => acc + item.inputTokens + item.outputTokens,
    0
  );

  const totalCost = calculateCost();

  const clearUsage = () => {
    setUsage([]);
    localStorage.removeItem('token-usage');
  };

  if (usage.length === 0) return null;

  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm ${className}`}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
          <span className="text-sm font-medium text-gray-700">API Usage</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-500">
              {(totalTokens / 1000).toFixed(1)}K tokens
            </div>
            <div className="text-sm font-semibold text-gray-900">
              ${totalCost.toFixed(4)}
            </div>
          </div>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </div>
      </button>

      {isExpanded && (
        <div className="border-t border-gray-200">
          <div className="p-3 space-y-2 max-h-64 overflow-y-auto">
            {usage.slice().reverse().map((item, idx) => {
              const pricing = MODEL_PRICING[item.model] || { input: 1, output: 2 };
              const inputCost = (item.inputTokens / 1_000_000) * pricing.input;
              const outputCost = (item.outputTokens / 1_000_000) * pricing.output;
              const itemCost = inputCost + outputCost;

              return (
                <div key={idx} className="flex items-center justify-between text-xs py-1">
                  <div className="flex-1">
                    <div className="font-medium text-gray-700">{item.model}</div>
                    <div className="text-gray-500">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-600">
                      {((item.inputTokens + item.outputTokens) / 1000).toFixed(1)}K
                    </div>
                    <div className="font-medium text-gray-900">
                      ${itemCost.toFixed(4)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="p-3 border-t border-gray-200 flex justify-between items-center">
            <button
              onClick={clearUsage}
              className="text-xs text-red-600 hover:text-red-700 font-medium"
            >
              Clear History
            </button>
            <div className="text-xs text-gray-500">
              {usage.length} requests
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to track token usage
export function trackTokenUsage(model: string, inputTokens: number, outputTokens: number) {
  const event = new CustomEvent('token-usage', {
    detail: {
      model,
      inputTokens,
      outputTokens,
      timestamp: Date.now()
    }
  });
  window.dispatchEvent(event);
}
