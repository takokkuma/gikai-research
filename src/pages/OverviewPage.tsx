import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarClock,
  ExternalLink,
  Landmark,
  Layers,
  Users,
  Wallet,
} from 'lucide-react';
import { useCityFiscalDetail, useCityOverview } from '../hooks/useMunicipalityData';
import { CATEGORY_MAP, CHART_PALETTE } from '../constants/taxonomy';
import { PopulationChart } from '../components/PopulationChart';
import { BreakdownBarChart, FiscalTrendCharts } from '../components/FiscalCharts';
import { FiscalIndicatorCard } from '../components/FiscalIndicatorCard';
import {
  FiscalDrilldownDrawer,
  type DrilldownInitialState,
} from '../components/FiscalDrilldownDrawer';

export function OverviewPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading, error } = useCityOverview(slug);
  const [breakdownTab, setBreakdownTab] = useState<'purpose' | 'nature'>('purpose');
  const [drilldown, setDrilldown] = useState<DrilldownInitialState | null>(null);
  const hasFiscalDetail = Boolean(data?.finance.has_fiscal_detail);
  const fiscalDetailState = useCityFiscalDetail(slug, hasFiscalDetail && Boolean(drilldown));

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
          ))}
        </div>
        <div className="h-80 rounded-xl bg-[var(--color-paper-muted)] animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="paper-card p-6 space-y-3 border-[#e4bcbc] bg-[var(--color-akacha-light)] text-[#842e2c]">
        <p className="font-bold m-0">自治体のデータを読み込めませんでした</p>
        <p className="text-sm m-0">{error ?? '指定された自治体が見つかりません。'}</p>
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold underline">
          自治体一覧へ戻る
        </Link>
      </div>
    );
  }

  const { meta, overview, finance, recent_topics } = data;
  const totalSeats = overview.city_profile.council_factions.reduce((s, f) => s + f.seats, 0);
  const perCapitaDiff =
    finance.general_account.per_capita_expenditure_yen -
    finance.general_account.per_capita_tax_yen;
  const maxPerCapita = Math.max(
    finance.general_account.per_capita_expenditure_yen,
    finance.general_account.per_capita_tax_yen,
    1,
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-12">
      {/* Header banner */}
      <header className="space-y-5 border-b border-[var(--color-line)] pb-7">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <p className="section-eyebrow m-0">{meta.prefecture} ・ 市政リサーチレポート</p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)] m-0">
              {meta.name}の概要・財政・直近のトピック
            </h1>
            <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed m-0">
              {overview.summary}
            </p>
          </div>

          <Link
            to={`/${meta.slug}/minutes`}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[var(--color-ai)] hover:bg-[var(--color-ai-hover)] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            議会議事録の分析へ
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-ink-muted)]">
          <div className="flex flex-wrap items-center gap-2">
            <span>データ基準：{meta.data_as_of}</span>
            <span aria-hidden="true">／</span>
            <span>更新日：{meta.last_updated}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSection('section-overview')}
              className="px-3 py-1 rounded-full bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] font-medium cursor-pointer transition-colors"
            >
              1. 概要・人口
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-finance')}
              className="px-3 py-1 rounded-full bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] font-medium cursor-pointer transition-colors"
            >
              2. 財政
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-topics')}
              className="px-3 py-1 rounded-full bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] font-medium cursor-pointer transition-colors"
            >
              3. 直近のトピック
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-sources')}
              className="px-3 py-1 rounded-full bg-[var(--color-paper-muted)] hover:bg-[var(--color-ai-light)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ai)] font-medium cursor-pointer transition-colors"
            >
              出典一覧
            </button>
          </div>
        </div>
      </header>

      {/* SECTION 1: OVERVIEW */}
      <section id="section-overview" className="space-y-6 scroll-mt-32">
        <div className="space-y-1">
          <p className="section-eyebrow m-0">01 / Overview</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] m-0">
            市の概要と人口・議会体制
          </h2>
        </div>

        {/* Highlight KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {overview.highlights.map((kpi) => (
            <div key={kpi.label} className="paper-card p-5 space-y-1.5">
              <p className="text-xs font-semibold text-[var(--color-ink-muted)] m-0">{kpi.label}</p>
              <p className="m-0 flex items-baseline gap-1 font-sans">
                <span className="text-3xl font-bold text-[var(--color-ai)] tabular-nums">
                  {kpi.value}
                </span>
                <span className="text-sm font-medium text-[var(--color-ink-secondary)]">
                  {kpi.unit}
                </span>
              </p>
              <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed m-0">
                {kpi.note}
              </p>
            </div>
          ))}
        </div>

        {/* Population trend + Context */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="paper-card p-5 lg:col-span-2 space-y-3">
            <div>
              <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                総人口と高齢化率の推移
              </h3>
              <p className="text-xs text-[var(--color-ink-muted)] m-0 mt-0.5">
                棒グラフ：総人口（人）／ 折れ線：65歳以上の割合（％）
              </p>
            </div>
            <PopulationChart data={overview.population_trend} />
          </div>

          <div className="paper-card p-5 space-y-4">
            <div className="space-y-1.5">
              <h3 className="flex items-center gap-1.5 text-base font-bold text-[var(--color-ink)] m-0">
                <Users className="w-4 h-4 text-[var(--color-ai)]" aria-hidden="true" />
                人口構造から見えること
              </h3>
              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
                {overview.demographics_context}
              </p>
            </div>
            <div className="pt-3 border-t border-[var(--color-line)] space-y-1.5">
              <h4 className="text-xs font-bold text-[var(--color-ink-muted)] font-sans m-0">
                まちの立地と特徴
              </h4>
              <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
                {overview.city_profile.geography_and_character}
              </p>
            </div>
          </div>
        </div>

        {/* Comprehensive plan & Governance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="paper-card p-5 space-y-4">
            <div>
              <p className="text-xs font-bold text-[var(--color-asagi)] m-0">
                {overview.city_profile.comprehensive_plan.period}
              </p>
              <h3 className="text-lg font-bold text-[var(--color-ink)] m-0 mt-0.5">
                {overview.city_profile.comprehensive_plan.title}
              </h3>
            </div>
            <blockquote className="m-0 rounded-lg bg-[var(--color-asagi-light)]/70 border-l-4 border-[var(--color-asagi)] px-4 py-3 text-base font-bold text-[var(--color-ink)] font-heading">
              「{overview.city_profile.comprehensive_plan.vision}」
            </blockquote>
            <div>
              <p className="text-xs font-semibold text-[var(--color-ink-muted)] mb-2 m-0">
                重点政策・計画の柱
              </p>
              <ul className="space-y-1.5 pl-5 m-0 text-sm text-[var(--color-ink-secondary)]">
                {overview.city_profile.comprehensive_plan.pillars.map((pillar) => (
                  <li key={pillar} className="leading-relaxed">
                    {pillar}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="paper-card p-5 space-y-4">
            <h3 className="flex items-center gap-1.5 text-lg font-bold text-[var(--color-ink)] m-0">
              <Landmark className="w-4 h-4 text-[var(--color-ai)]" aria-hidden="true" />
              市政・議会体制
            </h3>
            <dl className="grid grid-cols-2 gap-4 py-3 border-y border-[var(--color-line)] m-0 text-sm">
              <div>
                <dt className="text-xs text-[var(--color-ink-muted)]">市長</dt>
                <dd className="m-0 font-bold text-[var(--color-ink)] mt-0.5">
                  {overview.city_profile.mayor}
                </dd>
                <dd className="m-0 text-xs text-[var(--color-ink-muted)] mt-0.5">
                  {overview.city_profile.mayor_term}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-ink-muted)]">市議会 定数</dt>
                <dd className="m-0 font-bold text-[var(--color-ink)] mt-0.5 tabular-nums">
                  {overview.city_profile.council_seats} 議席
                </dd>
                <dd className="m-0 text-xs text-[var(--color-ink-muted)] mt-0.5">
                  会派構成（名簿基準）
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[var(--color-ink-muted)] m-0">
                会派別 議席構成
              </p>
              <div
                className="flex h-3.5 w-full rounded-full overflow-hidden bg-[var(--color-paper-muted)]"
                role="img"
                aria-label="会派別の議席割合バー"
              >
                {overview.city_profile.council_factions.map((f, idx) => (
                  <div
                    key={f.name}
                    style={{
                      width: `${(f.seats / Math.max(totalSeats, 1)) * 100}%`,
                      backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
                    }}
                    title={`${f.name}: ${f.seats}議席`}
                  />
                ))}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[var(--color-ink-secondary)] list-none p-0 m-0">
                {overview.city_profile.council_factions.map((f, idx) => (
                  <li key={f.name} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{f.name}</span>
                    </span>
                    <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                      {f.seats}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: FINANCE */}
      <section id="section-finance" className="space-y-6 scroll-mt-32">
        <div className="space-y-1">
          <p className="section-eyebrow m-0">02 / Finance</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] m-0">
            市の財政（お金の入りと使いみち）
          </h2>
          <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] m-0">
            当初予算：{finance.budget_year} ／ 決算内訳・指標：{finance.settlement_year}
          </p>
        </div>

        {/* Summary & Per Capita */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="paper-card p-5 lg:col-span-2 space-y-3">
            <h3 className="flex items-center gap-1.5 text-base font-bold text-[var(--color-ink)] m-0">
              <Wallet className="w-4 h-4 text-[var(--color-ai)]" aria-hidden="true" />
              ざっくりわかる{meta.name}の家計簿
            </h3>
            <p className="text-sm sm:text-base text-[var(--color-ink-secondary)] leading-relaxed m-0">
              {finance.headline_summary}
            </p>
            <dl className="grid grid-cols-3 gap-3 pt-3 border-t border-[var(--color-line)] m-0">
              <div>
                <dt className="text-xs text-[var(--color-ink-muted)]">当初予算（一般会計）</dt>
                <dd className="m-0 text-lg sm:text-xl font-bold text-[var(--color-ai)] tabular-nums">
                  {finance.general_account.budget_total_oku.toFixed(1)}億円
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-ink-muted)]">決算 歳入</dt>
                <dd className="m-0 text-lg sm:text-xl font-bold text-[var(--color-ink)] tabular-nums">
                  {finance.general_account.settlement_revenue_oku.toFixed(1)}億円
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--color-ink-muted)]">決算 歳出</dt>
                <dd className="m-0 text-lg sm:text-xl font-bold text-[var(--color-ink)] tabular-nums">
                  {finance.general_account.settlement_expenditure_oku.toFixed(1)}億円
                </dd>
              </div>
            </dl>
          </div>

          <div className="paper-card p-5 space-y-3">
            <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
              市民1人あたりに換算すると
            </h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--color-ink-secondary)]">使われたお金（歳出）</span>
                  <strong className="tabular-nums text-[var(--color-ink)]">
                    {finance.general_account.per_capita_expenditure_yen.toLocaleString()}円
                  </strong>
                </div>
                <div className="h-3 rounded-full bg-[var(--color-paper-muted)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-ai)] rounded-full"
                    style={{
                      width: `${(finance.general_account.per_capita_expenditure_yen / maxPerCapita) * 100}%`,
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--color-ink-secondary)]">負担する市税（市税収入）</span>
                  <strong className="tabular-nums text-[var(--color-ink)]">
                    {finance.general_account.per_capita_tax_yen.toLocaleString()}円
                  </strong>
                </div>
                <div className="h-3 rounded-full bg-[var(--color-paper-muted)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-asagi)] rounded-full"
                    style={{
                      width: `${(finance.general_account.per_capita_tax_yen / maxPerCapita) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
            <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed m-0">
              差額の約 {Math.max(perCapitaDiff, 0).toLocaleString()}円 は、国や県からの補助金・交付金、地方債（市債）などでまかなわれています。
            </p>
          </div>
        </div>

        {/* Revenue & Expenditure Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="paper-card p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                  歳入（お金の入り）の内訳
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)] m-0 mt-0.5">
                  {finance.settlement_year}一般会計決算
                </p>
              </div>
              {hasFiscalDetail ? (
                <button
                  type="button"
                  onClick={() => setDrilldown({ tab: 'revenue', revenueGroup: '市税' })}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--color-ai-light)] hover:bg-[var(--color-ai)] text-[var(--color-ai)] hover:text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  詳細内訳を見る
                </button>
              ) : null}
            </div>
            <BreakdownBarChart
              items={finance.general_account.revenue_breakdown}
              onSelectItem={
                hasFiscalDetail
                  ? (label) => setDrilldown({ tab: 'revenue', revenueGroup: label })
                  : undefined
              }
              hintText="棒グラフまたは下の各項目をクリックすると、款・科目・市債内訳・基金残高まで深掘りできます。"
            />
          </div>

          <div className="paper-card p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                  歳出（お金の使いみち）の内訳
                </h3>
                <p className="text-xs text-[var(--color-ink-muted)] m-0 mt-0.5">
                  {finance.settlement_year}一般会計決算
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div
                  className="inline-flex rounded-lg border border-[var(--color-line-strong)] bg-[var(--color-paper)] p-0.5 text-xs"
                  role="group"
                  aria-label="歳出の分類切替"
                >
                  <button
                    type="button"
                    onClick={() => setBreakdownTab('purpose')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                      breakdownTab === 'purpose'
                        ? 'bg-[var(--color-ai)] text-white'
                        : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-paper-muted)]'
                    }`}
                  >
                    目的別
                  </button>
                  <button
                    type="button"
                    onClick={() => setBreakdownTab('nature')}
                    className={`px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                      breakdownTab === 'nature'
                        ? 'bg-[var(--color-ai)] text-white'
                        : 'text-[var(--color-ink-secondary)] hover:bg-[var(--color-paper-muted)]'
                    }`}
                  >
                    性質別
                  </button>
                </div>
                {hasFiscalDetail ? (
                  <button
                    type="button"
                    onClick={() =>
                      setDrilldown(
                        breakdownTab === 'purpose'
                          ? { tab: 'purpose', purposeGroup: '民生費' }
                          : { tab: 'nature', natureLabel: '扶助費' },
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--color-ai-light)] hover:bg-[var(--color-ai)] text-[var(--color-ai)] hover:text-white text-xs font-semibold cursor-pointer transition-colors shrink-0"
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    詳細内訳
                  </button>
                ) : null}
              </div>
            </div>
            <BreakdownBarChart
              items={
                breakdownTab === 'purpose'
                  ? finance.general_account.expenditure_by_purpose
                  : finance.general_account.expenditure_by_nature
              }
              onSelectItem={
                hasFiscalDetail
                  ? (label) =>
                      setDrilldown(
                        breakdownTab === 'purpose'
                          ? { tab: 'purpose', purposeGroup: label }
                          : { tab: 'nature', natureLabel: label },
                      )
                  : undefined
              }
              hintText={
                breakdownTab === 'purpose'
                  ? '各項目をクリックすると「款→項→目→事業名」の4階層・主要施策の成果・委託料明細まで深掘りできます。'
                  : '各項目をクリックすると「義務的・消費的・投資的」区分と「節別×款別」内訳・委託料明細まで確認できます。'
              }
            />
            {hasFiscalDetail ? (
              <div className="pt-2 border-t border-[var(--color-line)] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[var(--color-ink-muted)]">
                  主要施策の成果・委託先業者まで横断検索できます
                </span>
                <button
                  type="button"
                  onClick={() => setDrilldown({ tab: 'outsourcing', outsourcingKan: 'all' })}
                  className="font-semibold text-[var(--color-ai)] hover:underline cursor-pointer"
                >
                  委託料明細を見る →
                </button>
              </div>
            ) : null}
          </div>
        </div>

        {/* Multi-year trends */}
        <FiscalTrendCharts trends={finance.trends} />

        {/* Fiscal indicators */}
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-[var(--color-ink)] m-0">
              主要財政指標と「家計のたとえ」
            </h3>
            <p className="text-xs sm:text-sm text-[var(--color-ink-muted)] m-0">
              {finance.comparison_note}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {finance.indicators.map((ind) => (
              <FiscalIndicatorCard key={ind.key} indicator={ind} />
            ))}
          </div>
        </div>

        {/* Furusato tax impact */}
        <div className="rounded-xl border border-[#e7c99b] bg-[var(--color-kohaku-light)]/75 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <p className="text-xs font-bold text-[#8f4408] m-0">
              ふるさと納税による市税への影響（{finance.furusato_tax.fiscal_year}）
            </p>
            <p className="text-sm text-[var(--color-ink)] leading-relaxed m-0">
              {finance.furusato_tax.summary}
            </p>
            {(finance.furusato_tax.outflow_oku !== null ||
              finance.furusato_tax.inflow_oku !== null) && (
              <p className="text-xs text-[var(--color-ink-secondary)] tabular-nums m-0 pt-1">
                {finance.furusato_tax.outflow_oku !== null &&
                  `他自治体への流出（控除影響）：約${finance.furusato_tax.outflow_oku.toFixed(2)}億円`}
                {finance.furusato_tax.outflow_oku !== null &&
                  finance.furusato_tax.inflow_oku !== null &&
                  ' ／ '}
                {finance.furusato_tax.inflow_oku !== null &&
                  `当市への寄附受入：約${finance.furusato_tax.inflow_oku.toFixed(2)}億円`}
              </p>
            )}
          </div>
          <a
            href={finance.furusato_tax.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f4408] hover:underline whitespace-nowrap shrink-0"
          >
            市公式の説明を見る
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* SECTION 3: RECENT TOPICS */}
      <section id="section-topics" className="space-y-6 scroll-mt-32">
        <div className="space-y-1">
          <p className="section-eyebrow m-0">03 / Recent Topics</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)] m-0">
            直近の注目トピック
          </h2>
          <p className="text-sm text-[var(--color-ink-secondary)] m-0">
            最新の予算・施政方針・計画から、地域活動や学校・市民生活への影響が大きいテーマをピックアップしました。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {recent_topics.map((topic) => {
            const cat = CATEGORY_MAP[topic.category];
            const params = new URLSearchParams();
            if (topic.related_minutes_filter.category) {
              params.set('category', topic.related_minutes_filter.category);
            }
            if (topic.related_minutes_filter.q) {
              params.set('q', topic.related_minutes_filter.q);
            }
            const qs = params.toString();
            const minutesUrl = `/${meta.slug}/minutes${qs ? `?${qs}` : ''}`;

            return (
              <article key={topic.id} className="paper-card p-5 sm:p-6 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${cat.badgeBg} ${cat.badgeText} ${cat.badgeBorder}`}
                  >
                    {cat.label}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-paper-muted)] text-[var(--color-ink-secondary)]">
                    {topic.badge}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[var(--color-ink)] leading-snug m-0">
                  {topic.title}
                </h3>

                <p className="text-sm text-[var(--color-ink)] leading-relaxed m-0">
                  {topic.summary}
                </p>

                <div className="space-y-2 text-xs sm:text-sm text-[var(--color-ink-secondary)] bg-[var(--color-paper)] rounded-lg p-3.5">
                  <p className="m-0">
                    <strong className="text-[var(--color-ink)]">背景：</strong>
                    {topic.background}
                  </p>
                  <p className="m-0">
                    <strong className="text-[var(--color-ink)]">暮らし・地域への影響：</strong>
                    {topic.impact_on_citizens}
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--color-ink-muted)] m-0">
                  <div className="flex items-start gap-1.5">
                    <CalendarClock className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <dd className="m-0">{topic.budget_or_schedule}</dd>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Building2 className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                    <dd className="m-0">担当：{topic.related_department}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--color-line)] mt-auto">
                  <a
                    href={topic.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ai)] underline underline-offset-2"
                  >
                    {topic.source_title}
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <Link
                    to={minutesUrl}
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[var(--color-ai)] hover:text-[var(--color-ai-hover)]"
                  >
                    関連する議会議事録を見る
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Sources */}
      <section id="section-sources" className="paper-card p-5 space-y-3 scroll-mt-32">
        <h2 className="text-lg font-bold text-[var(--color-ink)] m-0">参照した公式資料・出典</h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-xs sm:text-sm pl-5 m-0 text-[var(--color-ink-secondary)]">
          {meta.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[var(--color-ai)] hover:underline break-all"
              >
                {src.title}
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
              {src.note && (
                <span className="block text-xs text-[var(--color-ink-muted)]">{src.note}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {hasFiscalDetail ? (
        <FiscalDrilldownDrawer
          detail={fiscalDetailState.data}
          loading={fiscalDetailState.loading}
          error={fiscalDetailState.error}
          initial={drilldown}
          onClose={() => setDrilldown(null)}
        />
      ) : null}
    </div>
  );
}
