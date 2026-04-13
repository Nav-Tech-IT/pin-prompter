'use client';

import { useState } from 'react';
import type { GeneratedPrompt } from '../lib/prompts';
import { useToast } from './Toast';

const CARD_THEMES: Record<
  string,
  { card: string; badge: string; copyBtn: string; text: string; expandBtn: string }
> = {
  'centered-serif': {
    card:     'border-violet-200 bg-violet-50',
    badge:    'bg-violet-100 text-violet-700',
    copyBtn:  'bg-white text-violet-700 border-violet-200 hover:bg-violet-100',
    text:     'text-violet-900',
    expandBtn:'text-violet-500 hover:text-violet-700',
  },
  'bold-sans': {
    card:     'border-blue-200 bg-blue-50',
    badge:    'bg-blue-100 text-blue-700',
    copyBtn:  'bg-white text-blue-700 border-blue-200 hover:bg-blue-100',
    text:     'text-blue-900',
    expandBtn:'text-blue-500 hover:text-blue-700',
  },
  'decorative-script': {
    card:     'border-pink-200 bg-pink-50',
    badge:    'bg-pink-100 text-pink-700',
    copyBtn:  'bg-white text-pink-700 border-pink-200 hover:bg-pink-100',
    text:     'text-pink-900',
    expandBtn:'text-pink-500 hover:text-pink-700',
  },
  'editorial-box': {
    card:     'border-stone-200 bg-stone-50',
    badge:    'bg-stone-200 text-stone-700',
    copyBtn:  'bg-white text-stone-700 border-stone-200 hover:bg-stone-100',
    text:     'text-stone-800',
    expandBtn:'text-stone-500 hover:text-stone-700',
  },
  'color-stack': {
    card:     'border-orange-200 bg-orange-50',
    badge:    'bg-orange-100 text-orange-700',
    copyBtn:  'bg-white text-orange-700 border-orange-200 hover:bg-orange-100',
    text:     'text-orange-900',
    expandBtn:'text-orange-500 hover:text-orange-700',
  },
  'portrait-accent': {
    card:     'border-emerald-200 bg-emerald-50',
    badge:    'bg-emerald-100 text-emerald-700',
    copyBtn:  'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    text:     'text-emerald-900',
    expandBtn:'text-emerald-500 hover:text-emerald-700',
  },
  'moody-mixed': {
    card:     'border-gray-700 bg-gray-900',
    badge:    'bg-gray-700 text-gray-200',
    copyBtn:  'bg-gray-700 text-gray-200 border-gray-600 hover:bg-gray-600',
    text:     'text-gray-300',
    expandBtn:'text-gray-400 hover:text-gray-200',
  },
  'elegant-mixed': {
    card:     'border-amber-200 bg-amber-50',
    badge:    'bg-amber-100 text-amber-700',
    copyBtn:  'bg-white text-amber-700 border-amber-200 hover:bg-amber-100',
    text:     'text-amber-900',
    expandBtn:'text-amber-500 hover:text-amber-700',
  },
  'all-caps-bold': {
    card:     'border-rose-200 bg-rose-50',
    badge:    'bg-rose-100 text-rose-700',
    copyBtn:  'bg-white text-rose-700 border-rose-200 hover:bg-rose-100',
    text:     'text-rose-900',
    expandBtn:'text-rose-500 hover:text-rose-700',
  },
  'layered-pastel': {
    card:     'border-purple-200 bg-purple-50',
    badge:    'bg-purple-100 text-purple-700',
    copyBtn:  'bg-white text-purple-700 border-purple-200 hover:bg-purple-100',
    text:     'text-purple-900',
    expandBtn:'text-purple-500 hover:text-purple-700',
  },
};

const FALLBACK_THEME = CARD_THEMES['editorial-box'];

const PREVIEW_LENGTH = 180;

interface PromptCardProps {
  prompt: GeneratedPrompt;
  index: number;
}

export function PromptCard({ prompt, index }: PromptCardProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const theme = CARD_THEMES[prompt.id] ?? FALLBACK_THEME;
  const isLong = prompt.prompt.length > PREVIEW_LENGTH;
  const displayText =
    !expanded && isLong
      ? prompt.prompt.slice(0, PREVIEW_LENGTH).trimEnd() + '…'
      : prompt.prompt;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.prompt);
      setCopied(true);
      showToast(`"${prompt.name}" copied!`, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Failed to copy. Please try again.', 'error');
    }
  };

  return (
    <div className={`rounded-2xl border p-4 flex flex-col gap-3 ${theme.card}`}>
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${theme.badge}`}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className={`text-sm font-semibold truncate ${prompt.id === 'moody-mixed' ? 'text-white' : 'text-gray-900'}`}>
            {prompt.name}
          </h3>
        </div>

        <button
          onClick={handleCopy}
          className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            copied
              ? 'bg-emerald-500 text-white border-emerald-500'
              : theme.copyBtn
          }`}
        >
          {copied ? (
            <>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>

      {/* Prompt text */}
      <p className={`text-xs leading-relaxed ${theme.text}`}>
        {displayText}
      </p>

      {/* Show more / less */}
      {isLong && (
        <button
          onClick={() => setExpanded((v) => !v)}
          className={`text-xs font-medium text-left ${theme.expandBtn}`}
        >
          {expanded ? '▲ Show less' : '▼ Show more'}
        </button>
      )}
    </div>
  );
}
