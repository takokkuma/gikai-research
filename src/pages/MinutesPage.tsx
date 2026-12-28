import { useCallback, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { useCityMinutes } from '../hooks/useMunicipalityData';
import { FilterBar } from '../components/FilterBar';
import { MinuteCard } from '../components/MinuteCard';
import { MinuteDetailModal } from '../components/MinuteDetailModal';
import type { CategoryKey, MeetingType, MinuteItem, StanceKey } from '../types/municipality';

const VALID_CATEGORIES = new Set<string>([
  'community',
  'education',
  'childcare',
  'welfare',
  'urban',
  'environment',
  'finance',
  'economy',
]);

const VALID_STANCES = new Set<string>(['advancing', 'considering', 'cautious', 'ongoing']);

export function MinutesPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, loading, error } = useCityMinutes(slug);

  const query = searchParams.get('q') ?? '';
  const rawCat = searchParams.get('category') ?? '';
  const selectedCategory = (VALID_CATEGORIES.has(rawCat) ? rawCat : '') as CategoryKey | '';
  const selectedSession = searchParams.get('session') ?? '';
  const rawMeeting = searchParams.get('meeting') ?? '';
  const selectedMeetingType = (
    rawMeeting === 'plenary' || rawMeeting === 'committee' ? rawMeeting : ''
  ) as MeetingType | '';
  const rawStance = searchParams.get('stance') ?? '';
  const selectedStance = (VALID_STANCES.has(rawStance) ? rawStance : '') as StanceKey | '';
  const sortBy = searchParams.get('sort') === 'date_asc' ? 'date_asc' : 'date_desc';
  const activeItemId = searchParams.get('item') ?? '';

  const updateParam = useCallback(
    (key: string, value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) {
            next.set(key, value);
          } else {
            next.delete(key);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const resetFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of data?.items ?? []) {
      const matched = new Set<string>([item.category, ...item.sub_categories]);
      for (const key of matched) {
        counts[key] = (counts[key] ?? 0) + 1;
      }
    }
    return counts;
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/[\s\u3000]+/)
      .filter(Boolean);

    const list = data.items.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory && !item.sub_categories.includes(selectedCategory)) {
        return false;
      }
      if (selectedSession && item.session_id !== selectedSession) {
        return false;
      }
      if (selectedMeetingType && item.meeting_type !== selectedMeetingType) {
        return false;
      }
      if (selectedStance && item.city_stance !== selectedStance) {
        return false;
      }
      if (tokens.length > 0) {
        const haystack = [
          item.title,
          item.plain_title,
          item.meeting_name,
          item.session_label,
          item.summary_3lines.join(' '),
          item.issue_detail,
          item.city_response,
          item.plain_explanation,
          item.department,
          item.related_plan,
          item.questioner.name,
          item.questioner.faction,
          item.respondents.join(' '),
          item.tags.join(' '),
          item.glossary.map((g) => `${g.term} ${g.meaning}`).join(' '),
        ]
          .join(' ')
          .toLowerCase();
        return tokens.every((tok) => haystack.includes(tok));
      }
      return true;
    });

    list.sort((a, b) => {
      const cmp = a.date.localeCompare(b.date);
      return sortBy === 'date_asc' ? cmp : -cmp;
    });
    return list;
  }, [data, query, selectedCategory, selectedSession, selectedMeetingType, selectedStance, sortBy]);

  const activeItem: MinuteItem | null = useMemo(() => {
    if (!activeItemId || !data) return null;
    return data.items.find((it) => it.id === activeItemId) ?? null;
  }, [activeItemId, data]);

  const handleOpenItem = (item: MinuteItem) => updateParam('item', item.id);
  const handleCloseModal = () => updateParam('item', '');
  const handleTagClick = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('q', tag);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-24 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
        <div className="h-44 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-52 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="paper-card p-6 space-y-3 border-[#e4bcbc] bg-[var(--color-akacha-light)] text-[#842e2c]">
        <p className="font-bold m-0">議事録データを読み込めませんでした</p>
        <p className="text-sm m-0">{error ?? '指定された自治体が見つかりません。'}</p>
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold underline">
          自治体一覧へ戻る
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link
          to={`/${data.city_slug}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-ink-muted)] hover:text-[var(--color-ai)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          {data.city_name}の概要・財政ページへ戻る
        </Link>
        <div className="space-y-1">
          <p className="section-eyebrow m-0">Assembly Minutes Analysis</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] m-0">
            {data.city_name}議会 議事録のやさしい分析
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed m-0">
            対象期間：{data.period_label}（全 {data.items.length} 件／本会議の一般質問・代表質問・施政方針＋常任委員会の重要議案・請願）。高校生でも分かる解説と、地域・学校の関係者が確認したい担当課・今後の予定を整理しています。
          </p>
        </div>
      </header>

      <FilterBar
        query={query}
        onQueryChange={(q) => updateParam('q', q)}
        selectedCategory={selectedCategory}
        onCategoryChange={(cat) => updateParam('category', cat)}
        selectedSession={selectedSession}
        onSessionChange={(sid) => updateParam('session', sid)}
        selectedMeetingType={selectedMeetingType}
        onMeetingTypeChange={(mt) => updateParam('meeting', mt)}
        selectedStance={selectedStance}
        onStanceChange={(st) => updateParam('stance', st)}
        sortBy={sortBy}
        onSortChange={(sort) => updateParam('sort', sort)}
        sessions={data.sessions}
        categoryCounts={categoryCounts}
        totalCount={data.items.length}
        filteredCount={filteredItems.length}
        onReset={resetFilters}
      />

      {filteredItems.length === 0 ? (
        <div className="paper-card p-10 text-center space-y-3">
          <SearchX className="w-8 h-8 text-[var(--color-ink-muted)] mx-auto" aria-hidden="true" />
          <p className="font-bold text-[var(--color-ink)] m-0">
            条件に一致する議題が見つかりませんでした
          </p>
          <p className="text-sm text-[var(--color-ink-muted)] m-0">
            キーワードを短くするか、カテゴリ・定例会・スタンスの絞り込みを外してお試しください。
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-[var(--color-ai)] text-white text-sm font-semibold cursor-pointer hover:bg-[var(--color-ai-hover)]"
          >
            すべての議題を表示
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredItems.map((item) => (
            <MinuteCard
              key={item.id}
              item={item}
              onOpen={handleOpenItem}
              onTagClick={handleTagClick}
            />
          ))}
        </div>
      )}

      <MinuteDetailModal
        item={activeItem}
        onClose={handleCloseModal}
        onTagClick={handleTagClick}
      />
    </div>
  );
}
