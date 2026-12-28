import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { BookOpen, ChevronDown, ExternalLink, FileText, Landmark } from 'lucide-react';
import { useCitiesIndex } from '../hooks/useMunicipalityData';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { slug } = useParams<{ slug?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: citiesData } = useCitiesIndex();
  const [fontSize, setFontSize] = useState<'normal' | 'large'>(() => {
    try {
      return localStorage.getItem('gikai_font_size') === 'large' ? 'large' : 'normal';
    } catch {
      return 'normal';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
    try {
      localStorage.setItem('gikai_font_size', fontSize);
    } catch {
      // ignore storage errors
    }
  }, [fontSize]);

  const cities = citiesData?.cities ?? [];
  const activeCity = cities.find((c) => c.slug === slug);
  const isMinutesPage = Boolean(slug) && location.pathname.endsWith('/minutes');

  const handleCityChange = (nextSlug: string) => {
    if (!nextSlug) {
      navigate('/');
      return;
    }
    navigate(isMinutesPage ? `/${nextSlug}/minutes` : `/${nextSlug}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[var(--color-line)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between gap-2 sm:gap-3 h-15 sm:h-16 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2 text-[var(--color-ai)] hover:text-[var(--color-ai-hover)] transition-colors shrink-0 min-w-0"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[var(--color-ai)] text-white shrink-0">
                <Landmark className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight whitespace-nowrap">
                <span className="font-heading font-bold text-sm sm:text-lg tracking-tight">
                  自治体リサーチ
                </span>
                <span className="hidden sm:block text-[11px] font-medium text-[var(--color-ink-muted)] tracking-wider">
                  議会・市政 市民向け解説ポータル
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
              {cities.length > 0 && (
                <div className="relative min-w-0">
                  <label htmlFor="city-switcher" className="sr-only">
                    表示する市区町村を切り替え
                  </label>
                  <select
                    id="city-switcher"
                    value={slug ?? ''}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="appearance-none max-w-[116px] sm:max-w-none truncate bg-[var(--color-paper)] hover:bg-[var(--color-paper-muted)] border border-[var(--color-line-strong)] rounded-lg pl-2 sm:pl-3 pr-6 sm:pr-8 py-1.5 text-xs sm:text-sm font-medium text-[var(--color-ink)] cursor-pointer transition-colors"
                  >
                    <option value="">自治体一覧</option>
                    {cities.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.prefecture}{c.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--color-ink-muted)] pointer-events-none absolute right-1.5 sm:right-2.5 top-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  />
                </div>
              )}

              <div
                className="flex items-center rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] p-0.5 text-xs font-medium shrink-0"
                role="group"
                aria-label="文字サイズ切替"
              >
                <button
                  type="button"
                  id="font-size-normal"
                  onClick={() => setFontSize('normal')}
                  aria-pressed={fontSize === 'normal'}
                  className={`px-2 sm:px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    fontSize === 'normal'
                      ? 'bg-[var(--color-ai)] text-white'
                      : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-paper-muted)]'
                  }`}
                >
                  標準
                </button>
                <button
                  type="button"
                  id="font-size-large"
                  onClick={() => setFontSize('large')}
                  aria-pressed={fontSize === 'large'}
                  className={`px-2 sm:px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    fontSize === 'large'
                      ? 'bg-[var(--color-ai)] text-white'
                      : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-paper-muted)]'
                  }`}
                >
                  大
                </button>
              </div>
            </div>
          </div>

          {activeCity && (
            <nav
              aria-label={`${activeCity.name}のページ切替`}
              className="flex items-center gap-0.5 sm:gap-1 border-t border-[var(--color-line)] -mx-3 px-3 sm:mx-0 sm:px-0 overflow-x-auto thin-scroll"
            >
              <Link
                to={`/${activeCity.slug}`}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                  !isMinutesPage
                    ? 'border-[var(--color-ai)] text-[var(--color-ai)]'
                    : 'border-transparent text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:border-[var(--color-line-strong)]'
                }`}
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">概要・財政</span>
                <span className="hidden sm:inline">概要・財政・トピック</span>
              </Link>
              <Link
                to={`/${activeCity.slug}/minutes`}
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                  isMinutesPage
                    ? 'border-[var(--color-ai)] text-[var(--color-ai)]'
                    : 'border-transparent text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:border-[var(--color-line-strong)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">議事録分析</span>
                <span className="hidden sm:inline">議会議事録の分析</span>
                <span className="ml-0.5 text-[11px] sm:text-xs px-1.5 py-0.5 rounded-full bg-[var(--color-ai-light)] text-[var(--color-ai)] tabular-nums">
                  {activeCity.minutes_count}件
                </span>
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-[var(--color-line)] bg-[var(--color-paper-muted)] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5 text-sm text-[var(--color-ink-secondary)]">
          <div className="rounded-lg border border-[var(--color-line-strong)] bg-white/80 px-4 py-3 text-xs sm:text-sm leading-relaxed">
            <strong className="text-[var(--color-ink)]">免責・データ利用上の注意：</strong>
            当サイトは各市区町村が公開している公式ホームページ・財政資料・議会議事録をもとに、AI支援を活用して高校生〜一般市民にも分かりやすく整理した
            <strong>非公式の参考情報</strong>
            です。政治的中立を保つため論評は行わず、質問内容・市の答弁を事実ベースで要約していますが、表現の簡略化に伴い細部が省略される場合があります。正確な原文・最新状況は各自治体の公式資料・公式会議録検索システムを必ずご確認ください。
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--color-ink-muted)]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {activeCity && (
                <>
                  <a
                    href={activeCity.official_hp_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--color-ai)] underline underline-offset-2"
                  >
                    {activeCity.name}公式HP
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <a
                    href={activeCity.official_minutes_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[var(--color-ai)] underline underline-offset-2"
                  >
                    {activeCity.name}議会 会議録検索
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </>
              )}
              <a
                href="https://github.com/takokkuma/gikai-research"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:text-[var(--color-ai)] underline underline-offset-2"
              >
                GitHub（データ構造・ソースコード）
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
            <p className="m-0">最終データ更新: {citiesData?.updated_at ?? '—'}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
