import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomTabBar from '@/components/BottomTabBar';

// 법적 안내 페이지 공통 틀(이용약관·환불 안내). 정적 렌더이고 검색 노출 대상이다.
export function LegalPage({ eyebrow, title, effective, children }: { eyebrow: string; title: string; effective?: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0c0c0c]">
      <Header />
      <main className="mx-auto max-w-[760px] px-5 pb-28 pt-28 md:pt-36">
        <p className="mb-5 text-[10px] font-black uppercase tracking-[0.35em] text-[#D4AF37]">{eyebrow}</p>
        <h1 className="mb-3 break-keep font-classic text-2xl italic leading-snug text-white md:text-3xl">{title}</h1>
        {effective && <p className="mb-12 text-[12px] font-light text-white/35">시행일 {effective}</p>}
        <div className="space-y-10 text-[14px] font-light leading-[1.95] text-white/70 [&_a]:text-[#D4AF37] [&_a]:underline [&_a]:underline-offset-4 [&_strong]:font-bold [&_strong]:text-white/90">
          {children}
        </div>
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 break-keep text-[15px] font-bold not-italic text-white">{heading}</h2>
      <div className="space-y-3 break-keep">{children}</div>
    </section>
  );
}
