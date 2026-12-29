import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  Layers,
  Search,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { CHART_PALETTE } from '../constants/taxonomy';
import type {
  AchievementRecord,
  ExpKanNode,
  ExpMokuNode,
  ExpProjectNode,
  FiscalDetail,
  OutsourcingRecord,
} from '../types/municipality';

export type DrilldownTab = 'revenue' | 'purpose' | 'nature' | 'outsourcing';

export interface DrilldownInitialState {
  tab: DrilldownTab;
  revenueGroup?: string;
  purposeGroup?: string;
  natureLabel?: string;
  outsourcingKan?: string;
}

interface FiscalDrilldownDrawerProps {
  detail: FiscalDetail | null;
  loading: boolean;
  error: string | null;
  initial: DrilldownInitialState | null;
  onClose: () => void;
}

function formatYen(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return `${value.toLocaleString('ja-JP')}円`;
}

function formatShortYen(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  const sign = value < 0 ? '△' : '';
  const abs = Math.abs(value);
  if (abs >= 100_000_000) {
    return `${sign}${(abs / 100_000_000).toFixed(2)}億円`;
  }
  if (abs >= 10_000) {
    return `${sign}${Math.round(abs / 10_000).toLocaleString('ja-JP')}万円`;
  }
  return `${sign}${abs.toLocaleString('ja-JP')}円`;
}

function formatSignedDiffYen(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  if (value === 0) return '0円';
  const prefix = value > 0 ? '+' : '△';
  return `${prefix}${Math.abs(value).toLocaleString('ja-JP')}円`;
}

function formatSignedDiffThousand(value: number): string {
  if (value === 0) return '0千円';
  const prefix = value > 0 ? '+' : '△';
  return `${prefix}${Math.abs(value).toLocaleString('ja-JP')}千円`;
}

function DiffBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) {
    return <span className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">—</span>;
  }
  const color =
    value > 0
      ? 'text-[var(--color-asagi)]'
      : value < 0
        ? 'text-[var(--color-akacha)]'
        : 'text-[var(--color-ink-muted)]';
  return (
    <span className={`text-[11px] font-medium tabular-nums ${color}`}>
      前年度比 {formatSignedDiffYen(value)}
    </span>
  );
}

function AchievementCard({ ach }: { ach: AchievementRecord }) {
  const f = ach.funding;
  const fundTotal =
    f.national_yen + f.prefectural_yen + f.bond_yen + f.other_yen + f.general_yen;
  const segments = [
    { label: '国庫', amount: f.national_yen, color: '#1b3a5c' },
    { label: '県', amount: f.prefectural_yen, color: '#0f766e' },
    { label: '市債', amount: f.bond_yen, color: '#9f3a38' },
    { label: 'その他', amount: f.other_yen, color: '#b45309' },
    { label: '一般財源', amount: f.general_yen, color: '#7c7566' },
  ].filter((s) => s.amount > 0);

  return (
    <div className="rounded-lg border border-[#c8d7e6] bg-[#f7fafe] p-3.5 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-ai)] shrink-0" aria-hidden="true" />
          <span className="font-bold text-[var(--color-ink)]">{ach.name}</span>
          <span className="px-2 py-0.5 rounded-full bg-white border border-[#c8d7e6] text-[10px] text-[var(--color-ink-secondary)]">
            {ach.department}
          </span>
        </div>
        <span className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">
          成果説明書 p.{ach.pdf_page} / 決算 {formatYen(ach.settlement_yen)}
        </span>
      </div>

      {ach.effect ? (
        <p className="m-0 text-[var(--color-ink-secondary)] leading-relaxed">
          <strong className="text-[var(--color-ink)]">成果・効果：</strong>
          {ach.effect}
        </p>
      ) : null}

      {ach.sub_projects.length > 0 ? (
        <div className="space-y-1.5">
          <p className="m-0 font-semibold text-[var(--color-ink)] text-[11px]">主な事業と実績</p>
          <ul className="space-y-1.5 list-none pl-0 m-0">
            {ach.sub_projects.map((sp, i) => (
              <li
                key={`${sp.name}-${i}`}
                className="bg-white rounded-md border border-[var(--color-line)] px-2.5 py-2 space-y-0.5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-[var(--color-ink)]">{sp.name}</span>
                  {sp.amount_yen !== null ? (
                    <span className="tabular-nums text-[var(--color-ai)] font-medium">
                      {formatYen(sp.amount_yen)}
                    </span>
                  ) : null}
                </div>
                {sp.overview ? (
                  <p className="m-0 text-[11px] text-[var(--color-ink-secondary)] whitespace-pre-line leading-relaxed">
                    {sp.overview}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {fundTotal > 0 ? (
        <div className="space-y-1 pt-1 border-t border-[#dde7f0]">
          <p className="m-0 text-[11px] font-semibold text-[var(--color-ink-muted)]">財源内訳</p>
          <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--color-paper-muted)]">
            {segments.map((seg) => (
              <div
                key={seg.label}
                style={{ width: `${(seg.amount / fundTotal) * 100}%`, backgroundColor: seg.color }}
                title={`${seg.label}: ${formatYen(seg.amount)}`}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[var(--color-ink-secondary)] tabular-nums">
            {segments.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                {seg.label} {formatShortYen(seg.amount)}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function OutsourcingMiniTable({ rows }: { rows: OutsourcingRecord[] }) {
  const total = rows.reduce((s, r) => s + r.amount_yen, 0);
  return (
    <div className="rounded-lg border border-[#d7c6df] bg-[#faf7fc] p-3 space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-[#5b3b6b]">
          委託料明細（{rows.length}件）
        </span>
        <span className="tabular-nums font-semibold text-[#5b3b6b]">
          計 {formatYen(total)}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-[11.5px]">
          <thead>
            <tr className="border-b border-[#e4d9eb] text-[var(--color-ink-muted)]">
              <th className="py-1.5 pr-2 font-semibold">契約内容・説明</th>
              <th className="py-1.5 px-2 font-semibold">委託先業者</th>
              <th className="py-1.5 pl-2 font-semibold text-right whitespace-nowrap">金額</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-[#eee6f2] last:border-0">
                <td className="py-1.5 pr-2 text-[var(--color-ink)]">
                  <span className="block">{r.description}</span>
                  {r.category_label && r.category_label !== r.description ? (
                    <span className="text-[10.5px] text-[var(--color-ink-muted)]">
                      （{r.category_label}）
                    </span>
                  ) : null}
                </td>
                <td className="py-1.5 px-2 text-[var(--color-ink-secondary)]">
                  {r.vendor || '—'}
                </td>
                <td className="py-1.5 pl-2 text-right tabular-nums whitespace-nowrap font-medium text-[var(--color-ink)]">
                  {formatYen(r.amount_yen)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FiscalDrilldownDrawer({
  detail,
  loading,
  error,
  initial,
  onClose,
}: FiscalDrilldownDrawerProps) {
  const [tab, setTab] = useState<DrilldownTab>('revenue');

  // Revenue state
  const [selectedRevGroup, setSelectedRevGroup] = useState<string>('市税');
  const [expandedRevItems, setExpandedRevItems] = useState<Record<string, boolean>>({});

  // Purpose state
  const [selectedPurposeGroup, setSelectedPurposeGroup] = useState<string>('民生費');
  const [selectedKan, setSelectedKan] = useState<string | null>(null);
  const [selectedKou, setSelectedKou] = useState<string | null>(null);
  const [selectedMoku, setSelectedMoku] = useState<string | null>(null);
  const [purposeQuery, setPurposeQuery] = useState<string>('');
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({});

  // Nature & Setsu state
  const [selectedNatureLabel, setSelectedNatureLabel] = useState<string>('扶助費');
  const [showAllSetsu, setShowAllSetsu] = useState<boolean>(false);
  const [selectedSetsuCode, setSelectedSetsuCode] = useState<number>(19);

  // Outsourcing state
  const [itakuQuery, setItakuQuery] = useState<string>('');
  const [itakuKan, setItakuKan] = useState<string>('all');
  const [itakuSort, setItakuSort] = useState<'amount_desc' | 'amount_asc' | 'order'>('amount_desc');
  const [itakuLimit, setItakuLimit] = useState<number>(50);

  // Sync initial state when opened
  useEffect(() => {
    if (!initial) return;
    setTab(initial.tab);
    if (initial.revenueGroup) {
      setSelectedRevGroup(initial.revenueGroup);
      setExpandedRevItems({});
    }
    if (initial.purposeGroup) {
      setSelectedPurposeGroup(initial.purposeGroup);
      setSelectedKan(null);
      setSelectedKou(null);
      setSelectedMoku(null);
      setPurposeQuery('');
      setExpandedProjects({});
    }
    if (initial.natureLabel) {
      setSelectedNatureLabel(initial.natureLabel);
      setShowAllSetsu(false);
    }
    if (initial.outsourcingKan) {
      setItakuKan(initial.outsourcingKan);
      setItakuLimit(50);
    }
  }, [initial]);

  // Auto-select first matching setsu when nature label changes
  useEffect(() => {
    if (!detail) return;
    const mapping = detail.expenditure_nature.overview_mapping[selectedNatureLabel];
    const codes = mapping?.setsu_codes;
    if (codes && codes.length > 0) {
      setSelectedSetsuCode(codes[0]);
    }
  }, [selectedNatureLabel, detail]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!initial) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [initial, onClose]);

  const achMap = useMemo(() => {
    const m = new Map<string, AchievementRecord>();
    if (!detail) return m;
    for (const a of detail.achievements) m.set(a.id, a);
    return m;
  }, [detail]);

  const itakuMap = useMemo(() => {
    const m = new Map<string, OutsourcingRecord>();
    if (!detail) return m;
    for (const o of detail.outsourcing) m.set(o.id, o);
    return m;
  }, [detail]);

  // Flat index for purpose search
  const flatProjects = useMemo(() => {
    if (!detail) return [];
    const list: {
      key: string;
      groupLabel: string;
      kan: string;
      kou: string;
      moku: string;
      project: ExpProjectNode;
      searchText: string;
    }[] = [];
    for (const g of detail.expenditure_purpose.overview_groups) {
      for (const k of g.kans) {
        for (const ko of k.kous) {
          for (const mo of ko.mokus) {
            for (const p of mo.projects) {
              const achTexts = p.achievement_refs
                .map((id) => achMap.get(id))
                .filter(Boolean)
                .map((a) => `${a!.name} ${a!.department} ${a!.effect}`)
                .join(' ');
              const mainText = p.main_items.map((m) => m.label).join(' ');
              list.push({
                key: `${k.name}/${ko.name}/${mo.name}/${p.name}`,
                groupLabel: g.label,
                kan: k.name,
                kou: ko.name,
                moku: mo.name,
                project: p,
                searchText: `${k.name} ${ko.name} ${mo.name} ${p.name} ${mainText} ${achTexts}`.toLowerCase(),
              });
            }
          }
        }
      }
    }
    return list;
  }, [detail, achMap]);

  const purposeSearchResults = useMemo(() => {
    const q = purposeQuery.trim().toLowerCase();
    if (!q) return [];
    return flatProjects
      .filter((row) => row.searchText.includes(q))
      .sort((a, b) => (b.project.r7_yen ?? 0) - (a.project.r7_yen ?? 0));
  }, [flatProjects, purposeQuery]);

  const filteredOutsourcing = useMemo(() => {
    if (!detail) return [];
    const q = itakuQuery.trim().toLowerCase();
    const list = detail.outsourcing.filter((r) => {
      if (itakuKan !== 'all' && r.kan !== itakuKan) return false;
      if (!q) return true;
      return `${r.kan} ${r.kou} ${r.moku} ${r.project} ${r.category_label} ${r.description} ${r.vendor}`
        .toLowerCase()
        .includes(q);
    });
    if (itakuSort === 'amount_desc') {
      list.sort((a, b) => b.amount_yen - a.amount_yen);
    } else if (itakuSort === 'amount_asc') {
      list.sort((a, b) => a.amount_yen - b.amount_yen);
    }
    return list;
  }, [detail, itakuQuery, itakuKan, itakuSort]);

  const filteredOutsourcingTotal = useMemo(
    () => filteredOutsourcing.reduce((s, r) => s + r.amount_yen, 0),
    [filteredOutsourcing],
  );

  const outsourcingKans = useMemo(() => {
    if (!detail) return [];
    return Array.from(new Set(detail.outsourcing.map((r) => r.kan)));
  }, [detail]);

  if (!initial) return null;

  const currentRevGroup = detail?.revenue.overview_groups.find(
    (g) => g.label === selectedRevGroup,
  ) ?? detail?.revenue.overview_groups[0];

  const currentPurposeGroup =
    detail?.expenditure_purpose.overview_groups.find((g) => g.label === selectedPurposeGroup) ??
    detail?.expenditure_purpose.overview_groups[0];

  const activeKan: ExpKanNode | null = (() => {
    if (!currentPurposeGroup) return null;
    if (currentPurposeGroup.kans.length === 1) return currentPurposeGroup.kans[0];
    if (selectedKan) {
      return currentPurposeGroup.kans.find((k) => k.name === selectedKan) ?? null;
    }
    return null;
  })();

  const activeKou =
    activeKan && selectedKou
      ? activeKan.kous.find((ko) => ko.name === selectedKou) ?? null
      : activeKan && activeKan.kous.length === 1
        ? activeKan.kous[0]
        : null;

  const activeMoku: ExpMokuNode | null =
    activeKou && selectedMoku
      ? activeKou.mokus.find((mo) => mo.name === selectedMoku) ?? null
      : activeKou && activeKou.mokus.length === 1
        ? activeKou.mokus[0]
        : null;

  const renderProjectRow = (p: ExpProjectNode, keyPrefix: string, subtitle?: string) => {
    const key = `${keyPrefix}/${p.name}`;
    const isExpanded = Boolean(expandedProjects[key]);
    const achs = p.achievement_refs.map((id) => achMap.get(id)).filter(Boolean) as AchievementRecord[];
    const itakus = p.outsourcing_refs.map((id) => itakuMap.get(id)).filter(Boolean) as OutsourcingRecord[];
    const hasExtra = achs.length > 0 || itakus.length > 0 || p.main_items.length > 0 || Boolean(p.note);

    return (
      <div
        key={key}
        className="rounded-lg border border-[var(--color-line)] bg-white overflow-hidden"
      >
        <button
          type="button"
          onClick={() =>
            hasExtra && setExpandedProjects((prev) => ({ ...prev, [key]: !prev[key] }))
          }
          className={`w-full text-left px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            hasExtra ? 'hover:bg-[var(--color-paper)] cursor-pointer' : 'cursor-default'
          } transition-colors`}
        >
          <div className="min-w-0 space-y-0.5">
            {subtitle ? (
              <p className="m-0 text-[11px] text-[var(--color-ink-muted)]">{subtitle}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-1.5">
              {hasExtra ? (
                isExpanded ? (
                  <ChevronDown className="w-4 h-4 text-[var(--color-ai)] shrink-0" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[var(--color-ink-muted)] shrink-0" />
                )
              ) : (
                <span className="w-4 shrink-0" />
              )}
              <span className="text-sm font-semibold text-[var(--color-ink)]">{p.name}</span>
              {achs.length > 0 ? (
                <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-[#eef4f8] text-[#1b3a5c] border border-[#c8d7e6]">
                  成果 {achs.length}
                </span>
              ) : null}
              {itakus.length > 0 ? (
                <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-[#f4eff6] text-[#5b3b6b] border border-[#d7c6df]">
                  委託料 {itakus.length}
                </span>
              ) : null}
            </div>
          </div>

          <div className="sm:text-right pl-5 sm:pl-0 shrink-0">
            <p className="m-0 text-sm font-bold text-[var(--color-ink)] tabular-nums">
              {formatYen(p.r7_yen)}
            </p>
            <div className="flex sm:justify-end items-center gap-2">
              <span className="text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                R6: {formatShortYen(p.r6_yen)}
              </span>
              <DiffBadge value={p.diff_yen} />
            </div>
          </div>
        </button>

        {isExpanded && hasExtra ? (
          <div className="px-3.5 pb-3.5 pt-2 border-t border-[var(--color-line)] bg-[var(--color-paper)]/60 space-y-3">
            {p.main_items.length > 0 ? (
              <div className="space-y-1">
                <p className="m-0 text-[11px] font-semibold text-[var(--color-ink-muted)]">
                  主な支出内容（決算資料より）
                </p>
                <ul className="list-none pl-0 m-0 space-y-1 text-xs">
                  {p.main_items.map((mi, idx) => (
                    <li
                      key={`${mi.label}-${idx}`}
                      className="flex items-baseline justify-between gap-3 bg-white border border-[var(--color-line)] rounded px-2.5 py-1.5"
                    >
                      <span className="text-[var(--color-ink)]">{mi.label}</span>
                      <span className="tabular-nums font-medium text-[var(--color-ink)] shrink-0">
                        {formatYen(mi.amount_yen)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {p.note ? (
              <p className="m-0 text-[11px] text-[var(--color-ink-muted)]">注記：{p.note}</p>
            ) : null}

            {achs.map((ach) => (
              <AchievementCard key={ach.id} ach={ach} />
            ))}

            {itakus.length > 0 ? <OutsourcingMiniTable rows={itakus} /> : null}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="財政詳細ドリルダウン"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[var(--color-paper)] border border-[var(--color-line-strong)] rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <header className="px-4 sm:px-6 py-4 bg-white border-b border-[var(--color-line)] flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-[var(--color-ai)] uppercase m-0">
              {detail ? `${detail.meta.city_name} ${detail.meta.fiscal_year} 一般会計決算` : '財政詳細ドリルダウン'}
            </p>
            <h2 className="text-lg sm:text-xl font-bold text-[var(--color-ink)] m-0">
              歳入・歳出の詳細内訳（深掘り分析）
            </h2>
            {detail ? (
              <p className="text-xs text-[var(--color-ink-muted)] m-0 tabular-nums">
                歳入 {formatYen(detail.totals.revenue_r7_yen)} ／ 歳出{' '}
                {formatYen(detail.totals.expenditure_r7_yen)} ／ 事業{' '}
                {detail.totals.project_count}件・成果 {detail.totals.achievement_count}件・委託料{' '}
                {detail.totals.outsourcing_count > 0
                  ? `${detail.totals.outsourcing_count}件（${formatYen(detail.totals.outsourcing_total_yen)}）`
                  : '全件明細未公開'}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-2 rounded-lg border border-[var(--color-line)] hover:bg-[var(--color-paper-muted)] text-[var(--color-ink-secondary)] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Tabs */}
        <nav
          className="px-4 sm:px-6 py-2.5 bg-[var(--color-paper-muted)]/70 border-b border-[var(--color-line)] flex flex-wrap gap-1.5 shrink-0"
          aria-label="ドリルダウン表示切替"
        >
          {(
            [
              { id: 'revenue', label: '歳入の内訳（款→科目）', icon: Wallet },
              { id: 'purpose', label: '歳出 目的別（4階層・成果）', icon: FolderOpen },
              { id: 'nature', label: '歳出 性質別・節別×款別', icon: Layers },
              {
                id: 'outsourcing',
                label: `委託料内訳${detail ? (detail.totals.outsourcing_count > 0 ? `（${detail.totals.outsourcing_count}件）` : '（未公開）') : ''}`,
                icon: FileSpreadsheet,
              },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                tab === id
                  ? 'bg-[var(--color-ai)] text-white shadow-sm'
                  : 'bg-white text-[var(--color-ink-secondary)] border border-[var(--color-line)] hover:border-[var(--color-ai)] hover:text-[var(--color-ai)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 sm:p-6 space-y-5">
          {loading ? (
            <div className="py-16 text-center text-sm text-[var(--color-ink-muted)] space-y-2">
              <div className="w-8 h-8 border-2 border-[var(--color-ai)] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="m-0">詳細決算データを読み込み中…</p>
            </div>
          ) : error || !detail ? (
            <div className="rounded-xl border border-[#e4bcbc] bg-[var(--color-akacha-light)] p-5 text-sm text-[#842e2c]">
              {error ?? '詳細データが見つかりませんでした。'}
            </div>
          ) : tab === 'revenue' ? (
            /* ================= REVENUE TAB ================= */
            <div className="space-y-5">
              {/* Autonomous vs Dependent */}
              <div className="paper-card p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[var(--color-ink)]">
                    自主財源 vs 依存財源（令和7年度）
                  </span>
                  <span className="text-[var(--color-ink-muted)] tabular-nums">
                    自主財源 {detail.revenue.autonomous_summary.autonomous_share_pct.toFixed(1)}% ／
                    依存財源 {detail.revenue.autonomous_summary.dependent_share_pct.toFixed(1)}%
                  </span>
                </div>
                <div className="h-3.5 rounded-full overflow-hidden flex bg-[var(--color-paper-muted)]">
                  <div
                    style={{
                      width: `${detail.revenue.autonomous_summary.autonomous_share_pct}%`,
                      backgroundColor: '#1b3a5c',
                    }}
                  />
                  <div
                    style={{
                      width: `${detail.revenue.autonomous_summary.dependent_share_pct}%`,
                      backgroundColor: '#0f766e',
                    }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--color-ink-secondary)] tabular-nums">
                  <span>
                    <strong className="text-[var(--color-ai)]">自主財源：</strong>
                    {formatYen(detail.revenue.autonomous_summary.autonomous_r7_yen)}（前年比{' '}
                    {detail.revenue.autonomous_summary.autonomous_yoy_pct > 0 ? '+' : ''}
                    {detail.revenue.autonomous_summary.autonomous_yoy_pct.toFixed(1)}%）
                  </span>
                  <span>
                    <strong className="text-[var(--color-asagi)]">依存財源：</strong>
                    {formatYen(detail.revenue.autonomous_summary.dependent_r7_yen)}（前年比{' '}
                    {detail.revenue.autonomous_summary.dependent_yoy_pct > 0 ? '+' : ''}
                    {detail.revenue.autonomous_summary.dependent_yoy_pct.toFixed(1)}%）
                  </span>
                </div>
              </div>

              {/* Group selector pills */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--color-ink-muted)] m-0">
                  区分を選択して詳細内訳を表示
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {detail.revenue.overview_groups.map((g) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => {
                        setSelectedRevGroup(g.label);
                        setExpandedRevItems({});
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                        currentRevGroup?.label === g.label
                          ? 'bg-[var(--color-ai)] text-white border-[var(--color-ai)]'
                          : 'bg-white text-[var(--color-ink-secondary)] border-[var(--color-line)] hover:border-[var(--color-ai)]'
                      }`}
                    >
                      {g.label} <span className="opacity-80 tabular-nums">{g.share_pct.toFixed(1)}%</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected revenue group details */}
              {currentRevGroup ? (
                <div className="space-y-4">
                  <div className="paper-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-[var(--color-ink)] m-0">
                        {currentRevGroup.label}
                      </h3>
                      <p className="text-xs text-[var(--color-ink-muted)] m-0 mt-0.5">
                        {currentRevGroup.note}
                      </p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <p className="m-0 text-xl font-bold text-[var(--color-ai)] tabular-nums">
                        {formatYen(currentRevGroup.r7_yen)}
                      </p>
                      <div className="flex sm:justify-end gap-2 items-center">
                        <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                          構成比 {currentRevGroup.share_pct.toFixed(1)}%
                        </span>
                        <DiffBadge value={currentRevGroup.diff_yen} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {currentRevGroup.categories.map((cat) => (
                      <div key={cat.name} className="paper-card overflow-hidden">
                        <div className="px-4 py-3 bg-[var(--color-paper-muted)]/60 border-b border-[var(--color-line)] flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-[var(--color-ink)] m-0">
                            （款）{cat.name}
                          </h4>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="text-sm font-bold text-[var(--color-ink)]">
                              {formatYen(cat.r7_yen)}
                            </span>
                            <DiffBadge value={cat.diff_yen} />
                          </div>
                        </div>
                        <ul className="list-none pl-0 m-0 divide-y divide-[var(--color-line)]">
                          {cat.items.map((it) => {
                            const key = `${cat.name}/${it.name}`;
                            const hasDetails = it.details.length > 0;
                            const isOpen = hasDetails && (expandedRevItems[key] ?? it.details.length <= 4);
                            return (
                              <li key={key} className="px-4 py-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    hasDetails &&
                                    setExpandedRevItems((prev) => ({
                                      ...prev,
                                      [key]: !(prev[key] ?? it.details.length <= 4),
                                    }))
                                  }
                                  className={`w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 ${
                                    hasDetails ? 'cursor-pointer' : 'cursor-default'
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-ink)]">
                                    {hasDetails ? (
                                      isOpen ? (
                                        <ChevronDown className="w-4 h-4 text-[var(--color-ai)] shrink-0" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4 text-[var(--color-ink-muted)] shrink-0" />
                                      )
                                    ) : (
                                      <span className="w-4 shrink-0" />
                                    )}
                                    <span>{it.name}</span>
                                    {hasDetails ? (
                                      <span className="text-[10.5px] text-[var(--color-ink-muted)]">
                                        （内訳 {it.details.length}件）
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="pl-5 sm:pl-0 flex items-center gap-3 tabular-nums">
                                    <span className="text-sm font-semibold text-[var(--color-ink)]">
                                      {formatYen(it.r7_yen)}
                                    </span>
                                    <span className="text-[11px] text-[var(--color-ink-muted)]">
                                      R6: {formatShortYen(it.r6_yen)}
                                    </span>
                                    <DiffBadge value={it.diff_yen} />
                                  </span>
                                </button>
                                {isOpen ? (
                                  <ul className="mt-2 ml-5 space-y-1 list-none pl-0 border-l-2 border-[var(--color-ai-light)]">
                                    {it.details.map((d, idx) => (
                                      <li
                                        key={`${d.label}-${idx}`}
                                        className="pl-3 flex items-baseline justify-between gap-3 text-xs text-[var(--color-ink-secondary)]"
                                      >
                                        <span>{d.label}</span>
                                        <span className="tabular-nums font-medium text-[var(--color-ink)] shrink-0">
                                          {formatYen(d.amount_yen)}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Special taxes & Funds summary */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-[var(--color-line)]">
                <div className="paper-card p-4 space-y-2.5">
                  <h4 className="text-sm font-bold text-[var(--color-ink)] m-0">
                    目的財源等の使途サマリ
                  </h4>
                  <ul className="list-none pl-0 m-0 space-y-2 text-xs">
                    {detail.special_taxes_summary.map((st) => (
                      <li
                        key={st.key}
                        className="rounded-lg bg-[var(--color-paper)] p-2.5 border border-[var(--color-line)] space-y-1"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <strong className="text-[var(--color-ink)]">{st.title}</strong>
                          <span className="tabular-nums font-semibold text-[var(--color-ai)]">
                            {formatYen(st.revenue_thousand * 1000)}
                          </span>
                        </div>
                        <p className="m-0 text-[var(--color-ink-secondary)] leading-relaxed">
                          {st.note}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="paper-card p-4 space-y-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-bold text-[var(--color-ink)] m-0">
                      基金の現在高状況（全基金）
                    </h4>
                    <span className="text-xs font-semibold tabular-nums text-[var(--color-ai)]">
                      R7末 {formatShortYen(detail.funds_summary.r7_total_thousand * 1000)}（
                      {formatSignedDiffThousand(detail.funds_summary.diff_thousand)}）
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-[var(--color-line)] text-[var(--color-ink-muted)]">
                          <th className="py-1.5 pr-2 font-semibold">基金名</th>
                          <th className="py-1.5 px-2 font-semibold text-right">R7末残高</th>
                          <th className="py-1.5 pl-2 font-semibold text-right">前年増減</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.funds_summary.items.map((f) => (
                          <tr
                            key={f.name}
                            className="border-b border-[var(--color-line)]/60 last:border-0"
                          >
                            <td className="py-1.5 pr-2 text-[var(--color-ink)]">
                              {f.name}
                              <span className="block text-[10px] text-[var(--color-ink-muted)]">
                                {f.category}
                              </span>
                            </td>
                            <td className="py-1.5 px-2 text-right tabular-nums font-medium">
                              {f.r7_end_thousand.toLocaleString('ja-JP')}千円
                            </td>
                            <td
                              className={`py-1.5 pl-2 text-right tabular-nums ${
                                f.diff_thousand >= 0
                                  ? 'text-[var(--color-asagi)]'
                                  : 'text-[var(--color-akacha)]'
                              }`}
                            >
                              {formatSignedDiffThousand(f.diff_thousand)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          ) : tab === 'purpose' ? (
            /* ================= EXPENDITURE PURPOSE TAB ================= */
            <div className="space-y-4">
              {/* Search bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={purposeQuery}
                  onChange={(e) => setPurposeQuery(e.target.value)}
                  placeholder={`全${detail.totals.project_count}事業をキーワード検索（例：学童、給食、防犯灯、火葬場、デマンド、DX…）`}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--color-line-strong)] bg-white text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-ai)] focus:outline-none"
                />
              </div>

              {purposeQuery.trim() ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                    <span>
                      「{purposeQuery.trim()}」の検索結果：
                      <strong className="text-[var(--color-ink)] tabular-nums">
                        {purposeSearchResults.length}件
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setPurposeQuery('')}
                      className="text-[var(--color-ai)] underline cursor-pointer"
                    >
                      階層表示に戻る
                    </button>
                  </div>
                  {purposeSearchResults.length === 0 ? (
                    <div className="paper-card p-6 text-center text-sm text-[var(--color-ink-muted)]">
                      一致する事業が見つかりませんでした。別のキーワードをお試しください。
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {purposeSearchResults.slice(0, 80).map((row) =>
                        renderProjectRow(
                          row.project,
                          `srch/${row.key}`,
                          `${row.kan} › ${row.kou} › ${row.moku}`,
                        ),
                      )}
                      {purposeSearchResults.length > 80 ? (
                        <p className="text-xs text-[var(--color-ink-muted)] text-center m-0">
                          上位80件を表示しています（キーワードを絞り込んでください）。
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Top group pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {detail.expenditure_purpose.overview_groups.map((g) => (
                      <button
                        key={g.label}
                        type="button"
                        onClick={() => {
                          setSelectedPurposeGroup(g.label);
                          setSelectedKan(null);
                          setSelectedKou(null);
                          setSelectedMoku(null);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                          currentPurposeGroup?.label === g.label
                            ? 'bg-[var(--color-ai)] text-white border-[var(--color-ai)]'
                            : 'bg-white text-[var(--color-ink-secondary)] border-[var(--color-line)] hover:border-[var(--color-ai)]'
                        }`}
                      >
                        {g.label}{' '}
                        <span className="opacity-80 tabular-nums">{g.share_pct.toFixed(1)}%</span>
                      </button>
                    ))}
                  </div>

                  {/* Breadcrumbs */}
                  <div className="flex flex-wrap items-center gap-1 text-xs text-[var(--color-ink-secondary)] bg-white border border-[var(--color-line)] rounded-lg px-3 py-2">
                    <span className="font-semibold text-[var(--color-ai)]">
                      {currentPurposeGroup?.label}
                    </span>
                    {activeKan && (currentPurposeGroup?.kans.length ?? 0) > 1 ? (
                      <>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--color-ink-muted)]" />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedKou(null);
                            setSelectedMoku(null);
                          }}
                          className="hover:underline text-[var(--color-ai)] font-medium cursor-pointer"
                        >
                          {activeKan.name}
                        </button>
                      </>
                    ) : null}
                    {activeKou ? (
                      <>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--color-ink-muted)]" />
                        <button
                          type="button"
                          onClick={() => setSelectedMoku(null)}
                          className="hover:underline text-[var(--color-ai)] font-medium cursor-pointer"
                        >
                          （項）{activeKou.name}
                        </button>
                      </>
                    ) : null}
                    {activeMoku ? (
                      <>
                        <ChevronRight className="w-3.5 h-3.5 text-[var(--color-ink-muted)]" />
                        <span className="font-semibold text-[var(--color-ink)]">
                          （目）{activeMoku.name}
                        </span>
                      </>
                    ) : null}
                  </div>

                  {/* Level 1 -> Level 2: Kan list (when group is 'その他' with multiple kans) */}
                  {currentPurposeGroup && !activeKan ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {currentPurposeGroup.kans.map((k) => (
                        <button
                          key={k.name}
                          type="button"
                          onClick={() => {
                            setSelectedKan(k.name);
                            setSelectedKou(null);
                            setSelectedMoku(null);
                          }}
                          className="paper-card p-4 text-left hover:border-[var(--color-ai)] cursor-pointer transition-colors space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-[var(--color-ink)]">
                              （款）{k.name}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[var(--color-ai)]" />
                          </div>
                          <p className="m-0 text-lg font-bold text-[var(--color-ai)] tabular-nums">
                            {formatYen(k.r7_yen)}
                          </p>
                          <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                            <span>{k.kous.length}項</span>
                            <DiffBadge value={k.diff_yen} />
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {/* Level 2 -> Level 3: Kou list */}
                  {activeKan && !activeKou ? (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                          （款）{activeKan.name} の内訳（項を選択）
                        </h3>
                        <span className="text-sm font-bold text-[var(--color-ai)] tabular-nums">
                          計 {formatYen(activeKan.r7_yen)}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {activeKan.kous.map((ko) => {
                          const share =
                            activeKan.r7_yen && activeKan.r7_yen > 0 && ko.r7_yen !== null
                              ? (ko.r7_yen / activeKan.r7_yen) * 100
                              : 0;
                          return (
                            <button
                              key={ko.name}
                              type="button"
                              onClick={() => {
                                setSelectedKou(ko.name);
                                setSelectedMoku(null);
                              }}
                              className="paper-card p-4 text-left hover:border-[var(--color-ai)] cursor-pointer transition-colors space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-bold text-[var(--color-ink)]">
                                  （項）{ko.name}
                                </span>
                                <ChevronRight className="w-4 h-4 text-[var(--color-ai)] shrink-0" />
                              </div>
                              <div className="flex items-baseline justify-between gap-2">
                                <span className="text-base font-bold text-[var(--color-ai)] tabular-nums">
                                  {formatYen(ko.r7_yen)}
                                </span>
                                <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                                  {share.toFixed(1)}%・{ko.mokus.length}目
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-[var(--color-paper-muted)] overflow-hidden">
                                <div
                                  className="h-full bg-[var(--color-ai)] rounded-full"
                                  style={{ width: `${Math.min(100, Math.max(share, 1))}%` }}
                                />
                              </div>
                              <DiffBadge value={ko.diff_yen} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}

                  {/* Level 3 -> Level 4: Moku list */}
                  {activeKou && !activeMoku ? (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                          （項）{activeKou.name} の内訳（目を選択）
                        </h3>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedKou(null);
                            if (activeKan && activeKan.kous.length === 1) {
                              setSelectedKan(null);
                            }
                          }}
                          className="text-xs font-semibold text-[var(--color-ai)] hover:underline cursor-pointer"
                        >
                          ← 一覧へ戻る
                        </button>
                      </div>
                      <div className="space-y-2">
                        {activeKou.mokus.map((mo) => (
                          <button
                            key={mo.name}
                            type="button"
                            onClick={() => setSelectedMoku(mo.name)}
                            className="w-full paper-card p-3.5 text-left hover:border-[var(--color-ai)] cursor-pointer transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-sm font-bold text-[var(--color-ink)]">
                                  （目）{mo.name}
                                </span>
                                <span className="text-[11px] text-[var(--color-ink-muted)]">
                                  {mo.projects.length}事業
                                </span>
                                {mo.achievement_refs.length > 0 ? (
                                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#eef4f8] text-[#1b3a5c] border border-[#c8d7e6]">
                                    成果 {mo.achievement_refs.length}
                                  </span>
                                ) : null}
                                {mo.outsourcing_count > 0 ? (
                                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-[#f4eff6] text-[#5b3b6b] border border-[#d7c6df] tabular-nums">
                                    委託料 {formatShortYen(mo.outsourcing_total_yen)} ({mo.outsourcing_count}件)
                                  </span>
                                ) : null}
                              </div>
                            </div>
                            <div className="flex items-center gap-3 sm:text-right shrink-0">
                              <div>
                                <p className="m-0 text-sm font-bold text-[var(--color-ai)] tabular-nums">
                                  {formatYen(mo.r7_yen)}
                                </p>
                                <DiffBadge value={mo.diff_yen} />
                              </div>
                              <ChevronRight className="w-4 h-4 text-[var(--color-ai)] shrink-0" />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {/* Level 4: Projects & Achievements & Outsourcing */}
                  {activeMoku && activeKou && activeKan ? (
                    <div className="space-y-4">
                      <div className="paper-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-base sm:text-lg font-bold text-[var(--color-ink)] m-0">
                            （目）{activeMoku.name}
                          </h3>
                          <p className="text-xs text-[var(--color-ink-muted)] m-0 mt-0.5">
                            {activeMoku.projects.length}事業 ／ 主要施策の成果{' '}
                            {activeMoku.achievement_refs.length}件
                            {detail.totals.outsourcing_count > 0
                              ? ` ／ 委託料 ${activeMoku.outsourcing_count}件（${formatYen(activeMoku.outsourcing_total_yen)}）`
                              : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1 shrink-0">
                          <p className="m-0 text-lg font-bold text-[var(--color-ai)] tabular-nums">
                            {formatYen(activeMoku.r7_yen)}
                          </p>
                          <DiffBadge value={activeMoku.diff_yen} />
                        </div>
                      </div>

                      <div className="space-y-2">
                        {activeMoku.projects.map((p) =>
                          renderProjectRow(p, `${activeKan.name}/${activeKou.name}/${activeMoku.name}`),
                        )}
                      </div>

                      {/* Show unlinked moku-level outsourcing if any */}
                      {activeMoku.outsourcing_count > 0 ? (
                        <div className="pt-2 border-t border-[var(--color-line)] flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-[var(--color-ink-secondary)]">
                            この目の委託料全件（{activeMoku.outsourcing_count}件・
                            {formatYen(activeMoku.outsourcing_total_yen)}）を横断一覧で確認できます。
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setItakuKan(activeKan.name);
                              setItakuQuery(activeMoku.name);
                              setTab('outsourcing');
                            }}
                            className="font-semibold text-[var(--color-ai)] hover:underline cursor-pointer"
                          >
                            委託料タブで全件開く →
                          </button>
                        </div>
                      ) : null}

                      {/* Show any extra achievement cards attached to this moku not yet expanded via project */}
                      {activeMoku.achievement_refs.some(
                        (aid) =>
                          !activeMoku.projects.some((p) => p.achievement_refs.includes(aid)),
                      ) ? (
                        <div className="space-y-2 pt-2 border-t border-[var(--color-line)]">
                          <p className="m-0 text-xs font-bold text-[var(--color-ink)]">
                            この目のその他の成果カード
                          </p>
                          {activeMoku.achievement_refs
                            .filter(
                              (aid) =>
                                !activeMoku.projects.some((p) =>
                                  p.achievement_refs.includes(aid),
                                ),
                            )
                            .map((aid) => {
                              const ach = achMap.get(aid);
                              return ach ? <AchievementCard key={ach.id} ach={ach} /> : null;
                            })}
                        </div>
                      ) : null}

                      {activeKou.mokus.length > 1 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedMoku(null)}
                          className="text-xs font-semibold text-[var(--color-ai)] hover:underline cursor-pointer"
                        >
                          ← （項）{activeKou.name} の目一覧へ戻る
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </>
              )}
            </div>
          ) : tab === 'nature' ? (
            /* ================= EXPENDITURE NATURE & SETSU TAB ================= */
            <div className="space-y-5">
              {/* 4 major nature groups */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {detail.expenditure_nature.groups.map((g, idx) => (
                  <div key={g.name} className="paper-card p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                      />
                      <span className="text-xs font-bold text-[var(--color-ink)]">{g.name}</span>
                    </div>
                    <p className="m-0 text-base font-bold text-[var(--color-ai)] tabular-nums">
                      {formatShortYen(g.r7_thousand * 1000)}
                    </p>
                    <p className="m-0 text-[11px] text-[var(--color-ink-muted)] tabular-nums">
                      構成比 {g.r7_pct.toFixed(1)}% ／ 前年比{' '}
                      {g.yoy_pct > 0 ? '+' : ''}
                      {g.yoy_pct.toFixed(1)}%
                    </p>
                  </div>
                ))}
              </div>

              {/* Nature selector pills */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--color-ink-muted)] m-0">
                  性質区分を選択（一般会計ベース・節別×款別へ連携）
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(detail.expenditure_nature.overview_mapping).map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setSelectedNatureLabel(label);
                        setShowAllSetsu(false);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors border ${
                        selectedNatureLabel === label
                          ? 'bg-[var(--color-ai)] text-white border-[var(--color-ai)]'
                          : 'bg-white text-[var(--color-ink-secondary)] border-[var(--color-line)] hover:border-[var(--color-ai)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected nature description */}
              <div className="paper-card p-4 space-y-2">
                {detail.expenditure_nature.items
                  .filter((it) =>
                    (detail.expenditure_nature.overview_mapping[selectedNatureLabel]?.nature_names ?? [
                      selectedNatureLabel,
                    ]).includes(it.name),
                  )
                  .map((it) => (
                    <div
                      key={it.name}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-line)] last:border-0 pb-2 last:pb-0"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[var(--color-ink)]">
                            {it.name}
                          </span>
                          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--color-paper-muted)] text-[var(--color-ink-secondary)]">
                            {it.group}
                          </span>
                        </div>
                        <p className="m-0 text-xs text-[var(--color-ink-secondary)]">
                          {it.description}
                        </p>
                      </div>
                      <div className="sm:text-right shrink-0 tabular-nums">
                        <p className="m-0 text-base font-bold text-[var(--color-ai)]">
                          {it.r7_thousand.toLocaleString('ja-JP')}千円（{it.r7_pct.toFixed(1)}%）
                        </p>
                        <p className="m-0 text-[11px] text-[var(--color-ink-muted)]">
                          前年比 {formatSignedDiffThousand(it.diff_thousand)}（
                          {it.yoy_pct > 0 ? '+' : ''}
                          {it.yoy_pct.toFixed(1)}%）
                        </p>
                      </div>
                    </div>
                  ))}
                <p className="m-0 text-[11px] text-[var(--color-ink-muted)] leading-relaxed pt-1 border-t border-[var(--color-line)]">
                  ※ {detail.expenditure_nature.note}
                </p>
              </div>

              {/* Setsu selector + Kan cross breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                <div className="lg:col-span-2 paper-card p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h4 className="text-xs font-bold text-[var(--color-ink)] m-0">
                      節別決算額調（選択で款別展開）
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowAllSetsu((v) => !v)}
                      className="text-[11px] text-[var(--color-ai)] hover:underline cursor-pointer"
                    >
                      {showAllSetsu
                        ? '関連節のみ'
                        : `全${detail?.expenditure_nature.setsu_breakdown.length ?? 0}節を表示`}
                    </button>
                  </div>
                  <div className="space-y-1 max-h-96 overflow-y-auto thin-scroll pr-1">
                    {detail.expenditure_nature.setsu_breakdown
                      .filter((s) => {
                        if (showAllSetsu) return true;
                        const codes =
                          detail.expenditure_nature.overview_mapping[selectedNatureLabel]
                            ?.setsu_codes ?? [];
                        return codes.includes(s.code);
                      })
                      .map((s) => (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() => setSelectedSetsuCode(s.code)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                            selectedSetsuCode === s.code
                              ? 'bg-[var(--color-ai)] text-white'
                              : 'hover:bg-[var(--color-paper-muted)] text-[var(--color-ink)]'
                          }`}
                        >
                          <span className="truncate">
                            <span className="opacity-70 tabular-nums mr-1">{s.code}</span>
                            <span className="font-medium">{s.name}</span>
                          </span>
                          <span className="tabular-nums font-semibold shrink-0">
                            {formatShortYen(s.actual_r7_yen)}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* Selected Setsu x Kan bars */}
                <div className="lg:col-span-3 paper-card p-4 space-y-3">
                  {(() => {
                    const s = detail.expenditure_nature.setsu_breakdown.find(
                      (x) => x.code === selectedSetsuCode,
                    );
                    if (!s) return null;
                    const maxKan = Math.max(...s.by_kan.map((k) => k.amount_yen), 1);
                    return (
                      <>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--color-line)] pb-2.5">
                          <div>
                            <h4 className="text-base font-bold text-[var(--color-ink)] m-0">
                              節{s.code} {s.name} — 分野（款）別の内訳
                            </h4>
                            <p className="m-0 text-[11px] text-[var(--color-ink-muted)] tabular-nums mt-0.5">
                              最終予算 {formatYen(s.final_r7_yen)} ／ 執行率{' '}
                              {s.exec_rate_r7_pct !== null ? `${s.exec_rate_r7_pct}%` : '—'} ／
                              対前年比 {typeof s.yoy_pct === 'string' ? s.yoy_pct : s.yoy_pct !== null ? `${s.yoy_pct}%` : '—'}
                            </p>
                          </div>
                          <span className="text-base font-bold text-[var(--color-ai)] tabular-nums">
                            {formatYen(s.actual_r7_yen)}
                          </span>
                        </div>

                        {s.by_kan.length === 0 ? (
                          <p className="text-xs text-[var(--color-ink-muted)] m-0">
                            決算支出はありません（予備費は充用先に計上済み）。
                          </p>
                        ) : (
                          <ul className="list-none pl-0 m-0 space-y-2 text-xs">
                            {s.by_kan.map((k, idx) => (
                              <li key={k.kan} className="space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-medium text-[var(--color-ink)]">
                                    {k.kan}
                                  </span>
                                  <div className="flex items-center gap-2 tabular-nums">
                                    <span className="font-semibold text-[var(--color-ink)]">
                                      {formatYen(k.amount_yen)}
                                    </span>
                                    <span className="text-[11px] text-[var(--color-ink-muted)] w-11 text-right">
                                      {s.actual_r7_yen > 0
                                        ? `${((k.amount_yen / s.actual_r7_yen) * 100).toFixed(1)}%`
                                        : '—'}
                                    </span>
                                    {s.code === 12 ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setItakuKan(k.kan);
                                          setItakuQuery('');
                                          setTab('outsourcing');
                                        }}
                                        className="text-[10.5px] font-semibold text-[var(--color-ai)] hover:underline cursor-pointer whitespace-nowrap"
                                      >
                                        明細→
                                      </button>
                                    ) : null}
                                  </div>
                                </div>
                                <div className="h-2 rounded-full bg-[var(--color-paper-muted)] overflow-hidden">
                                  <div
                                    className="h-full rounded-full"
                                    style={{
                                      width: `${(k.amount_yen / maxKan) * 100}%`,
                                      backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length],
                                    }}
                                  />
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}

                        {s.code === 12 ? (
                          <div className="pt-2 border-t border-[var(--color-line)] flex justify-end">
                            {detail.totals.outsourcing_count > 0 ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setItakuKan('all');
                                  setItakuQuery('');
                                  setTab('outsourcing');
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[var(--color-ai)] hover:bg-[var(--color-ai-hover)] px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
                              >
                                全{detail.totals.outsourcing_count}件の委託料明細・業者名を検索する →
                              </button>
                            ) : (
                              <span className="text-[11px] text-[var(--color-ink-muted)]">
                                ※ 委託先業者別の全件明細PDFは公式資料上未公開のため、款別決算額のみ収録しています。
                              </span>
                            )}
                          </div>
                        ) : null}
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Reserve fund usage */}
              <div className="paper-card p-4 space-y-2">
                <h4 className="text-sm font-bold text-[var(--color-ink)] m-0">
                  {detail.meta.fiscal_year} 予備費充用一覧（{detail.reserve_usage.length}件・計{' '}
                  {detail.reserve_usage
                    .reduce((s, r) => s + r.amount_thousand, 0)
                    .toLocaleString('ja-JP')}
                  千円）
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[var(--color-line)] text-[var(--color-ink-muted)]">
                        <th className="py-1.5 pr-2 font-semibold">款・目</th>
                        <th className="py-1.5 px-2 font-semibold">事業名・充用内容</th>
                        <th className="py-1.5 pl-2 font-semibold text-right">金額</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.reserve_usage.map((ru, i) => (
                        <tr key={i} className="border-b border-[var(--color-line)]/60 last:border-0">
                          <td className="py-1.5 pr-2 whitespace-nowrap text-[var(--color-ink-secondary)]">
                            {ru.kan} / {ru.moku}
                          </td>
                          <td className="py-1.5 px-2 text-[var(--color-ink)]">
                            {ru.project}（{ru.detail}）
                          </td>
                          <td className="py-1.5 pl-2 text-right tabular-nums font-medium whitespace-nowrap">
                            {ru.amount_thousand.toLocaleString('ja-JP')}千円
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* ================= OUTSOURCING TAB ================= */
            detail.outsourcing.length === 0 ? (
              <div className="paper-card p-6 space-y-3 text-sm text-[var(--color-ink-secondary)]">
                <h3 className="text-base font-bold text-[var(--color-ink)] m-0">
                  委託料の委託先別・全件明細は未公開です
                </h3>
                <p className="m-0 leading-relaxed">
                  {detail.meta.city_name}が公開している{detail.meta.fiscal_year}の決算資料には、
                  <strong>款別・節別（節12 委託料）の決算額</strong>および各事業の決算額は記載されていますが、
                  委託先業者名入りの全件契約明細PDFは確認できていません。
                </p>
                <p className="m-0 text-xs text-[var(--color-ink-muted)] leading-relaxed">
                  各分野（款）ごとの委託料（節12）合計額は「歳出 性質別・節別×款別」タブで確認できます。今後、公式資料で全件明細が公開された場合に追記予定です。
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAllSetsu(true);
                      setSelectedSetsuCode(12);
                      setTab('nature');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-[var(--color-ai)] hover:bg-[var(--color-ai-hover)] px-3.5 py-2 rounded-lg cursor-pointer transition-colors"
                  >
                    節12 委託料の款別決算額を見る →
                  </button>
                </div>
              </div>
            ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="relative md:col-span-6">
                  <Search className="w-4 h-4 text-[var(--color-ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={itakuQuery}
                    onChange={(e) => {
                      setItakuQuery(e.target.value);
                      setItakuLimit(50);
                    }}
                    placeholder="業務内容・委託先業者・事業名・目名で検索…"
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--color-line-strong)] bg-white text-sm text-[var(--color-ink)] focus:border-[var(--color-ai)] focus:outline-none"
                  />
                </div>
                <select
                  value={itakuKan}
                  onChange={(e) => {
                    setItakuKan(e.target.value);
                    setItakuLimit(50);
                  }}
                  aria-label="款で絞り込み"
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-[var(--color-line-strong)] bg-white text-sm text-[var(--color-ink)]"
                >
                  <option value="all">すべての款</option>
                  {outsourcingKans.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
                <select
                  value={itakuSort}
                  onChange={(e) =>
                    setItakuSort(e.target.value as 'amount_desc' | 'amount_asc' | 'order')
                  }
                  aria-label="並び順"
                  className="md:col-span-3 px-3 py-2 rounded-lg border border-[var(--color-line-strong)] bg-white text-sm text-[var(--color-ink)]"
                >
                  <option value="amount_desc">金額の大きい順</option>
                  <option value="amount_asc">金額の小さい順</option>
                  <option value="order">予算科目順（原本順）</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-ink-secondary)]">
                <span className="tabular-nums">
                  該当 <strong className="text-[var(--color-ink)]">{filteredOutsourcing.length}件</strong>{' '}
                  ／ 合計{' '}
                  <strong className="text-[var(--color-ai)]">
                    {formatYen(filteredOutsourcingTotal)}
                  </strong>
                </span>
                <span className="text-[11px] text-[var(--color-ink-muted)]">
                  ※ 公式の委託料内訳資料 全{detail.totals.outsourcing_count}件・計
                  {formatYen(detail.totals.outsourcing_total_yen)}と一致
                </span>
              </div>

              <div className="paper-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[var(--color-paper-muted)]/70 border-b border-[var(--color-line)] text-[var(--color-ink-muted)]">
                        <th className="py-2.5 px-3 font-semibold whitespace-nowrap">款 / 目 / 事業</th>
                        <th className="py-2.5 px-3 font-semibold">契約内容・説明</th>
                        <th className="py-2.5 px-3 font-semibold">委託先業者</th>
                        <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">
                          金額（円）
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-line)]">
                      {filteredOutsourcing.slice(0, itakuLimit).map((r) => (
                        <tr key={r.id} className="hover:bg-[var(--color-paper)]/70">
                          <td className="py-2 px-3 align-top">
                            <span className="text-[10.5px] text-[var(--color-ink-muted)] block whitespace-nowrap">
                              {r.kan} / {r.moku}
                            </span>
                            <span className="font-medium text-[var(--color-ink)]">{r.project}</span>
                          </td>
                          <td className="py-2 px-3 align-top text-[var(--color-ink)]">
                            <span>{r.description}</span>
                            {r.category_label && r.category_label !== r.description ? (
                              <span className="block text-[10.5px] text-[var(--color-ink-muted)]">
                                （{r.category_label}）
                              </span>
                            ) : null}
                          </td>
                          <td className="py-2 px-3 align-top text-[var(--color-ink-secondary)]">
                            {r.vendor || '—'}
                          </td>
                          <td className="py-2 px-3 align-top text-right tabular-nums font-semibold text-[var(--color-ink)] whitespace-nowrap">
                            {r.amount_yen.toLocaleString('ja-JP')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredOutsourcing.length > itakuLimit ? (
                  <div className="p-3 border-t border-[var(--color-line)] text-center bg-[var(--color-paper)]/50">
                    <button
                      type="button"
                      onClick={() => setItakuLimit((n) => n + 100)}
                      className="px-4 py-1.5 rounded-lg border border-[var(--color-line-strong)] bg-white text-xs font-semibold text-[var(--color-ai)] hover:bg-[var(--color-ai-light)] cursor-pointer transition-colors"
                    >
                      さらに表示（残り {filteredOutsourcing.length - itakuLimit}件）
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
            )
          )}
        </div>

        {/* Footer Sources */}
        {detail ? (
          <footer className="px-4 sm:px-6 py-3 bg-white border-t border-[var(--color-line)] text-[11px] text-[var(--color-ink-muted)] shrink-0 space-y-1">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-semibold text-[var(--color-ink-secondary)]">公式出典：</span>
              {detail.meta.sources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--color-ai)] hover:underline"
                >
                  {src.title}
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              ))}
            </div>
            <p className="m-0">{detail.meta.basis_note}</p>
          </footer>
        ) : null}
      </div>
    </div>
  );
}
