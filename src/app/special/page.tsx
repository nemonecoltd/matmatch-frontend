import React from 'react';
import { Metadata } from "next";
import Link from 'next/link';
import { Sparkles, ChevronRight } from 'lucide-react';
import BottomTabBar from '@/components/BottomTabBar';
import AdSlot from '@/components/AdSlot';
import Header from '@/components/Header';
import { plainClip, SITE } from '@/lib/specials';

export const revalidate = 3600;

const LIST_TITLE = "NEMONE ORIGINALS — 연재 시리즈 모아보기 | 네모네AIM";

// 시리즈 제목들을 설명에 넣어 "맛의 문명사", "전쟁의 식탁" 같은 시리즈 이름으로 검색한 사람이 이 목록에서도 바로 이어지게 한다.
export async function generateMetadata(): Promise<Metadata> {
  let titles: string[] = [];
  try {
    const res = await fetch('http://127.0.0.1:8080/specials', { next: { revalidate: 3600 } });
    if (res.ok) titles = ((await res.json()) as any[]).map((s) => s.title).filter(Boolean);
  } catch { /* 기본 문구로 */ }
  const base = "네모네AIM이 연재하는 시리즈 모음.";
  const description = plainClip(titles.length ? `${base} ${titles.slice(0, 8).join(', ')} 등 ${titles.length}개 시리즈를 한곳에서 읽어 보세요.` : `${base} 미식, 문명사, 여행, 식물, 제주 이야기까지.`, 160);
  return {
    title: LIST_TITLE,
    description,
    alternates: { canonical: 'https://nemoneai.com/special' },
    openGraph: {
      title: LIST_TITLE,
      description,
      url: 'https://nemoneai.com/special',
      siteName: '네모네AIM',
      images: [{ url: 'https://nemoneai.com/banner_store.jpg', width: 1024, height: 500, alt: 'NEMONE ORIGINALS' }],
      locale: 'ko_KR',
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: LIST_TITLE, description, images: ['https://nemoneai.com/banner_store.jpg'] },
  };
}

const getThumbnail = (url: string) => {
  if (!url) return "https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200";
  if (url.startsWith('/thumbnails')) {
    return `https://nemoneai.com${url}`;
  }
  return url;
};

export default async function SpecialListPage() {
  let specials: any[] = [];
  try {
    const res = await fetch('http://127.0.0.1:8080/specials');
    if (res.ok) {
      specials = await res.json();
    }
  } catch (error) {
    console.error("Fetch Specials Error:", error);
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE}/special#collection`,
        name: 'NEMONE ORIGINALS',
        description: '네모네AIM이 연재하는 시리즈 모음',
        url: `${SITE}/special`,
        inLanguage: 'ko',
        isPartOf: { '@type': 'WebSite', name: '네모네AIM', url: SITE },
        mainEntity: { '@id': `${SITE}/special#list` },
      },
      {
        '@type': 'ItemList',
        '@id': `${SITE}/special#list`,
        name: '연재 시리즈',
        numberOfItems: specials.length,
        itemListElement: specials.map((sp: any, i: number) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/special/${sp.id}`, name: sp.title })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: SITE },
          { '@type': 'ListItem', position: 2, name: '스페셜', item: `${SITE}/special` },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-white selection:bg-[#D4AF37] selection:text-black font-serif italic pb-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />

      <main className="max-w-7xl mx-auto px-6 md:px-8 pt-32 pb-20">
        <div className="mb-10 text-left">
          <div className="text-[#D4AF37] text-sm font-black tracking-[0.5em] uppercase mb-4 not-italic border-l-4 border-[#D4AF37] pl-6">
            ARCHIVE
          </div>
          <h1 className="text-3xl md:text-4xl font-[900] italic leading-[1.15] tracking-tight">
            Nemone Originals
          </h1>
          {specials.length > 0 && (
            <p className="mt-4 max-w-3xl break-keep text-sm md:text-base font-light leading-relaxed text-white/50 not-italic">
              네모네AIM이 연재하는 시리즈 {specials.length}편 — {specials.map((sp: any) => sp.title).join(', ')}. 시리즈를 열면 연재 글을 순서대로 읽을 수 있습니다.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {specials.length > 0 ? specials.map((special, idx) => (
            <React.Fragment key={special.id}>
            <Link href={`/special/${special.id}`} className="group block no-underline">
              <div className="relative aspect-[16/9] rounded-[40px] overflow-hidden bg-[#111] border border-white/5 mb-8">
                <img src={getThumbnail(special.bg_image_url)} alt={special.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-105 transition-all duration-[1500ms]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-transparent to-transparent opacity-80" />
                <div className="absolute bottom-10 left-10 right-10">
                   <div className="flex items-center gap-3 mb-4">
                      <Sparkles size={16} className="text-[#D4AF37]" />
                      <span className="text-[#D4AF37] text-[10px] font-black tracking-widest uppercase not-italic">Featured Series</span>
                   </div>
                   <h2 className="text-3xl md:text-4xl font-black italic text-white leading-tight tracking-tight group-hover:text-[#D4AF37] transition-colors duration-500">
                     {special.title}
                   </h2>
                </div>
              </div>
              <div className="px-4">
                <p className="text-white/40 text-sm md:text-base line-clamp-2 leading-relaxed font-light italic">
                  {special.description}
                </p>
                <div className="mt-6 flex items-center gap-2 text-[#D4AF37] text-[10px] font-black tracking-[0.2em] uppercase not-italic">
                  View Collection <ChevronRight size={14} />
                </div>
              </div>
            </Link>
            {idx === 3 && <AdSlot adSlot="7051929128" className="md:col-span-2" />}
            </React.Fragment>
          )) : (
            <div className="col-span-full py-40 border border-white/5 rounded-[60px] bg-white/5 text-center">
              <p className="text-[#D4AF37] text-xl font-black italic tracking-widest uppercase opacity-30">No series found.</p>
            </div>
          )}
        </div>
      </main>

      <BottomTabBar activeCategory="SPECIAL" />
    </div>
  );
}
