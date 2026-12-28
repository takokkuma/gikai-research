export type CategoryKey =
  | 'community'
  | 'education'
  | 'childcare'
  | 'welfare'
  | 'urban'
  | 'environment'
  | 'finance'
  | 'economy';

export type StanceKey = 'advancing' | 'considering' | 'cautious' | 'ongoing';

export type MeetingType = 'plenary' | 'committee';

export interface CitySummary {
  slug: string;
  prefecture: string;
  name: string;
  kana: string;
  tagline: string;
  population: number;
  aging_rate: number;
  fiscal_year_label: string;
  minutes_period: string;
  minutes_count: number;
  last_updated: string;
  official_hp_url: string;
  official_minutes_url: string;
}

export interface CitiesIndex {
  schema_version: string;
  updated_at: string;
  cities: CitySummary[];
}

export interface SourceLink {
  title: string;
  url: string;
  note?: string;
}

export interface HighlightKpi {
  label: string;
  value: string;
  unit: string;
  note: string;
}

export interface PopulationPoint {
  year: string;
  population: number;
  households: number | null;
  aging_rate: number | null;
}

export interface FactionSeat {
  name: string;
  seats: number;
}

export interface BreakdownItem {
  label: string;
  amount_oku: number;
  share_pct: number;
  note: string;
}

export interface FiscalTrendPoint {
  fiscal_year: string;
  revenue_oku: number | null;
  expenditure_oku: number | null;
  fund_balance_oku: number | null;
  debt_balance_oku: number | null;
}

export interface FiscalIndicator {
  key: string;
  name: string;
  value: number;
  unit: string;
  prefecture_avg: number | null;
  benchmark_label: string;
  status: 'good' | 'watch' | 'alert';
  household_analogy: string;
  plain_explanation: string;
}

export interface RecentTopic {
  id: string;
  title: string;
  category: CategoryKey;
  badge: string;
  summary: string;
  background: string;
  impact_on_citizens: string;
  budget_or_schedule: string;
  related_department: string;
  related_minutes_filter: {
    category?: string;
    q?: string;
  };
  source_url: string;
  source_title: string;
}

export interface MunicipalityOverview {
  meta: {
    slug: string;
    prefecture: string;
    name: string;
    last_updated: string;
    data_as_of: string;
    disclaimer: string;
    sources: SourceLink[];
  };
  overview: {
    summary: string;
    highlights: HighlightKpi[];
    population_trend: PopulationPoint[];
    demographics_context: string;
    city_profile: {
      mayor: string;
      mayor_term: string;
      council_seats: number;
      council_factions: FactionSeat[];
      comprehensive_plan: {
        title: string;
        period: string;
        vision: string;
        pillars: string[];
      };
      geography_and_character: string;
    };
  };
  finance: {
    budget_year: string;
    settlement_year: string;
    headline_summary: string;
    general_account: {
      budget_total_oku: number;
      settlement_revenue_oku: number;
      settlement_expenditure_oku: number;
      per_capita_expenditure_yen: number;
      per_capita_tax_yen: number;
      revenue_breakdown: BreakdownItem[];
      expenditure_by_purpose: BreakdownItem[];
      expenditure_by_nature: BreakdownItem[];
    };
    trends: FiscalTrendPoint[];
    indicators: FiscalIndicator[];
    furusato_tax: {
      summary: string;
      fiscal_year: string;
      outflow_oku: number | null;
      inflow_oku: number | null;
      source_url: string;
    };
    comparison_note: string;
    has_fiscal_detail?: boolean;
  };
  recent_topics: RecentTopic[];
}

export interface LabeledAmount {
  label: string;
  amount_yen: number | null;
}

export interface RevenueItemDetail {
  name: string;
  r7_yen: number | null;
  r6_yen: number | null;
  diff_yen: number | null;
  details: LabeledAmount[];
}

export interface RevenueCategoryDetail {
  name: string;
  r7_yen: number;
  r6_yen: number;
  diff_yen: number;
  items: RevenueItemDetail[];
}

export interface RevenueOverviewGroup {
  label: string;
  note: string;
  r7_yen: number;
  r6_yen: number;
  diff_yen: number;
  share_pct: number;
  categories: RevenueCategoryDetail[];
}

export interface ExpProjectNode {
  name: string;
  r7_yen: number | null;
  r6_yen: number | null;
  diff_yen: number | null;
  main_items: LabeledAmount[];
  note: string;
  achievement_refs: string[];
  outsourcing_refs: string[];
}

export interface ExpMokuNode {
  name: string;
  r7_yen: number | null;
  r6_yen: number | null;
  diff_yen: number | null;
  outsourcing_total_yen: number;
  outsourcing_count: number;
  projects: ExpProjectNode[];
  achievement_refs: string[];
}

export interface ExpKouNode {
  name: string;
  r7_yen: number | null;
  r6_yen: number | null;
  diff_yen: number | null;
  mokus: ExpMokuNode[];
}

export interface ExpKanNode {
  name: string;
  r7_yen: number | null;
  r6_yen: number | null;
  diff_yen: number | null;
  kous: ExpKouNode[];
}

export interface ExpOverviewGroup {
  label: string;
  note: string;
  r7_yen: number;
  r6_yen: number;
  diff_yen: number;
  share_pct: number;
  kans: ExpKanNode[];
}

export interface NatureGroupSummary {
  name: string;
  r7_thousand: number;
  r7_pct: number;
  r6_thousand: number;
  r6_pct: number;
  diff_thousand: number;
  yoy_pct: number;
  trend_r2_to_r7_thousand: number[];
}

export interface NatureItemDetail {
  group: string;
  name: string;
  r7_thousand: number;
  r7_pct: number;
  r6_thousand: number;
  r6_pct: number;
  diff_thousand: number;
  yoy_pct: number;
  description: string;
  related_setsu_codes: number[];
}

export interface SetsuBreakdownItem {
  code: number;
  name: string;
  initial_r7_yen: number | null;
  final_r7_yen: number | null;
  actual_r7_yen: number;
  share_r7_pct: number | null;
  exec_rate_r7_pct: number | null;
  actual_r6_yen: number | null;
  diff_yen: number | null;
  yoy_pct: number | string | null;
  by_kan: { kan: string; amount_yen: number }[];
}

export interface AchievementRecord {
  id: string;
  kan: string;
  kou: string;
  moku: string;
  department: string;
  name: string;
  budget_current_yen: number | null;
  settlement_yen: number | null;
  effect: string;
  sub_projects: { name: string; amount_yen: number | null; overview: string }[];
  funding: {
    national_yen: number;
    prefectural_yen: number;
    bond_yen: number;
    other_yen: number;
    general_yen: number;
  };
  pdf_page: number;
}

export interface OutsourcingRecord {
  id: string;
  kan: string;
  kou: string;
  moku: string;
  project: string;
  category_label: string;
  description: string;
  amount_yen: number;
  vendor: string;
}

export interface FiscalDetail {
  schema_version: string;
  meta: {
    city_slug: string;
    city_name: string;
    fiscal_year: string;
    last_updated: string;
    basis_note: string;
    sources: SourceLink[];
  };
  totals: {
    revenue_r7_yen: number;
    revenue_r6_yen: number;
    revenue_diff_yen: number;
    expenditure_r7_yen: number;
    expenditure_r6_yen: number;
    expenditure_diff_yen: number;
    balance_yen: number;
    carry_over_next_year_yen: number;
    outsourcing_total_yen: number;
    outsourcing_count: number;
    achievement_count: number;
    project_count: number;
  };
  revenue: {
    autonomous_summary: {
      autonomous_r7_yen: number;
      autonomous_share_pct: number;
      autonomous_diff_yen: number;
      autonomous_yoy_pct: number;
      dependent_r7_yen: number;
      dependent_share_pct: number;
      dependent_diff_yen: number;
      dependent_yoy_pct: number;
    };
    overview_groups: RevenueOverviewGroup[];
  };
  expenditure_purpose: {
    overview_groups: ExpOverviewGroup[];
  };
  expenditure_nature: {
    groups: NatureGroupSummary[];
    items: NatureItemDetail[];
    setsu_breakdown: SetsuBreakdownItem[];
    overview_mapping: Record<string, { nature_names: string[]; setsu_codes: number[] }>;
    note: string;
  };
  achievements: AchievementRecord[];
  outsourcing: OutsourcingRecord[];
  funds_summary: {
    r6_total_thousand: number;
    r7_total_thousand: number;
    diff_thousand: number;
    tsumitate_r7_thousand: number;
    teigaku_r7_thousand: number;
    items: {
      category: string;
      name: string;
      r6_end_thousand: number;
      diff_thousand: number;
      r7_end_thousand: number;
    }[];
  };
  special_taxes_note: string;
  special_taxes_summary: {
    key: string;
    title: string;
    revenue_thousand: number;
    note: string;
  }[];
  reserve_usage: {
    kan: string;
    moku: string;
    project: string;
    detail: string;
    amount_thousand: number;
  }[];
}

export interface SessionMeta {
  session_id: string;
  label: string;
  date_range: string;
  council_ids: (number | string)[];
}

export interface GlossaryEntry {
  term: string;
  meaning: string;
}

export interface MinuteItem {
  id: string;
  session_id: string;
  session_label: string;
  meeting_type: MeetingType;
  meeting_name: string;
  date: string;
  title: string;
  plain_title: string;
  category: CategoryKey;
  sub_categories: CategoryKey[];
  tags: string[];
  summary_3lines: [string, string, string];
  questioner: {
    name: string;
    faction: string;
  };
  respondents: string[];
  issue_detail: string;
  city_response: string;
  city_stance: StanceKey;
  city_stance_note: string;
  department: string;
  related_plan: string;
  timeline: string;
  plain_explanation: string;
  glossary: GlossaryEntry[];
  source: {
    title: string;
    url: string;
    council_id: number | string;
    schedule_id: number | string;
    minute_id: number | string | null;
  };
}

export interface MunicipalityMinutes {
  schema_version: string;
  city_slug: string;
  city_name: string;
  period_label: string;
  last_updated: string;
  sessions: SessionMeta[];
  items: MinuteItem[];
}
