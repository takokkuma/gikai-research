import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calendar, FileText, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useCitiesIndex } from '../hooks/useMunicipalityData';

export function HomePage() {
  const { data, loading, error } = useCitiesIndex();

  return (
    <div className="space-y-10">
      {/* Hero section */}
      <section className="space-y-4 max-w-3xl pt-2">
        <p className="section-eyebrow m-0">Municipal Assembly &amp; Civic Digest</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[var(--color-ink)] leading-tight m-0">
          自治体の「いま」と議会の議論を、
          <br className="hidden sm:inline" />
          だれにでも読みやすく。
        </h1>
        <p className="text-base text-[var(--color-ink-secondary)] leading-relaxed m-0">
          各市区町村の公式ホームページ・財政資料・議会議事録をもとに、人口や財政の状況と直近の議会でのやり取りを高校生〜一般市民向けに整理したポータルです。町内会・自治会の運営や学校現場での調整、日々の暮らしの確認にお役立てください。
        </p>
      </section>

      {/* Value props (clean hairline columns, no nested icon bento) */}
      <section
        aria-label="当ポータルの特徴"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-y border-[var(--color-line)]"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[var(--color-ai)] font-semibold text-sm">
            <FileText className="w-4 h-4" aria-hidden="true" />
            1ページ目：概要・財政・トピック
          </div>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
            人口や高齢化率、予算・決算、基金と市債の推移、家計に例えた財政指標、注目トピックをグラフ付きで俯瞰できます。
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[var(--color-asagi)] font-semibold text-sm">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            2ページ目：議会議事録の分析
          </div>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
            本会議・常任委員会の質疑を8カテゴリ・市のスタンス・キーワードで絞り込み、用語解説や担当課メモと合わせて確認できます。
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[var(--color-kohaku)] font-semibold text-sm">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            中立表現と公式出典リンク
          </div>
          <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
            論評を避け、質問した議員名（会派）・答弁した市の役職を事実として明記。すべての項目から公式議事録原文へ遷移できます。
          </p>
        </div>
      </section>

      {/* City index */}
      <section aria-labelledby="cities-heading" className="space-y-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="cities-heading" className="text-2xl font-bold text-[var(--color-ink)] m-0">
              収録市区町村
            </h2>
            <p className="text-sm text-[var(--color-ink-muted)] m-0 mt-1">
              自治体を選ぶと「概要・財政・直近のトピック」が開きます
            </p>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="paper-card p-6 h-56 animate-pulse bg-[var(--color-paper-muted)]" />
          </div>
        )}

        {error && (
          <div className="paper-card p-6 border-[#e4bcbc] bg-[var(--color-akacha-light)] text-[#842e2c] text-sm">
            {error}
          </div>
        )}

        {!loading && !error && data && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.cities.map((city) => (
              <article
                key={city.slug}
                className="paper-card paper-card-hover p-6 flex flex-col gap-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-ai)]">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {city.prefecture}
                    <span className="text-[var(--color-ink-muted)] font-normal ml-1">
                      （{city.kana}）
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--color-ink)] m-0">{city.name}</h3>
                  <p className="text-sm text-[var(--color-ink-secondary)] leading-relaxed m-0">
                    {city.tagline}
                  </p>
                </div>

                <dl className="grid grid-cols-3 gap-3 py-3 border-y border-[var(--color-line)] m-0 text-sm">
                  <div>
                    <dt className="text-xs text-[var(--color-ink-muted)]">人口</dt>
                    <dd className="m-0 font-bold text-[var(--color-ink)] tabular-nums">
                      {(Math.round(city.population / 100) / 100).toFixed(2)}万人
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--color-ink-muted)]">高齢化率</dt>
                    <dd className="m-0 font-bold text-[var(--color-ink)] tabular-nums">
                      {city.aging_rate.toFixed(1)}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--color-ink-muted)]">分析議事録</dt>
                    <dd className="m-0 font-bold text-[var(--color-ai)] tabular-nums">
                      {city.minutes_count}件
                    </dd>
                  </div>
                </dl>

                <div className="text-xs text-[var(--color-ink-muted)] space-y-1">
                  <p className="m-0 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    対象議事録：{city.minutes_period}
                  </p>
                  <p className="m-0 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    財政基準：{city.fiscal_year_label}（更新 {city.last_updated}）
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 mt-auto pt-1">
                  <Link
                    to={`/${city.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-[var(--color-ai)] hover:bg-[var(--color-ai-hover)] text-white text-sm font-semibold transition-colors"
                  >
                    概要・財政を見る
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={`/${city.slug}/minutes`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--color-line-strong)] bg-white hover:bg-[var(--color-paper-muted)] text-[var(--color-ink)] text-sm font-semibold transition-colors"
                  >
                    議事録を調べる（{city.minutes_count}件）
                  </Link>
                </div>
              </article>
            ))}

            {/* Planned expansion note card */}
            <article className="rounded-xl border border-dashed border-[var(--color-line-strong)] bg-[var(--color-paper-muted)]/60 p-6 flex flex-col justify-center gap-2 text-[var(--color-ink-secondary)]">
              <p className="text-xs font-bold tracking-wider text-[var(--color-ink-muted)] m-0">
                今後の追加予定
              </p>
              <h3 className="text-xl font-bold text-[var(--color-ink)] m-0">
                他の市区町村も順次追加可能
              </h3>
              <p className="text-sm leading-relaxed m-0">
                データ構造とサイト本体を分離しているため、同じ形式で近隣自治体（埼玉県川越市など）や全国の市区町村を順次追加できる設計になっています。
              </p>
            </article>
          </div>
        )}
      </section>
    </div>
  );
}
