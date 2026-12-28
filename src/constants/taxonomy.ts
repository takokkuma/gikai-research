import type { CategoryKey, StanceKey } from '../types/municipality';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  accentHex: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: 'community',
    label: '地域・自治会・防災',
    shortLabel: '地域・防災',
    description: '町内会・自治会、防犯、避難所、災害対策、地域コミュニティ支援',
    badgeBg: 'bg-[#eef4f8]',
    badgeText: 'text-[#1b3a5c]',
    badgeBorder: 'border-[#c8d7e6]',
    accentHex: '#1b3a5c',
  },
  {
    key: 'education',
    label: '教育・学校',
    shortLabel: '教育・学校',
    description: '小中学校、教職員の働き方、給食、GIGAスクール、特別支援・生涯学習',
    badgeBg: 'bg-[#e8f3f1]',
    badgeText: 'text-[#0f5e57]',
    badgeBorder: 'border-[#b9dcd7]',
    accentHex: '#0f766e',
  },
  {
    key: 'childcare',
    label: '子育て・若者',
    shortLabel: '子育て',
    description: '保育園、学童、児童相談、妊娠・出産支援、若者・ヤングケアラー',
    badgeBg: 'bg-[#faf1e6]',
    badgeText: 'text-[#8c4b11]',
    badgeBorder: 'border-[#e6cdb0]',
    accentHex: '#b45309',
  },
  {
    key: 'welfare',
    label: '福祉・医療・介護',
    shortLabel: '福祉・医療',
    description: '高齢者支援、介護保険、障がい福祉、国民健康保険、地域医療',
    badgeBg: 'bg-[#f4eff6]',
    badgeText: 'text-[#5b3b6b]',
    badgeBorder: 'border-[#d7c6df]',
    accentHex: '#6b497d',
  },
  {
    key: 'urban',
    label: 'まちづくり・インフラ・交通',
    shortLabel: '都市・交通',
    description: '道路、駅周辺整備、デマンド交通・バス、公共施設、上下水道、基地跡地',
    badgeBg: 'bg-[#eef2f5]',
    badgeText: 'text-[#314a60]',
    badgeBorder: 'border-[#cbd5df]',
    accentHex: '#3c5a75',
  },
  {
    key: 'environment',
    label: '環境・ごみ・公園',
    shortLabel: '環境・公園',
    description: 'ごみ処理、リサイクル、火葬場、脱炭素、公園・緑地、猛暑対策',
    badgeBg: 'bg-[#ebf3ec]',
    badgeText: 'text-[#285c37]',
    badgeBorder: 'border-[#bdd6c2]',
    accentHex: '#2f6f41',
  },
  {
    key: 'finance',
    label: '財政・行政運営・DX',
    shortLabel: '財政・DX',
    description: '予算・決算、ふるさと納税、職員体制、窓口DX・生成AI、契約・行革',
    badgeBg: 'bg-[#f3f1eb]',
    badgeText: 'text-[#4e4637]',
    badgeBorder: 'border-[#d8d2c5]',
    accentHex: '#645945',
  },
  {
    key: 'economy',
    label: '産業・観光・文化・スポーツ',
    shortLabel: '産業・文化',
    description: '商工業・農業支援、観光、祭り・イベント、図書館・体育館・文化財',
    badgeBg: 'bg-[#f8eeee]',
    badgeText: 'text-[#843331]',
    badgeBorder: 'border-[#e3c6c5]',
    accentHex: '#9f3a38',
  },
];

export const CATEGORY_MAP: Record<CategoryKey, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, CategoryMeta>;

export interface StanceMeta {
  key: StanceKey;
  label: string;
  description: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const STANCES: StanceMeta[] = [
  {
    key: 'advancing',
    label: '推進・実施予定',
    description: '市が新規事業や制度拡充・見直しを具体的に進める方針を示した議題',
    badgeBg: 'bg-[#e6f4f2]',
    badgeText: 'text-[#0c5c55]',
    badgeBorder: 'border-[#a7d7d0]',
  },
  {
    key: 'considering',
    label: '検討・調査中',
    description: '今後の課題として研究・調査・関係機関との調整を続ける方針の議題',
    badgeBg: 'bg-[#fbf1e1]',
    badgeText: 'text-[#8f4408]',
    badgeBorder: 'border-[#e7c99b]',
  },
  {
    key: 'cautious',
    label: '慎重・現状維持',
    description: '財源や制度上の制約等により、現時点では実施に慎重または見送りとした議題',
    badgeBg: 'bg-[#f9ecec]',
    badgeText: 'text-[#842e2c]',
    badgeBorder: 'border-[#e4bcbc]',
  },
  {
    key: 'ongoing',
    label: '継続・運用中',
    description: 'すでに実施中の施策・運用状況を説明し、今後も継続すると答弁した議題',
    badgeBg: 'bg-[#edf2f7]',
    badgeText: 'text-[#2c435a]',
    badgeBorder: 'border-[#c6d3e0]',
  },
];

export const STANCE_MAP: Record<StanceKey, StanceMeta> = Object.fromEntries(
  STANCES.map((s) => [s.key, s]),
) as Record<StanceKey, StanceMeta>;

export const CHART_PALETTE = [
  '#1b3a5c',
  '#0f766e',
  '#b45309',
  '#4e6f8c',
  '#2f6f41',
  '#6b497d',
  '#9f3a38',
  '#7c7566',
];
