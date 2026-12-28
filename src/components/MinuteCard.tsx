import { ArrowRight, Building2, Calendar, MessageSquare } from 'lucide-react';
import { CATEGORY_MAP, STANCE_MAP } from '../constants/taxonomy';
import type { MinuteItem } from '../types/municipality';

interface MinuteCardProps {
  item: MinuteItem;
  onOpen: (item: MinuteItem) => void;
  onTagClick: (tag: string) => void;
}

export function MinuteCard({ item, onOpen, onTagClick }: MinuteCardProps) {
  const cat = CATEGORY_MAP[item.category];
  const stance = STANCE_MAP[item.city_stance];

  return (
    <article
      className="paper-card paper-card-hover p-5 flex flex-col gap-3 cursor-pointer"
      onClick={() => onOpen(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(item);
        }
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
          >
            {cat.label}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-paper-muted)] text-[var(--color-ink-secondary)]">
            {item.meeting_type === 'plenary' ? '本会議' : '常任委員会'}
          </span>
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${stance.badgeBg} ${stance.badgeText} ${stance.badgeBorder}`}
        >
          {stance.label}
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="text-lg font-bold text-[var(--color-ink)] leading-snug m-0">
          {item.plain_title}
        </h3>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] leading-snug m-0">
          {item.title}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-ink-muted)]">
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          {item.date} / {item.session_label}
        </span>
        <span>{item.meeting_name}</span>
      </div>

      <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0 border-l-2 border-[var(--color-line-strong)] pl-3">
        {item.plain_explanation}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--color-ink-secondary)] bg-[var(--color-paper)] rounded-lg px-3 py-2">
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <MessageSquare className="w-3.5 h-3.5 text-[var(--color-ai)] shrink-0" aria-hidden="true" />
          <span className="truncate">
            質問：{item.questioner.name}
            {item.questioner.faction ? `（${item.questioner.faction}）` : ''}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <Building2 className="w-3.5 h-3.5 text-[var(--color-asagi)] shrink-0" aria-hidden="true" />
          <span className="truncate">担当：{item.department}</span>
        </span>
      </div>

      <div className="flex items-end justify-between gap-3 pt-1 mt-auto">
        <div className="flex flex-wrap gap-1.5">
          {item.tags.slice(0, 4).map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTagClick(tag);
              }}
              className="text-[11px] px-2 py-0.5 rounded bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] transition-colors cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--color-ai)] whitespace-nowrap shrink-0">
          詳しく読む
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </span>
      </div>
    </article>
  );
}
