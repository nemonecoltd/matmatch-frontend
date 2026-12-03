"use client";

import Link from 'next/link';
import { BUSINESS } from '@/lib/business';

const footerLinks = [
  { name: 'ABOUT', href: 'https://home.nemoneai.com' },
  { name: 'YOUTUBE', href: 'https://www.youtube.com/@nemoneaim' },
  { name: 'PODCAST', href: 'https://podcasts.apple.com/kr/channel/%EB%84%A4%EB%AA%A8%EB%84%A4aim/id6753140870' },
  { name: 'BLOG', href: 'https://brunch.co.kr/@you1' },
  { name: 'FACEBOOK', href: 'https://www.facebook.com/profile.php?id=61572151718459' },
];

const Footer = () => {
  return (
    <footer className="w-full border-t border-white/5 bg-[#0c0c0c]
      pb-[80px] md:pb-0">
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-10
        flex flex-col md:flex-row items-center justify-between gap-6">

        {/* 브랜드 + 카피라잇 */}
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="text-[#D4AF37] text-xs font-black tracking-[0.35em] uppercase not-italic">
            네모네AIM
          </span>
          <span className="text-white/20 text-[10px] tracking-[0.2em] uppercase not-italic">
            © NEMONE INC. ALL RIGHTS RESERVED.
          </span>
        </div>

        {/* 링크 */}
        <nav className="flex flex-wrap justify-center md:justify-end items-center gap-x-6 gap-y-3 md:gap-8">
          {footerLinks.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              target={item.href.startsWith('http') ? '_blank' : undefined}
              rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="text-[#D4AF37]/70 hover:text-[#D4AF37] transition-colors duration-200
                text-[10px] font-black tracking-[0.3em] uppercase no-underline not-italic"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* 사업자 정보·약관 링크 — 전자상거래법상 표시 사항(2026-12-03) */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-3 text-center md:text-left">
          <nav aria-label="약관 및 정책" className="flex flex-wrap justify-center md:justify-start gap-x-5 gap-y-2 text-[11px] not-italic">
            <Link href="/terms" className="text-white/50 hover:text-white/80 no-underline">북스 이용약관</Link>
            <Link href="/refund" className="text-white/50 hover:text-white/80 no-underline">환불·청약철회 안내</Link>
            <Link href={BUSINESS.privacyUrl} target="_blank" rel="noopener noreferrer" className="text-white/50 hover:text-white/80 no-underline">개인정보처리방침</Link>
            <Link href={BUSINESS.unifiedTermsUrl} target="_blank" rel="noopener noreferrer" className="text-white/50 hover:text-white/80 no-underline">통합 이용약관</Link>
          </nav>
          <address className="not-italic text-[10px] leading-[1.9] text-white/30 break-keep">
            상호 {BUSINESS.name} · 대표 {BUSINESS.ceo} · 사업자등록번호 {BUSINESS.regNo} · 통신판매업 신고번호 {BUSINESS.mailOrderNo}
            <br className="hidden md:block" />
            <span className="md:ml-0"> 주소 {BUSINESS.address} · 고객센터 {BUSINESS.tel} ({BUSINESS.hours}) · {BUSINESS.email}</span>
          </address>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
