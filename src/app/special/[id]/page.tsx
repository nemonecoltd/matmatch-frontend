import React from 'react';
import { Metadata } from "next";
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Mail } from 'lucide-react';
import BottomTabBar from '@/components/BottomTabBar';
import InFeedAd from '@/components/InFeedAd';
import Header from '@/components/Header';
import { getServicePostMap } from '@/lib/serviceHome';
import { plainClip, SITE } from '@/lib/specials';

// 2026-09-06 페이징 추가(6c17baa) 이후 이 페이지가 전부 500 에러였음(2026-09-21 발견,
// Search Console에서 5xx 보고로 확인 — 6개 스페셜 전체가 대상, 특정 id 문제가 아니었음).
// 원인: searchParams(페이지네이션, 요청마다 달라짐)를 읽는데 generateStaticParams가 있어
// Next.js가 이 라우트를 "정적으로 생성 가능한 경로"로 보고 빌드 시점/요청 시점에 정적
// 생성을 시도한다 — 그 시도 도중 searchParams(요청별 값, 빌드 시점엔 존재 자체가 불가능)를
// 읽는 순간 DYNAMIC_SERVER_USAGE로 크래시한다. revalidate=3600만 지우는 걸로는 안 고쳐졌음
// (2026-09-21 1차 시도 — 재배포 후에도 동일 에러로 실패 확인) — generateStaticParams가
// 있는 한 Next가 계속 정적 생성을 시도하기 때문. force-dynamic으로 이 라우트를 정적 생성
// 후보에서 아예 제외해야 한다(요청마다 서버에서 새로 렌더 — ISR 캐싱 이득은 포기).
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

const getThumbnail = (url: string) => {
  if (!url) return "";
  if (url.startsWith('/thumbnails')) {
    return `https://nemoneai.com${url}`;
  }
  return url;
};

export async function generateMetadata({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }): Promise<Metadata> {
  const { id } = await params;
  const page = Math.max(1, parseInt((await searchParams)?.page || '1', 10) || 1);
  const notFoundMeta: Metadata = { title: '찾을 수 없는 시리즈 | 네모네AIM', robots: { index: false, follow: false } };
  try {
    const res = await fetch(`http://127.0.0.1:8080/specials/${id}`);
    if (!res.ok) return notFoundMeta;
    const data = await res.json();
    if (!data?.id) return notFoundMeta;
    const n = Array.isArray(data.posts) ? data.posts.length : 0;
    if (page > Math.max(1, Math.ceil(n / PAGE_SIZE))) return notFoundMeta;   // 없는 쪽수는 색인하지 않는다
    // 검색에서 "○○ 시리즈"로 찾는 사람에게 시리즈임·편수를 제목에서 바로 보여 준다. 2페이지 이후는 제목이 겹치지 않게 쪽수를 붙인다.
    const title = `${data.title} 시리즈${n ? ` ${n}편 모아보기` : ''}${page > 1 ? ` (${page}페이지)` : ''} | 네모네AIM`;
    const lead = plainClip(data.description, 110);
    const description = plainClip(`${lead}${lead ? ' ' : ''}${n ? `총 ${n}편의 연재 글을 한곳에서 읽어 보세요.` : '네모네AIM의 연재 시리즈입니다.'}`, 160);
    const imageUrl = getThumbnail(data.bg_image_url) || 'https://nemoneai.com/banner_store.jpg';
    const url = `${SITE}/special/${id}${page > 1 ? `?page=${page}` : ''}`;
    return {
      title,
      description,
      keywords: data.tags,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: '네모네AIM',
        images: [{ url: imageUrl, width: 1200, height: 630, alt: data.title }],
        locale: 'ko_KR',
        type: 'website',
      },
      twitter: { card: 'summary_large_image', title, description, images: [imageUrl] },
    };
  } catch (e) {
    return notFoundMeta;
  }
}

export async function generateStaticParams() {
  try {
    const res = await fetch('http://127.0.0.1:8080/specials');
    const specials = await res.json();
    return specials.map((s: any) => ({ id: s.id.toString() }));
  } catch (e) { return []; }
}

export default async function SpecialDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10));
  let data: any = null;
  try {
    const res = await fetch(`http://127.0.0.1:8080/specials/${id}`);
    // 없는 번호(404)는 빈 화면을 200으로 내보내면 색인될 수 있어 진짜 404로 돌려 준다
    if (res.ok) data = await res.json();
  } catch (e) { console.error(e); }

  if (!data?.id) notFound();

  const allPosts = data.posts || [];
  const totalPages = Math.max(1, Math.ceil(allPosts.length / PAGE_SIZE));
  if (page > totalPages) notFound();   // 글이 없는 쪽수(?page=99)는 빈 화면을 200으로 내지 않고 404
  const pagedPosts = allPosts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const serviceMap = await getServicePostMap();   // 계열 서비스가 정본인 글은 그 주소를 목록에 싣는다
  const canonicalOf = (pid: number) => serviceMap.get(Number(pid))?.url ?? `${SITE}/posts/${pid}`;
  const pageUrl = `${SITE}/special/${id}`;
  const latest = allPosts.map((p: any) => String(p.created_at || '')).filter(Boolean).sort().pop();
  const keywords = String(data.tags || '').split(',').map((t: string) => t.trim()).filter(Boolean);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        name: data.title,
        description: plainClip(data.description, 300),
        url: pageUrl,
        inLanguage: 'ko',
        image: getThumbnail(data.bg_image_url) || 'https://nemoneai.com/banner_store.jpg',
        datePublished: data.created_at || undefined,
        dateModified: latest || data.created_at || undefined,
        keywords: keywords.length ? keywords.join(', ') : undefined,
        isPartOf: { '@type': 'WebSite', name: '네모네AIM', url: SITE },
        publisher: { '@type': 'Organization', name: '네모네 주식회사', url: SITE },
        mainEntity: { '@id': `${pageUrl}#list` },
      },
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#list`,
        name: `${data.title} 연재 목록`,
        numberOfItems: allPosts.length,
        itemListOrder: 'https://schema.org/ItemListOrderAscending',
        itemListElement: allPosts.map((p: any, i: number) => ({ '@type': 'ListItem', position: i + 1, url: canonicalOf(p.id), name: p.title })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: SITE },
          { '@type': 'ListItem', position: 2, name: '스페셜', item: `${SITE}/special` },
          { '@type': 'ListItem', position: 3, name: data.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#0c0c0c] text-white selection:bg-[#D4AF37] selection:text-black font-serif italic overflow-x-hidden min-h-screen flex flex-col pb-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* HEADER */}
      <Header />

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20">
        {data.bg_image_url && (
          <div className="absolute top-0 left-0 w-full h-[75vh] z-0 overflow-hidden pointer-events-none">
            <div className="absolute inset-0 bg-cover bg-center md:bg-fixed opacity-60" style={{ backgroundImage: `url(${getThumbnail(data.bg_image_url)})` }} />
            {/* 하단으로 갈수록 블랙과 섞이는 그라데이션 오버레이 */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-[#0c0c0c] backdrop-blur-[2px]" />
          </div>
        )}
        
        <div className="relative z-20 max-w-7xl w-full mx-auto px-6 mt-10">
          <nav aria-label="현재 위치" className="mb-8 text-[11px] font-bold tracking-widest not-italic text-white/40">
            <Link href="/" className="no-underline text-white/40 hover:text-[#D4AF37]">홈</Link>
            <span className="mx-2 text-white/20">›</span>
            <Link href="/special" className="no-underline text-white/40 hover:text-[#D4AF37]">스페셜</Link>
            <span className="mx-2 text-white/20">›</span>
            <span className="text-white/60">{data.title}</span>
          </nav>

          <header className="mb-12 text-left max-w-5xl">
            <div className="text-[#D4AF37] text-sm font-black tracking-[0.5em] uppercase mb-4 not-italic border-l-4 border-[#D4AF37] pl-6">
              Special Collection
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-[900] italic leading-[1.1] break-keep mb-8 tracking-tighter">
              {data.title}
            </h1>

            {/* 글쓴이 및 날짜 메타 정보 섹션 */}
            <div className="flex justify-between items-center py-8 border-y border-white/10 text-sm tracking-widest font-bold uppercase not-italic">
              <div className="flex items-center gap-4">
                <span className="text-white/40">Curated by</span>
                <span className="text-white uppercase">네모네AIM Team</span>
                <a href="mailto:nemonecoltd@gmail.com" className="text-[#D4AF37] hover:text-white transition-colors ml-2">
                  <Mail size={18} />
                </a>
              </div>
              <div className="text-white/30 font-light">
                {data.posts?.length || 0} Stories Included
              </div>
            </div>
            
            <p className="text-white/60 text-lg md:text-xl leading-relaxed font-light italic mt-8 max-w-4xl">
              {data.description}
            </p>

            {data.tags && (
              <div className="flex flex-wrap gap-3 mt-10">
                {data.tags.split(',').map((tag: string) => tag.trim() && (
                  <span key={tag} className="px-5 py-2 rounded-full border border-[#D4AF37]/20 bg-[#D4AF37]/5 text-[#D4AF37] text-[11px] font-black uppercase tracking-wider italic hover:bg-[#D4AF37]/20 transition-all cursor-pointer select-none">
                    # {tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* POSTS LIST */}
          <div className="mt-16 space-y-6">
            {pagedPosts.length > 0 ? pagedPosts.map((post: any, idx: number) => (
              <React.Fragment key={post.id}>
              <Link href={`/posts/${post.id}`} className="group flex flex-col md:flex-row gap-10 items-center no-underline border-b border-white/5 pb-6 last:border-0">
                <div className="relative w-full md:w-[400px] aspect-video rounded-[30px] overflow-hidden bg-[#111] border border-white/5 flex-shrink-0">
                  <img src={getThumbnail(post.image_url)} alt={post.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                  <div className="absolute top-6 left-6 w-10 h-10 bg-black/60 backdrop-blur-xl rounded-full border border-white/10 flex items-center justify-center text-[#D4AF37] font-black text-sm italic">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <span className="text-[#D4AF37] text-[10px] font-black tracking-widest uppercase not-italic mb-4 block px-2 py-1 border border-[#D4AF37]/30 rounded w-fit">
                    {post.category}
                  </span>
                  <h2 className="text-2xl md:text-4xl font-black italic text-white group-hover:text-[#D4AF37] transition-colors duration-500 leading-tight tracking-tight mb-4">
                    {post.title}
                  </h2>
                  <p className="text-white/40 text-sm md:text-base line-clamp-2 leading-relaxed font-light">
                    {(post.body_text || "").replace(/<[^>]*>?/gm, '')}
                  </p>
                  <div className="mt-8 flex items-center gap-2 text-white/20 group-hover:text-[#D4AF37] transition-colors text-[10px] font-black tracking-[0.2em] uppercase not-italic">
                    Read Full Story <ChevronRight size={14} />
                  </div>
                </div>
              </Link>
              {idx === 1 && <InFeedAd />}
              </React.Fragment>
            )) : (
              <div className="py-20 text-center text-white/20 italic">No stories linked to this series yet.</div>
            )}
          </div>

          {/* 페이징 */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-6 mt-12">
              {page > 1 ? (
                <Link
                  href={`/special/${id}?page=${page - 1}`}
                  className="px-6 py-2.5 border border-white/20 rounded-full text-sm font-black uppercase tracking-widest text-white/60 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-all not-italic"
                >
                  ← Prev
                </Link>
              ) : (
                <span className="px-6 py-2.5 w-24" />
              )}

              <span className="text-white/20 text-xs font-black uppercase tracking-widest not-italic">
                {page} / {totalPages}
              </span>

              {page < totalPages ? (
                <Link
                  href={`/special/${id}?page=${page + 1}`}
                  className="px-6 py-2.5 border border-white/20 rounded-full text-sm font-black uppercase tracking-widest text-white/60 hover:text-[#D4AF37] hover:border-[#D4AF37]/50 transition-all not-italic"
                >
                  Next →
                </Link>
              ) : (
                <span className="px-6 py-2.5 w-24" />
              )}
            </div>
          )}
        </div>
      </section>

      <BottomTabBar activeCategory="SPECIAL" />
    </div>
  );
}
