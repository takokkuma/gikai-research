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
  };
  recent_topics: RecentTopic[];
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
