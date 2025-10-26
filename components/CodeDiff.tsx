'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeDiffProps {
  before: string;
  after: string;
  language?: string;
  fileName?: string;
}

export default function CodeDiff({ before, after, language = 'javascript', fileName }: CodeDiffProps) {
  const [view, setView] = useState<'split' | 'unified'>('split');

  const beforeLines = before.split('\n');
  const afterLines = after.split('\n');

  // Simple diff algorithm (can be replaced with a library like diff-match-patch)
  const getDiff = () => {
    const maxLen = Math.max(beforeLines.length, afterLines.length);
    const diff: Array<{ type: 'added' | 'removed' | 'unchanged'; line: string; lineNum: number }> = [];

    for (let i = 0; i < maxLen; i++) {
      const beforeLine = beforeLines[i];
      const afterLine = afterLines[i];

      if (beforeLine === afterLine) {
        diff.push({ type: 'unchanged', line: beforeLine || '', lineNum: i + 1 });
      } else {
        if (beforeLine !== undefined) {
          diff.push({ type: 'removed', line: beforeLine, lineNum: i + 1 });
        }
        if (afterLine !== undefined) {
          diff.push({ type: 'added', line: afterLine, lineNum: i + 1 });
        }
      }
    }

    return diff;
  };

  const diff = getDiff();

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
          </svg>
          <span className="text-sm font-medium text-gray-700">{fileName || 'Code Changes'}</span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setView('split')}
            className={`px-3 py-1 text-xs rounded ${
              view === 'split' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Split
          </button>
          <button
            onClick={() => setView('unified')}
            className={`px-3 py-1 text-xs rounded ${
              view === 'unified' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Unified
          </button>
        </div>
      </div>

      {/* Diff Content */}
      <div className="overflow-auto max-h-[600px]">
        {view === 'split' ? (
          <div className="grid grid-cols-2 divide-x divide-gray-200">
            {/* Before */}
            <div className="bg-red-50">
              <div className="px-4 py-2 bg-red-100 border-b border-red-200 text-xs font-semibold text-red-800">
                Before
              </div>
              <SyntaxHighlighter
                language={language}
                style={vscDarkPlus}
                showLineNumbers
                customStyle={{ margin: 0, background: 'transparent' }}
              >
                {before}
              </SyntaxHighlighter>
            </div>

            {/* After */}
            <div className="bg-green-50">
              <div className="px-4 py-2 bg-green-100 border-b border-green-200 text-xs font-semibold text-green-800">
                After
              </div>
              <SyntaxHighlighter
                language={language}
                style={vscDarkPlus}
                showLineNumbers
                customStyle={{ margin: 0, background: 'transparent' }}
              >
                {after}
              </SyntaxHighlighter>
            </div>
          </div>
        ) : (
          <div className="font-mono text-xs">
            {diff.map((item, idx) => (
              <div
                key={idx}
                className={`flex ${
                  item.type === 'added'
                    ? 'bg-green-50'
                    : item.type === 'removed'
                    ? 'bg-red-50'
                    : 'bg-white'
                }`}
              >
                <span
                  className={`inline-block w-12 text-right pr-3 select-none ${
                    item.type === 'added'
                      ? 'text-green-600'
                      : item.type === 'removed'
                      ? 'text-red-600'
                      : 'text-gray-400'
                  }`}
                >
                  {item.lineNum}
                </span>
                <span
                  className={`inline-block w-6 text-center select-none font-bold ${
                    item.type === 'added'
                      ? 'text-green-600'
                      : item.type === 'removed'
                      ? 'text-red-600'
                      : 'text-gray-300'
                  }`}
                >
                  {item.type === 'added' ? '+' : item.type === 'removed' ? '-' : ' '}
                </span>
                <span className="flex-1 px-2 py-0.5">{item.line}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
