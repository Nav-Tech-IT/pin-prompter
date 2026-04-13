'use client';

import Image from 'next/image';
import { useCallback, useState } from 'react';
import {
  ACCENT_COLORS,
  ADJECTIVES,
  AUDIENCES,
  CATEGORIES,
  type CategoryId,
  MOODS,
  NUMBERS,
  PROMPT_STYLES,
  ROOMS_BY_CATEGORY,
  TRENDING_WORDS,
  YEARS,
} from '../lib/options';
import {
  detectCategory,
  detectRoom,
  type GeneratedPrompt,
  generatePrompts,
  parseKeyword,
} from '../lib/prompts';
import { PromptCard } from './PromptCard';
import { useToast } from './Toast';

/* ─── small reusable pieces ─────────────────────────────────────────────── */

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition"
    />
  );
}

/* ─── main component ─────────────────────────────────────────────────────── */

export function PinPrompter() {
  const { showToast } = useToast();

  /* form state */
  const [keyword, setKeyword] = useState('');
  const [number, setNumber]   = useState('15');
  const [topic, setTopic]     = useState('');
  const [subtopic, setSubtopic] = useState('Ideas');
  const [category, setCategory] = useState<CategoryId>('interior');
  const [room, setRoom]       = useState('Living Room');
  const [adjective, setAdjective] = useState('Cozy');
  const [audience, setAudience]   = useState('Homeowners');
  const [color, setColor]     = useState('Soft Pink');
  const [year, setYear]       = useState('2026');
  const [trending, setTrending]   = useState('Trending');
  const [brandName, setBrandName] = useState('');
  const [selectedMood, setSelectedMood] = useState('');
  const [seoBoost, setSeoBoost] = useState(false);
  const [selectedStyles, setSelectedStyles] = useState<string[]>(
    PROMPT_STYLES.map((s) => s.id),
  );

  /* ui state */
  const [advancedOpen, setAdvancedOpen] = useState(false);

  /* results */
  const [prompts, setPrompts] = useState<GeneratedPrompt[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  /* ── handlers ────────────────────────────────────────────────────────── */

  const handleSmartParse = useCallback(() => {
    if (!keyword.trim()) {
      showToast('Enter a keyword first', 'info');
      return;
    }
    const parsed = parseKeyword(keyword.trim());
    setNumber(parsed.number);
    setTopic(parsed.topic);
    setSubtopic(parsed.subtopic);

    // Auto-switch category when the keyword signals a different one
    const detectedCat = detectCategory(parsed.topic);
    const activeCat = detectedCat ?? category;
    if (detectedCat && detectedCat !== category) {
      setCategory(detectedCat);
    }

    // Detect the best room within the (possibly new) category
    const detectedRoom = detectRoom(parsed.topic, ROOMS_BY_CATEGORY[activeCat]);
    setRoom(detectedRoom ?? ROOMS_BY_CATEGORY[activeCat][0]);

    showToast('Fields auto-filled from keyword!', 'success');
  }, [keyword, category, showToast]);

  const handleCategoryChange = useCallback((cat: CategoryId) => {
    setCategory(cat);
    setRoom(ROOMS_BY_CATEGORY[cat][0]);
  }, []);

  const handleMoodSelect = useCallback(
    (moodId: string) => {
      if (selectedMood === moodId) {
        setSelectedMood('');
        return;
      }
      const mood = MOODS.find((m) => m.id === moodId);
      if (mood) {
        setSelectedMood(moodId);
        setAdjective(mood.adjective);
        setColor(mood.color);
        showToast(`Mood "${mood.label}" applied`, 'info');
      }
    },
    [selectedMood, showToast],
  );

  const toggleStyle = useCallback((id: string) => {
    setSelectedStyles((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }, []);

  const handleGenerate = useCallback(() => {
    if (!topic.trim()) {
      showToast('Please enter a topic first!', 'error');
      return;
    }
    if (selectedStyles.length === 0) {
      showToast('Select at least one style!', 'error');
      return;
    }

    const generated = generatePrompts({
      number, topic, subtopic, room, adjective,
      audience, color, year, trending, seoBoost, selectedStyles, category, brandName,
    });

    setPrompts(generated);
    setHasGenerated(true);
    showToast(`${generated.length} prompts generated!`, 'success');

    setTimeout(() => {
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  }, [
    number, topic, subtopic, room, adjective,
    audience, color, year, trending, seoBoost, selectedStyles, showToast,
  ]);

  const handleCopyAll = useCallback(() => {
    if (!prompts.length) return;
    const text = prompts
      .map((p, i) => `PROMPT ${i + 1}: ${p.name}\n${p.prompt}`)
      .join('\n\n---\n\n');
    navigator.clipboard.writeText(text).then(() => {
      showToast(`All ${prompts.length} prompts copied!`, 'success');
    }).catch(() => showToast('Copy failed. Try again.', 'error'));
  }, [prompts, showToast]);

  const rooms = ROOMS_BY_CATEGORY[category];

  /* ── render ──────────────────────────────────────────────────────────── */

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <Image src="/logo.png" alt="Pin Prompter" width={36} height={36} className="rounded-xl" />
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">Pin Prompter</h1>
            <p className="text-xs text-gray-500 mt-0.5">Generate scroll-stopping Pinterest pin prompts</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 space-y-4">

        {/* ── Configure + Style selector ──────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* LEFT: Configure */}
          <section className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-4">

            {/* Keyword input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSmartParse()}
                placeholder='Paste keyword — e.g. "21 Cozy Bedroom Ideas"'
                className="flex-1 px-3 py-2.5 rounded-xl border border-gray-200 text-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition"
              />
              <button
                onClick={handleSmartParse}
                className="px-4 py-2.5 bg-rose-600 text-white font-semibold text-sm rounded-xl hover:bg-rose-700 active:bg-rose-800 transition-colors whitespace-nowrap"
              >
                Auto-Fill ↓
              </button>
            </div>

            {/* Category */}
            <div>
              <Label>Category</Label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      category === cat.id
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-rose-300 hover:text-rose-600'
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Number + Year */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Number</Label>
                <input
                  type="number"
                  min="1"
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  list="number-suggestions"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition"
                />
                <datalist id="number-suggestions">
                  {NUMBERS.map((n) => <option key={n} value={n} />)}
                </datalist>
              </div>
              <div>
                <Label>Year</Label>
                <Select value={year} onChange={setYear} options={YEARS} />
              </div>
            </div>

            {/* Mood */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label>Mood</Label>
                {selectedMood && (
                  <span className="text-xs text-gray-400">
                    {adjective} · {color}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MOODS.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => handleMoodSelect(mood.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedMood === mood.id ? mood.activeClass : mood.inactiveClass
                    }`}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
            </div>

            {/* SEO Boost + Advanced on same row */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setSeoBoost((v) => !v);
                  showToast(seoBoost ? 'SEO Boost off' : 'SEO Boost on', 'info');
                }}
                aria-pressed={seoBoost}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  seoBoost
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <span>⚡</span> SEO Boost
              </button>

              <button
                onClick={() => setAdvancedOpen((v) => !v)}
                className="flex-1 flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors text-xs font-medium text-gray-500"
              >
                <span>Advanced settings</span>
                <svg
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform ${advancedOpen ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Advanced fields */}
            {advancedOpen && (
              <div className="space-y-3 pt-1 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Topic</Label>
                    <TextInput value={topic} onChange={setTopic} placeholder="Cozy Bedroom" />
                  </div>
                  <div>
                    <Label>Subtopic</Label>
                    <TextInput value={subtopic} onChange={setSubtopic} placeholder="Ideas" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Room / Subject</Label>
                    <Select value={room} onChange={setRoom} options={rooms} />
                  </div>
                  <div>
                    <Label>Audience</Label>
                    <Select value={audience} onChange={setAudience} options={AUDIENCES} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Adjective</Label>
                    <Select
                      value={adjective}
                      onChange={(v) => { setAdjective(v); setSelectedMood(''); }}
                      options={ADJECTIVES}
                    />
                  </div>
                  <div>
                    <Label>Accent Color</Label>
                    <Select
                      value={color}
                      onChange={(v) => { setColor(v); setSelectedMood(''); }}
                      options={ACCENT_COLORS}
                    />
                  </div>
                </div>
                <div>
                  <Label>Trending Word</Label>
                  <Select value={trending} onChange={setTrending} options={TRENDING_WORDS} />
                </div>
                <div>
                  <Label>Website / Brand Name</Label>
                  <TextInput
                    value={brandName}
                    onChange={setBrandName}
                    placeholder="e.g. mysite.com or @handle"
                  />
                </div>
              </div>
            )}
          </section>

          {/* RIGHT: Style Selector */}
          <section className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Styles</p>
              <div className="flex gap-3 text-xs">
                <button
                  onClick={() => setSelectedStyles(PROMPT_STYLES.map((s) => s.id))}
                  className="text-rose-600 font-medium hover:underline"
                >
                  All
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={() => setSelectedStyles([])}
                  className="text-gray-500 hover:underline"
                >
                  None
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-1 overflow-y-auto max-h-105">
              {PROMPT_STYLES.map((style, i) => {
                const checked = selectedStyles.includes(style.id);
                return (
                  <label
                    key={style.id}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer border transition-colors select-none ${
                      checked
                        ? 'bg-rose-50 border-rose-200'
                        : 'bg-gray-50 border-transparent hover:border-gray-200'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStyle(style.id)}
                      className="sr-only"
                    />
                    <span
                      className={`shrink-0 w-4 h-4 rounded flex items-center justify-center border-2 transition-colors ${
                        checked ? 'bg-rose-500 border-rose-500' : 'bg-white border-gray-300'
                      }`}
                    >
                      {checked && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-800">
                        <span className="text-gray-400 mr-1">{String(i + 1).padStart(2, '0')}.</span>
                        {style.name}
                      </p>
                      <p className="text-xs text-gray-400">{style.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <p className="text-xs text-center text-gray-400 mt-3 pt-3 border-t border-gray-100">
              {selectedStyles.length} / {PROMPT_STYLES.length} selected
            </p>
          </section>
        </div>

        {/* ── Generate Button ──────────────────────────────────────────── */}
        <div className="flex justify-center">
          <button
            onClick={handleGenerate}
            disabled={selectedStyles.length === 0}
            className="px-8 py-3 bg-rose-600 text-white font-bold text-sm rounded-xl shadow-md shadow-rose-200 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            <span>⚡</span>
            Generate {selectedStyles.length > 0 ? selectedStyles.length : ''} Prompt{selectedStyles.length !== 1 ? 's' : ''}
          </button>
        </div>

        {/* ── Results ─────────────────────────────────────────────────── */}
        {hasGenerated && prompts.length > 0 && (
          <section id="results" className="space-y-4 pb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                Generated Prompts
                <span className="ml-2 text-sm font-normal text-gray-500">({prompts.length})</span>
              </h2>
              <button
                onClick={handleCopyAll}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white text-sm font-semibold rounded-xl hover:bg-gray-700 active:bg-gray-800 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prompts.map((p, i) => (
                <PromptCard key={p.id} prompt={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
