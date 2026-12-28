import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { CATEGORIES, STANCES } from '../constants/taxonomy';
import type { CategoryKey, MeetingType, SessionMeta, StanceKey } from '../types/municipality';

const QUERY_SYNC_DEBOUNCE_MS = 150;

interface FilterBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  selectedCategory: CategoryKey | '';
  onCategoryChange: (cat: CategoryKey | '') => void;
  selectedSession: string;
  onSessionChange: (sid: string) => void;
  selectedMeetingType: MeetingType | '';
  onMeetingTypeChange: (mt: MeetingType | '') => void;
  selectedStance: StanceKey | '';
  onStanceChange: (st: StanceKey | '') => void;
  sortBy: 'date_desc' | 'date_asc';
  onSortChange: (sort: 'date_desc' | 'date_asc') => void;
  sessions: SessionMeta[];
  categoryCounts: Record<string, number>;
  totalCount: number;
  filteredCount: number;
  onReset: () => void;
}

export function FilterBar({
  query,
  onQueryChange,
  selectedCategory,
  onCategoryChange,
  selectedSession,
  onSessionChange,
  selectedMeetingType,
  onMeetingTypeChange,
  selectedStance,
  onStanceChange,
  sortBy,
  onSortChange,
  sessions,
  categoryCounts,
  totalCount,
  filteredCount,
  onReset,
}: FilterBarProps) {
  // Keep input state local so <input> updates synchronously on every keystroke.
  // Binding value directly to useSearchParams causes async startTransition updates
  // under HashRouter, which breaks Japanese IME composition (romaji and flick input).
  const [inputValue, setInputValue] = useState(query);
  const isComposingRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const lastSentQueryRef = useRef(query);
  const onQueryChangeRef = useRef(onQueryChange);

  useEffect(() => {
    onQueryChangeRef.current = onQueryChange;
  }, [onQueryChange]);

  const cancelDebounce = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  const commitQuery = (next: string) => {
    cancelDebounce();
    if (next === lastSentQueryRef.current) return;
    lastSentQueryRef.current = next;
    onQueryChangeRef.current(next);
  };

  const scheduleQuery = (next: string) => {
    cancelDebounce();
    if (next === '') {
      commitQuery('');
      return;
    }
    if (next === lastSentQueryRef.current) return;
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      lastSentQueryRef.current = next;
      onQueryChangeRef.current(next);
    }, QUERY_SYNC_DEBOUNCE_MS);
  };

  useEffect(() => {
    if (query === lastSentQueryRef.current) return;
    cancelDebounce();
    lastSentQueryRef.current = query;
    if (!isComposingRef.current) {
      setInputValue(query);
    }
  }, [query]);

  useEffect(() => cancelDebounce, []);

  const handleClear = () => {
    isComposingRef.current = false;
    setInputValue('');
    commitQuery('');
  };

  const handleReset = () => {
    cancelDebounce();
    isComposingRef.current = false;
    lastSentQueryRef.current = '';
    setInputValue('');
    onReset();
  };

  const hasFilters = Boolean(
    inputValue.trim() || query.trim() || selectedCategory || selectedSession || selectedMeetingType || selectedStance,
  );

  return (
    <section
      aria-label="議事録の検索と絞り込み"
      className="paper-card p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <label htmlFor="minutes-search-input" className="sr-only">
            キーワード検索
          </label>
          <Search
            className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="minutes-search-input"
            type="text"
            role="searchbox"
            inputMode="search"
            value={inputValue}
            onChange={(e) => {
              const next = e.target.value;
              setInputValue(next);
              if (isComposingRef.current || (e.nativeEvent as InputEvent).isComposing) {
                cancelDebounce();
                return;
              }
              scheduleQuery(next);
            }}
            onCompositionStart={() => {
              isComposingRef.current = true;
              cancelDebounce();
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              const next = e.currentTarget.value;
              setInputValue(next);
              commitQuery(next);
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' &&
                !isComposingRef.current &&
                !e.nativeEvent.isComposing &&
                e.nativeEvent.keyCode !== 229
              ) {
                commitQuery(e.currentTarget.value);
              }
            }}
            placeholder="キーワードで検索（例：自治会、町内会、教職員、給食、防災、デマンド交通）"
            className="w-full pl-10 pr-9 py-2.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:bg-white focus:border-[var(--color-ai)] focus:outline-none transition-colors"
          />
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="検索キーワードをクリア"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {hasFilters && (
          <button
            type="button"
            id="filter-reset-btn"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[var(--color-line-strong)] bg-white hover:bg-[var(--color-paper-muted)] text-sm font-medium text-[var(--color-ink-secondary)] whitespace-nowrap cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            条件をリセット
          </button>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <p className="text-xs font-semibold text-[var(--color-ink-muted)] m-0">
            カテゴリで絞り込む
          </p>
          <p className="text-[11px] text-[var(--color-ink-muted)] m-0">
            ※件数は主カテゴリ・関連カテゴリの両方を含む延べ件数
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            id="cat-filter-all"
            onClick={() => onCategoryChange('')}
            aria-pressed={selectedCategory === ''}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
              selectedCategory === ''
                ? 'bg-[var(--color-ai)] text-white border-[var(--color-ai)]'
                : 'bg-[var(--color-paper)] text-[var(--color-ink-secondary)] border-[var(--color-line-strong)] hover:bg-[var(--color-paper-muted)]'
            }`}
          >
            すべて
            <span
              className={`text-[11px] px-1.5 py-0.2 rounded-full tabular-nums ${
                selectedCategory === ''
                  ? 'bg-white/20 text-white'
                  : 'bg-[var(--color-line)] text-[var(--color-ink-secondary)]'
              }`}
            >
              {totalCount}
            </span>
          </button>
          {CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.key] ?? 0;
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                id={`cat-filter-${cat.key}`}
                onClick={() => onCategoryChange(active ? '' : cat.key)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--color-ai)] text-white border-[var(--color-ai)]'
                    : 'bg-white text-[var(--color-ink)] border-[var(--color-line-strong)] hover:bg-[var(--color-paper-muted)]'
                }`}
              >
                {cat.label}
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full tabular-nums ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-[var(--color-paper-muted)] text-[var(--color-ink-muted)]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1 border-t border-[var(--color-line)]">
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
          定例会・時期
          <select
            id="session-filter"
            value={selectedSession}
            onChange={(e) => onSessionChange(e.target.value)}
            className="mt-0.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] cursor-pointer focus:bg-white focus:border-[var(--color-ai)] focus:outline-none"
          >
            <option value="">すべての定例会</option>
            {sessions.map((s) => (
              <option key={s.session_id} value={s.session_id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
          会議種別
          <select
            id="meeting-type-filter"
            value={selectedMeetingType}
            onChange={(e) => onMeetingTypeChange(e.target.value as MeetingType | '')}
            className="mt-0.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] cursor-pointer focus:bg-white focus:border-[var(--color-ai)] focus:outline-none"
          >
            <option value="">本会議・常任委員会 すべて</option>
            <option value="plenary">本会議（一般質問・施政方針等）</option>
            <option value="committee">常任委員会（議案・請願・質疑）</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
          市のスタンス
          <select
            id="stance-filter"
            value={selectedStance}
            onChange={(e) => onStanceChange(e.target.value as StanceKey | '')}
            className="mt-0.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] cursor-pointer focus:bg-white focus:border-[var(--color-ai)] focus:outline-none"
          >
            <option value="">すべてのスタンス</option>
            {STANCES.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--color-ink-muted)]">
          並び替え
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as 'date_desc' | 'date_asc')}
            className="mt-0.5 rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] px-3 py-2 text-sm text-[var(--color-ink)] cursor-pointer focus:bg-white focus:border-[var(--color-ai)] focus:outline-none"
          >
            <option value="date_desc">開催日が新しい順</option>
            <option value="date_asc">開催日が古い順</option>
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between text-xs sm:text-sm text-[var(--color-ink-secondary)]">
        <p className="m-0 tabular-nums">
          該当：<strong className="text-[var(--color-ai)] text-base">{filteredCount}</strong> 件
          <span className="text-[var(--color-ink-muted)]">（全 {totalCount} 件中）</span>
        </p>
        <p className="m-0 hidden sm:block text-xs text-[var(--color-ink-muted)]">
          カードをクリックすると、やさしい解説・用語辞典・担当課・公式リンクを表示します
        </p>
      </div>
    </section>
  );
}
