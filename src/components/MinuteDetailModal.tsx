import { useEffect, useState } from 'react';
import {
  BookOpen,
  Building2,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  X,
} from 'lucide-react';
import { CATEGORY_MAP, STANCE_MAP } from '../constants/taxonomy';
import type { MinuteItem } from '../types/municipality';

interface MinuteDetailModalProps {
  item: MinuteItem | null;
  onClose: () => void;
  onTagClick: (tag: string) => void;
}

export function MinuteDetailModal({ item, onClose, onTagClick }: MinuteDetailModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  useEffect(() => {
    setCopied(false);
  }, [item?.id]);

  if (!item) return null;

  const cat = CATEGORY_MAP[item.category];
  const stance = STANCE_MAP[item.city_stance];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="minute-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] bg-[var(--color-surface)] rounded-xl border border-[var(--color-line-strong)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 border-b border-[var(--color-line)] bg-[var(--color-paper)]">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
              >
                {cat.label}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${stance.badgeBg} ${stance.badgeText} ${stance.badgeBorder}`}
              >
                {stance.label}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-[var(--color-line)] text-[var(--color-ink-secondary)]">
                {item.meeting_type === 'plenary' ? '本会議' : '常任委員会'}
              </span>
            </div>
            <div className="space-y-1">
              <h2
                id="minute-detail-title"
                className="text-xl sm:text-2xl font-bold text-[var(--color-ink)] leading-snug m-0"
              >
                {item.plain_title}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[var(--color-ink-muted)] leading-snug m-0">
                {item.title}
              </p>
            </div>
            <p className="text-xs text-[var(--color-ink-muted)] m-0 tabular-nums">
              {item.date} ・ {item.session_label} ・ {item.meeting_name}
            </p>
          </div>

          <button
            type="button"
            id="modal-close-btn"
            onClick={onClose}
            aria-label="詳細を閉じる"
            className="shrink-0 p-2 rounded-lg text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-muted)] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto thin-scroll px-5 sm:px-7 py-5 space-y-6 text-sm sm:text-base">
          {/* High schooler plain explanation */}
          <section className="rounded-lg bg-[var(--color-asagi-light)]/75 border border-[#b9dcd7] p-4 space-y-1.5">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#0c5c55] font-sans m-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              高校生でも分かるやさしい解説
            </h3>
            <p className="text-sm text-[var(--color-ink)] leading-relaxed m-0">
              {item.plain_explanation}
            </p>
          </section>

          {/* 3-line summary */}
          <section className="rounded-lg bg-[var(--color-ai-light)]/70 border border-[#c8d7e6] p-4 space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-[var(--color-ai)] font-sans m-0">
              3行でわかる要点
            </h3>
            <ol className="space-y-1.5 pl-5 m-0 text-[var(--color-ink)] text-sm leading-relaxed">
              {item.summary_3lines.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ol>
          </section>

          {/* Issue & Response */}
          <section className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--color-ink)] font-sans m-0">
                背景と課題（質問・指摘）
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] m-0">
                質問者：{item.questioner.name}
                {item.questioner.faction ? `（${item.questioner.faction}）` : ''}
              </p>
              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0 whitespace-pre-line">
                {item.issue_detail}
              </p>
            </div>

            <div className="space-y-1.5 pt-4 border-t border-[var(--color-line)]">
              <h3 className="text-sm font-bold text-[var(--color-ink)] font-sans m-0">
                市の回答・方針
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] m-0">
                答弁：{item.respondents.join('、')}
              </p>
              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0 whitespace-pre-line">
                {item.city_response}
              </p>
              <p className="text-xs font-medium text-[var(--color-ai)] bg-[var(--color-paper)] rounded-md px-3 py-2 m-0 mt-2">
                スタンスの根拠：{item.city_stance_note}
              </p>
            </div>
          </section>

          {/* Practical memo for community / school stakeholders */}
          <section className="rounded-lg border border-[var(--color-line)] bg-[var(--color-paper)] p-4">
            <h3 className="text-xs font-bold tracking-wider text-[var(--color-ink-muted)] font-sans mb-3 m-0">
              地域・学校・市民が確認したい実務メモ
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm m-0">
              <div className="space-y-0.5">
                <dt className="flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-muted)]">
                  <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                  担当部署
                </dt>
                <dd className="m-0 font-medium text-[var(--color-ink)]">{item.department}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-muted)]">
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  関連計画・制度
                </dt>
                <dd className="m-0 font-medium text-[var(--color-ink)]">{item.related_plan}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="flex items-center gap-1 text-xs font-semibold text-[var(--color-ink-muted)]">
                  <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                  今後の予定・時期
                </dt>
                <dd className="m-0 font-medium text-[var(--color-ink)]">{item.timeline}</dd>
              </div>
            </dl>
          </section>

          {/* Glossary */}
          {item.glossary.length > 0 && (
            <section className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--color-ink)] font-sans m-0">
                <BookOpen className="w-4 h-4 text-[var(--color-ai)]" aria-hidden="true" />
                専門用語ミニ辞典
              </h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 m-0">
                {item.glossary.map((g) => (
                  <div
                    key={g.term}
                    className="rounded-lg border border-[var(--color-line)] bg-white px-3.5 py-2.5"
                  >
                    <dt className="text-xs font-bold text-[var(--color-ai)]">{g.term}</dt>
                    <dd className="text-xs text-[var(--color-ink-secondary)] leading-relaxed m-0 mt-0.5">
                      {g.meaning}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  onTagClick(tag);
                  onClose();
                }}
                className="text-xs px-2.5 py-1 rounded-full bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] cursor-pointer transition-colors"
              >
                #{tag}
              </button>
            ))}
          </div>

          <p className="text-[11px] text-[var(--color-ink-muted)] m-0 pt-2 border-t border-[var(--color-line)]">
            ※本要約はAI支援による非公式の参考情報です。正確な発言内容・表現は下の公式議事録原文をご確認ください。
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-7 py-3.5 border-t border-[var(--color-line)] bg-[var(--color-paper)]">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--color-line-strong)] bg-white hover:bg-[var(--color-paper-muted)] text-xs sm:text-sm font-medium text-[var(--color-ink-secondary)] cursor-pointer transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[var(--color-asagi)]" aria-hidden="true" />
                リンクをコピーしました
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                この議題のURLをコピー
              </>
            )}
          </button>

          <a
            href={item.source.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--color-ai)] hover:bg-[var(--color-ai-hover)] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            公式議事録（原文）を開く
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
