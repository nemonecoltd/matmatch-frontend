import OutLink from './OutLink'
import { BUSINESS } from '@/lib/business'
import { fmtDate, type DiscoverPanel, type PortalItem, type PortalToday } from './types'
import { PORTAL_LAB, PORTAL_SERVICES, PORTAL_SNS, SANTA_QUOTES } from '@/lib/portalContent'
import { SantaWidget } from './Widgets'
import ObservationTabs from './ObservationTabs'

function SectionHeader({ title, desc, href, link, id }: { title: string; desc: string; href?: string; link?: string; id?: string }) {
  return (
    <div id={id} className="mb-5 flex items-start justify-between gap-4 scroll-mt-20">
      <div className="flex items-start gap-3">
        <span aria-hidden className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-[#35577A]"><span className="block h-2.5 w-2.5 rounded-[3px] border-2 border-white" /></span>
        <div>
          <h2 className="not-italic text-[20px] font-bold leading-tight text-[#1A2430]">{title}</h2>
          <p className="mt-1 text-[13px] text-[#6B7785]">{desc}</p>
        </div>
      </div>
      {href && link && <a href={href} className="mt-1 whitespace-nowrap text-[12px] text-[#6B7785] no-underline hover:text-[#35577A]">{link} →</a>}
    </div>
  )
}

function Arrow() {
  return <span aria-hidden className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border border-[#C9D3E0] text-[13px] text-[#35577A] transition-colors group-hover:bg-[#35577A] group-hover:text-white">→</span>
}

const FALLBACK_IMG: Record<string, string> = { pace: '/portal/og-pace.jpg', aim: '/portal/og-aim.jpg', plants: '/portal/og-plants.jpg', youtube: '/portal/og-home.jpg', podcast: '/portal/podcast-cover.jpg', blog: '/portal/blog-placeholder.jpg', santa_stories: '/portal/og-santa.jpg' }

function RankMark({ n, className = '' }: { n: number; className?: string }) {
  return <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-[12px] font-bold ${n === 1 ? 'bg-[#35577A] text-white' : 'bg-[#EEF2F6] text-[#35577A]'} ${className}`}>{n}</span>
}

// 1번(리드)은 썸네일 카드, 2~5번은 텍스트 줄. 이미지가 없으면(외부 원본 등) 서비스 대표 이미지로 대체한다.
function DiscoverPanelCard({ panel }: { panel: DiscoverPanel }) {
  const [lead, ...rest] = panel.items
  const img = lead.image || FALLBACK_IMG[lead.service]
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E3E8EE] bg-white shadow-[0_2px_12px_rgba(20,40,60,.06)]">
      <div className="flex items-baseline justify-between gap-2 px-4 pb-3 pt-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#35577A]">{panel.category}</span>
          <h3 className="not-italic text-[16px] font-bold leading-tight text-[#1A2430]">{panel.title}</h3>
        </div>
        <a href={panel.link} {...(panel.link.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="whitespace-nowrap text-[11px] text-[#6B7785] no-underline hover:text-[#35577A]">더 보기 →</a>
      </div>
      <OutLink href={lead.url} service={lead.service} slot={lead.slot} className="group block no-underline">
        <div className="relative aspect-[2/1] overflow-hidden bg-[#F5F8FB]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={lead.title} loading="lazy" referrerPolicy="no-referrer" className={`h-full w-full object-cover ${lead.service === 'plants' ? 'object-left' : 'object-center'} transition-transform duration-500 group-hover:scale-[1.03]`} />
          {panel.ranked && <RankMark n={1} className="absolute left-3 top-3 h-7 w-7 text-[14px]" />}
          {lead.badge && <span className="absolute right-3 top-3 rounded-full bg-[#35577A] px-2.5 py-1 text-[10px] font-semibold text-white">{lead.badge}</span>}
        </div>
        <div className="px-4 pb-3 pt-3">
          <h4 className="not-italic text-[15px] font-semibold leading-snug text-[#1A2430] line-clamp-2">{lead.title}</h4>
          {(() => { const meta = [!panel.ranked && lead.published_at ? fmtDate(lead.published_at).slice(5) : '', lead.summary].filter(Boolean).join(' · '); return meta ? <p className="mt-1 text-[12px] leading-relaxed text-[#6B7785] line-clamp-1">{meta}</p> : null })()}
        </div>
      </OutLink>
      <ul className="mt-auto divide-y divide-[#EEF2F6] border-t border-[#EEF2F6]">
        {rest.map((it, i) => (
          <li key={`${it.service}-${it.id}`}>
            <OutLink href={it.url} service={it.service} slot={it.slot} className="flex items-center gap-3 px-4 py-2.5 no-underline hover:bg-[#F7F9FC]">
              {panel.ranked ? <RankMark n={it.rank ?? i + 2} /> : <span aria-hidden className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#C9D3E0]" />}
              <span className="min-w-0 flex-1 truncate text-[13px] text-[#1A2430]">{it.title}</span>
              {!panel.ranked && it.published_at && <span className="flex-shrink-0 text-[11px] text-[#9AA5B1]">{fmtDate(it.published_at).slice(5)}</span>}
            </OutLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Hero({ date }: { date: string }) {
  const d = date ? date.replace(/-/g, '.') : ''
  return (
    <section className="relative isolate min-h-[410px] overflow-hidden bg-[#16212e] md:h-[clamp(400px,32vw,500px)]" aria-label="오늘의 네모네">
      {/* 히어로(2026-11-09 교체): 원형 창(거울) 너머 제주 바다 — 1983x793 한 장. 오른쪽의 창이 항상 보이도록 모바일은 right center로 맞춘다(사용자 지정).
          왼쪽은 타일 벽이라 남색 그라데이션으로 눌러 글자를 읽히게 하고, 오른쪽 창은 거의 그대로 둔다 */}
      <div className="absolute inset-0 -z-10 bg-cover bg-[position:right_center] md:bg-[position:center_55%]" style={{ backgroundImage: "url('/portal/hero-v2.webp')" }} />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0f1a26]/65 via-[#0f1a26]/25 to-[#0f1a26]/80 md:bg-gradient-to-r md:from-[#0f1a26]/80 md:via-[#0f1a26]/45 md:via-[42%] md:to-transparent" />
      <div className="mx-auto flex h-full min-h-[410px] max-w-[1200px] flex-col justify-end px-4 pb-8 pt-32 md:min-h-0 md:px-10 md:pt-20">
        <p className="text-[11px] uppercase tracking-[0.12em] text-white/80">The world, observed by Nemone</p>
        <h1 className="not-italic mt-3 text-[30px] font-semibold leading-[1.25] text-white md:text-[40px]">오늘, 세상은<br />어떻게 달라지고 있을까?</h1>
        <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-white/85 md:text-[15px]">도시의 새로운 취향부터 한 접시의 변화,<br className="hidden md:block" /> 자라는 식물과 마음, 기업의 긴 흐름까지.</p>
        <p className="mt-5 text-[11px] uppercase tracking-[0.12em] text-white/70">Nemone Observatory · {d}</p>
      </div>
    </section>
  )
}

function NewsBox({ news }: { news: PortalToday['news'] }) {
  return (
    <section aria-label="주요 소식" className="rounded-2xl border border-[#E3E8EE] bg-white p-5">
      <div className="mb-1 flex items-center justify-between"><h3 className="not-italic text-[15px] font-bold text-[#1A2430]">주요 소식</h3><a href="https://home.nemoneai.com/notice/" className="text-[12px] text-[#6B7785] no-underline hover:text-[#35577A]">전체보기 →</a></div>
      {news.length === 0 ? <p className="py-4 text-[13px] text-[#6B7785]">새 소식이 없어요.</p> : news.map((n) => (
        <OutLink key={n.id} href={n.url} service="home" slot="news" className="block border-b border-[#E3E8EE] py-3 no-underline last:border-b-0">
          <p className="text-[13px] font-medium leading-snug text-[#1A2430] line-clamp-2">{n.title}</p>
          <p className="mt-1 text-[11px] text-[#8A95A3]">{n.date}</p>
        </OutLink>
      ))}
    </section>
  )
}

// 오늘의 발견 / 오늘의 관찰 — 2026-10-29 위치 맞교환: 왼쪽 본문(제목 포함)만 서로 바꾸고 오른쪽 사이드는 각 섹션에 그대로 둔다.
//   첫 섹션 = 오늘의 관찰(왼쪽) + 산타 한마디·주요 소식(오른쪽), 둘째 섹션 = 오늘의 발견(왼쪽) + 네모네 AIM 최신 글(오른쪽)
function DiscoverMain({ today }: { today: PortalToday }) {
  const panels = (today.discover || []).filter((p) => Array.isArray(p?.items) && p.items.length > 0) // 구버전 응답 형태가 섞여도 깨지지 않게
  return panels.length > 0 ? (
    <div className="grid gap-4 md:grid-cols-3 md:gap-5">{panels.map((p) => <DiscoverPanelCard key={p.key} panel={p} />)}</div>
  ) : (
    <p className="rounded-2xl border border-dashed border-[#D5DCE5] p-8 text-center text-[14px] text-[#6B7785]">오늘의 발견을 준비하고 있어요.</p>
  )
}

function ObserveMain({ today }: { today: PortalToday }) {
  return today.observe.all.length > 0 ? (
    <ObservationTabs observe={today.observe} />
  ) : (
    <p className="rounded-2xl border border-dashed border-[#D5DCE5] p-8 text-center text-[14px] text-[#6B7785]">오늘의 관찰을 준비하고 있어요.</p>
  )
}

// 첫 섹션(page.tsx의 DiscoverSection 자리): 오늘의 관찰 + 오른쪽 사이드(산타 한마디·주요 소식)
export function DiscoverSection({ today }: { today: PortalToday }) {
  const seed = Math.floor((Date.now() + 9 * 3600 * 1000) / 86400000)
  const q = SANTA_QUOTES[seed % SANTA_QUOTES.length]
  return (
    <section className="mx-auto max-w-[1200px] px-4 pt-10 md:px-10">
      <SectionHeader title="오늘의 관찰" desc="서비스를 가로지르는 오늘의 이야기" />
      <div className="grid gap-6 lg:grid-cols-[3fr_1fr]">
        <ObserveMain today={today} />
        <div className="flex flex-col gap-5">
          <SantaWidget quote={q.quote} sub={q.sub} />
          <NewsBox news={today.news} />
        </div>
      </div>
    </section>
  )
}

const SCORE_LABEL: Record<string, string> = { growth: '성장성', profitability: '수익성', valuation: '밸류에이션', financial_health: '재무건전성' }

export function LiiSection({ items }: { items: PortalItem[] }) {
  if (items.length === 0) return null // 분석을 못 가져오면 섹션 전체를 숨긴다(레이아웃 유지)
  return (
    <section className="mx-auto max-w-[1200px] px-4 pt-[72px] md:px-10">
      <SectionHeader title="오늘의 분석" desc="LII가 5년 치 재무 데이터로 정리한 오늘의 기업 분석 2건" href="https://msm.nemoneai.com" link="LII 더 보기" />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((it) => (
          <OutLink key={it.id} href={it.url} service={it.service} slot={it.slot} className="group block rounded-2xl border border-[#E3E8EE] bg-white p-5 no-underline shadow-[0_2px_12px_rgba(20,40,60,.06)] transition-shadow hover:shadow-[0_6px_20px_rgba(20,40,60,.12)]">
            <div className="flex items-center justify-between">
              <h3 className="not-italic text-[18px] font-bold text-[#1A2430]">{it.title}</h3>
              <span className="rounded-full bg-[#EEF2F6] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#35577A]">LII VIEW</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {Object.entries(SCORE_LABEL).map(([k, label]) => {
                const v = it.scores?.[k]
                return (
                  <div key={k}>
                    <div className="flex items-center justify-between text-[12px]"><span className="text-[#6B7785]">{label}</span><span className="font-semibold text-[#1A2430]">{v ?? '-'}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEF2F6]"><div className="h-full rounded-full bg-[#35577A]" style={{ width: `${Math.max(0, Math.min(100, Number(v) || 0))}%` }} /></div>
                  </div>
                )
              })}
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-[#4A5666] line-clamp-3">{it.summary}</p>
            <p className="mt-3 text-[12px] font-medium text-[#35577A]">분석 전체 보기 <span aria-hidden>→</span></p>
          </OutLink>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-[#8A95A3]">AI가 공개된 재무 데이터를 정리한 참고 정보이며 투자 권유나 종목 추천이 아닙니다.</p>
    </section>
  )
}

export function ServicesSection() {
  return (
    <section className="mx-auto max-w-[1200px] px-4 pt-[72px] md:px-10">
      <SectionHeader id="services" title="네모네의 5가지 서비스" desc="각기 다른 관점이 모여, 더 넓은 세상을 봅니다" href="https://home.nemoneai.com" link="회사 소개" />
      <div className="grid gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-5">
        {PORTAL_SERVICES.map((s) => (
          <OutLink key={s.key} href={s.url} service={s.key} slot="service_card" className="group flex overflow-hidden rounded-2xl border border-[#E3E8EE] bg-white no-underline shadow-[0_2px_12px_rgba(20,40,60,.06)] md:flex-col">
            {/* 썸네일은 각 서비스의 OG(대표) 이미지 — 모바일은 왼쪽 작은 이미지, 데스크톱은 위쪽 원본 비율 */}
            <div className="w-[124px] flex-shrink-0 overflow-hidden bg-[#F5F8FB] sm:w-[160px] md:aspect-[1024/500] md:w-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.image} alt={`${s.name} — ${s.title}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col p-3.5 md:p-4">
              <p className="text-[11px] font-semibold text-[#35577A]">{s.no} · {s.name}</p>
              <h3 className="not-italic mt-1 text-[14px] font-bold leading-snug text-[#1A2430] md:mt-1.5 md:text-[15px]">{s.title}</h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#6B7785] line-clamp-2 md:mt-2 md:line-clamp-3">{s.desc}</p>
              <div className="mt-auto hidden pt-3 md:block"><Arrow /></div>
            </div>
          </OutLink>
        ))}
      </div>
      {/* 와랑스튜디오 LAB — 서비스 5칸과 별개로 아래에 가로 띠 */}
      <OutLink href={PORTAL_LAB.url} service="lab" slot="service_lab" className="group relative mt-5 flex min-h-[132px] items-center overflow-hidden rounded-2xl no-underline">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={PORTAL_LAB.image} alt="제주 들판과 돌담 사이에 서 있는 흰색 단층 건물, 와랑스튜디오 일러스트" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[center_72%] transition-transform duration-500 group-hover:scale-[1.03]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#16212e]/90 via-[#16212e]/60 to-[#16212e]/10" />
        <div className="relative flex w-full flex-col gap-3 p-5 text-white md:flex-row md:items-center md:justify-between md:px-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">LAB</p>
            <h3 className="not-italic mt-1 text-[18px] font-bold leading-snug">{PORTAL_LAB.title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-white/90">{PORTAL_LAB.lines.join(' · ')}</p>
          </div>
          <span className="inline-block self-start whitespace-nowrap rounded-full bg-white px-4 py-2 text-[13px] font-medium text-[#1A2430] md:self-auto">{PORTAL_LAB.button} →</span>
        </div>
      </OutLink>
    </section>
  )
}

export function ObserveSection({ today }: { today: PortalToday }) {
  return (
    <section className="mx-auto max-w-[1200px] border-t border-[#E3E8EE] px-4 pt-14 md:px-10 mt-[72px]">
      <SectionHeader id="today" title="오늘의 발견" desc="지금 뜨는 곳, 이번 주 인기 글, 새로 올라온 플랜트 매거진" />
      <div className="grid gap-8 lg:grid-cols-[3fr_1fr]">
        <DiscoverMain today={today} />
        <aside className="space-y-8 lg:border-l lg:border-[#E3E8EE] lg:pl-6">
          {(today.store?.length ?? 0) > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between"><h3 className="not-italic text-[15px] font-bold text-[#1A2430]">네모네스토어</h3><a href="https://smartstore.naver.com/nemone24" target="_blank" rel="noopener noreferrer" className="text-[12px] text-[#6B7785] no-underline">스토어 →</a></div>
              {today.store!.map((it) => (
                <OutLink key={it.id} href={it.url} service="store" slot={it.slot} className="flex items-center gap-3 border-b border-[#E3E8EE] py-3 no-underline last:border-b-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {it.image && <img src={it.image} alt={it.title} width={72} height={72} loading="lazy" className="h-[72px] w-[72px] flex-none rounded-lg bg-[#F1F4F8] object-cover" />}
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium leading-snug text-[#1A2430] line-clamp-2">{it.title}</p>
                    <p className="mt-1 text-[13px] font-semibold text-[#1A2430]">
                      {(it.discount_pct ?? 0) > 0 && <span className="mr-1 text-[#D6453D]">{it.discount_pct}%</span>}
                      {(it.price ?? 0).toLocaleString('ko-KR')}원
                    </p>
                    {it.list_price ? <p className="text-[11px] text-[#8A95A3] line-through">{it.list_price.toLocaleString('ko-KR')}원</p> : null}
                  </div>
                </OutLink>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  )
}

// 오늘의 채널 — 유튜브·팟캐스트·네이버 블로그 최신 3단. 각 칸은 최신 1개(썸네일) + 이어지는 글 4개.
export function ChannelsSection({ panels }: { panels: DiscoverPanel[] }) {
  const list = (panels || []).filter((p) => Array.isArray(p?.items) && p.items.length > 0)
  if (list.length === 0) return null // 채널 피드를 못 가져오면 섹션 전체를 숨긴다
  return (
    <section className="mx-auto max-w-[1200px] px-4 pt-[72px] md:px-10">
      <SectionHeader title="오늘의 채널" desc="영상, 소리, 글로 만나는 네모네AIM의 최신 이야기" />
      <div className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-4">{list.map((p) => <DiscoverPanelCard key={p.key} panel={p} />)}</div>
    </section>
  )
}

export function StoryBand() {
  return (
    <section className="mx-auto mt-[72px] max-w-[1200px] px-4 md:px-10">
      <div className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#DCEBF7] via-[#EAF3FA] to-[#F4F9FD] p-6 md:flex-row md:items-center md:px-10 md:py-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#35577A]">Nemone · Our Story</p>
          <p className="mt-2 text-[20px] font-semibold leading-snug text-[#1A2430]">세상을 관찰하고,<br className="md:hidden" /> 변화를 당신의 것으로.</p>
        </div>
        <p className="max-w-[360px] text-[13px] leading-relaxed text-[#4A5666]">사람의 취향, 도시의 공간, 먹고 사는 일과 기술의 흐름. 네모네는 그 안에서 놓치기 쉬운 변화의 신호를 찾아 전합니다.</p>
        <a href="https://home.nemoneai.com" className="whitespace-nowrap rounded-full border border-[#35577A] px-5 py-2 text-[13px] font-medium text-[#35577A] no-underline hover:bg-[#35577A] hover:text-white">더 알아보기 →</a>
      </div>
    </section>
  )
}

export function PortalFooter() {
  const link = 'text-[#4A5666] no-underline hover:text-[#35577A]'
  return (
    <footer className="mx-auto mt-14 max-w-[1200px] px-4 md:px-10">
      <div className="flex flex-col items-center gap-4 border-t border-[#E3E8EE] py-9 text-center">
        <p className="not-italic text-[18px] font-medium tracking-[0.28em] text-[#35577A]">NEMONE</p>
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px]" aria-label="푸터 메뉴">
          <a href="https://home.nemoneai.com" className={link}>회사소개</a>
          <a href="https://auth.nemoneai.com/terms" className={link}>이용약관</a>
          <a href="/terms" className={link}>북스 이용약관</a>
          <a href="/refund" className={link}>환불·청약철회 안내</a>
          <a href="https://auth.nemoneai.com/privacy" className={link}>개인정보처리방침</a>
          <a href="mailto:contact@nemoneai.com" className={link}>고객센터</a>
        </nav>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {PORTAL_SNS.map((s) => <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="text-[12px] text-[#6B7785] no-underline hover:text-[#35577A]">{s.name}</a>)}
        </div>
        {/* 사업자 정보 — 전자상거래법상 표시 사항, 값은 lib/business.ts 한 곳에서 읽는다(2026-12-04) */}
        <address className="not-italic break-keep text-[11px] leading-[1.9] text-[#8A95A3]">
          상호 {BUSINESS.name} · 대표 {BUSINESS.ceo} · 사업자등록번호 {BUSINESS.regNo} · 통신판매업 신고번호 {BUSINESS.mailOrderNo}
          <br className="hidden md:block" />
          <span> 주소 {BUSINESS.address} · 고객센터 {BUSINESS.tel} ({BUSINESS.hours}) · {BUSINESS.email}</span>
        </address>
        <p className="text-[11px] text-[#8A95A3]">세상을 관찰하고, 변화를 당신의 것으로. © NEMONE INC.</p>
      </div>
    </footer>
  )
}
