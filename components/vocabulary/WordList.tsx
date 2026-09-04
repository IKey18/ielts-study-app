'use client';
import { useState, useMemo } from 'react';
import type { VocabCard, CardState } from '@/types';
import { Chip, StatusDot, SectionLabel } from '@/components/ui';

const FILTERS: { id: CardState | 'all'; label: string }[] = [
  { id: 'all',      label: 'All' },
  { id: 'new',      label: 'New' },
  { id: 'learning', label: 'Learning' },
  { id: 'review',   label: 'Review' },
  { id: 'mastered', label: 'Mastered' },
];

interface Props {
  cards:        VocabCard[];
  onWordDetail: (card: VocabCard) => void;
}

export function WordList({ cards, onWordDetail }: Props) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<CardState | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return cards.filter(c => {
      if (filter !== 'all' && c.state !== filter) return false;
      if (q && !c.word.toLowerCase().includes(q) && !c.meaning.includes(q)) return false;
      return true;
    }).slice(0, 200);
  }, [cards, search, filter]);

  const counts = useMemo(() => ({
    all:      cards.length,
    new:      cards.filter(c => c.state === 'new').length,
    learning: cards.filter(c => c.state === 'learning').length,
    review:   cards.filter(c => c.state === 'review').length,
    mastered: cards.filter(c => c.state === 'mastered').length,
  }), [cards]);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <SectionLabel>Vocabulary</SectionLabel>
        <h1 className="text-2xl font-ui font-bold text-ink mt-1 mb-5">単語リスト</h1>

        {/* Search */}
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="単語・意味で検索..."
          className="w-full bg-surface border border-border rounded-xl px-4 py-2.5 text-[13px] font-ui text-ink placeholder:text-ink-faint outline-none focus:border-border-strong mb-4"
        />

        {/* Filters */}
        <div className="flex gap-2 flex-wrap mb-5">
          {FILTERS.map(f => (
            <Chip key={f.id} active={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label} <span className="ml-1 text-[10px] opacity-60">{counts[f.id]}</span>
            </Chip>
          ))}
        </div>

        {/* List */}
        <div className="space-y-1.5">
          {filtered.map(card => (
            <button
              key={card.id}
              onClick={() => onWordDetail(card)}
              className="w-full flex items-center gap-3 bg-surface border border-border rounded-xl px-4 py-3 hover:border-border-strong transition-colors text-left"
            >
              <StatusDot state={card.state} />
              <div className="flex-1 min-w-0">
                <span className="text-[14px] font-en font-semibold text-ink">{card.word}</span>
                {card.pos && <span className="ml-1.5 text-[11px] font-ui text-ink-faint">{card.pos}</span>}
              </div>
              <span className="text-[13px] font-jp text-ink-soft truncate max-w-[140px]">{card.meaning}</span>
              <span className="text-[10px] text-ink-faint">→</span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-ink-faint font-jp py-12">該当なし</p>
          )}
        </div>

        {filtered.length === 200 && (
          <p className="text-center text-[11px] font-ui text-ink-faint mt-4">上位200件を表示中</p>
        )}
      </div>
    </div>
  );
}
