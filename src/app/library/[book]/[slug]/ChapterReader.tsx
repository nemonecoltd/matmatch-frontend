'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authHeaders } from '@/lib/booksCheckout';

interface NavItem { slug: string; no: number | null; title: string; free: boolean }
interface Payload {
  chapter: { slug: string; no: number | null; title: string; subtitle: string; partKind: string; partNo: number | null; partTitle: string | null };
  html: string;
  prev: NavItem | null;
  next: NavItem | null;
  firstAccess: boolean;
}
type Phase = 'checking' | 'login' | 'confirm' | 'loading' | 'ok' | 'denied' | 'error';

const ackKey = (uid: string) => `books-refund-ack:${uid}`;

/** 유료 장 본문 — 로그인 → (처음이면 환불 제한 확인) → 서버가 권한을 확인한 뒤에만 본문을 받는다. */
export default function ChapterReader({ book, slug }: { book: string; slug: string }) {
  const { session, user, isLoading, signInWithGoogle } = useAuth();
  const token = session?.access_token;
  const [phase, setPhase] = useState<Phase>('checking');
  const [data, setData] = useState<Payload | null>(null);
  const [agree, setAgree] = useState(false);
  const lastSaved = useRef(-1);

  const load = useCallback(async () => {
    if (!token) return;
    setPhase('loading');
    try {
      const res = await fetch(`/reader-api/chapter?book=${encodeURIComponent(book)}&slug=${encodeURIComponent(slug)}`, {
        headers: authHeaders(token),
        cache: 'no-store',
      });
      if (res.status === 401) return setPhase('login');
      if (res.status === 403) return setPhase('denied');
      if (!res.ok) return setPhase('error');
      const body = await res.json();
      if (body?.error === 'free' && body.redirect) {
        window.location.replace(body.redirect);
        return;
      }
      setData(body as Payload);
      setPhase('ok');
    } catch {
      setPhase('error');
    }
  }, [book, slug, token]);

  useEffect(() => {
    if (isLoading) return;
    if (!token || !user) return setPhase('login');
    // 처음 유료 본문을 열기 전에 환불 제한을 한 번 알린다. 확인한 기기·계정에서는 다시 묻지 않는다(최종 동의는 결제 화면 체크박스).
    let acked = false;
    try { acked = localStorage.getItem(ackKey(user.id)) === '1'; } catch { /* 저장소 접근 불가면 매번 묻는다 */ }
    if (acked) load();
    else setPhase('confirm');
  }, [isLoading, token, user, load]);

  // 읽기 진행률 저장: 열었을 때 한 번 + 스크롤이 멈추면(디바운스) 퍼센트 갱신
  useEffect(() => {
    if (phase !== 'ok' || !token) return;
    const save = (percent: number) => {
      if (percent === lastSaved.current) return;
      lastSaved.current = percent;
      fetch(`/api/reading-progress/${encodeURIComponent(book)}`, {
        method: 'PUT', headers: authHeaders(token), body: JSON.stringify({ chapter: slug, percent }),
      }).catch(() => undefined);
    };
    save(0);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - window.innerHeight;
        save(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 100);
      }, 1500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); clearTimeout(timer); };
  }, [phase, token, book, slug]);

  const box = 'mx-auto max-w-[520px] rounded-sm border border-white/10 p-8 text-center';

  if (phase === 'checking' || phase === 'loading') {
    return <p className="py-24 text-center text-sm font-light text-white/40">불러오는 중…</p>;
  }
  if (phase === 'login') {
    return (
      <div className={box}>
        <h1 className="mb-3 break-keep font-classic text-xl italic text-white">로그인이 필요합니다</h1>
        <p className="mb-6 break-keep text-sm font-light leading-relaxed text-white/50">구매하신 계정으로 로그인하면 이어서 읽으실 수 있습니다.</p>
        <button onClick={() => signInWithGoogle(window.location.href)} className="rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c]">로그인</button>
      </div>
    );
  }
  if (phase === 'denied') {
    return (
      <div className={box}>
        <h1 className="mb-3 break-keep font-classic text-xl italic text-white">구매 후 열람할 수 있는 장입니다</h1>
        <p className="mb-6 break-keep text-sm font-light leading-relaxed text-white/50">프롤로그와 1부는 지금도 무료로 읽으실 수 있습니다.</p>
        <Link href="/books#pricing" className="inline-block rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] no-underline">전권 보기</Link>
      </div>
    );
  }
  if (phase === 'error') {
    return (
      <div className={box}>
        <p className="mb-6 break-keep text-sm font-light text-white/60">본문을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>
        <button onClick={load} className="rounded-sm border border-white/25 px-6 py-3 text-[13px] font-bold text-white">다시 시도</button>
      </div>
    );
  }
  if (phase === 'confirm') {
    return (
      <div className={box}>
        <h1 className="mb-3 break-keep font-classic text-xl italic text-white">유료 본문을 열기 전에 확인해 주세요</h1>
        <p className="mb-5 break-keep text-sm font-light leading-relaxed text-white/55">
          디지털 콘텐츠는 유료 본문을 열람하기 시작하면 「전자상거래법」에 따라 청약철회(환불)가 제한될 수 있습니다.
          결제일로부터 7일 이내라도 유료 본문을 열람하기 전에만 전액 환불됩니다.{' '}
          <Link href="/refund" target="_blank" className="text-[#D4AF37] underline underline-offset-4">환불 규정 보기</Link>
        </p>
        <label className="mb-6 flex cursor-pointer items-start justify-center gap-2 text-left text-[13px] font-light text-white/70">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-[#D4AF37]" />
          <span className="break-keep">유료 본문을 열람하면 청약철회가 제한될 수 있음을 확인했습니다.</span>
        </label>
        <div className="flex justify-center gap-3">
          <button
            disabled={!agree}
            onClick={() => { try { if (user) localStorage.setItem(ackKey(user.id), '1'); } catch { /* 무시 */ } load(); }}
            className="rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] disabled:opacity-40"
          >
            확인하고 읽기
          </button>
          <Link href="/library" className="rounded-sm border border-white/25 px-6 py-3.5 text-[13px] font-bold text-white no-underline">나중에</Link>
        </div>
      </div>
    );
  }

  const ch = data!.chapter;
  const label = ch.partKind === 'epilogue' ? '에필로그' : `${ch.partNo}부 ${ch.partTitle ?? ''}`;
  const href = (n: NavItem) => (n.free ? `/books/${book}/${n.slug}` : `/library/${book}/${n.slug}`);
  return (
    <>
      <nav className="mb-10">
        <Link href="/library" className="text-[11px] font-bold tracking-[0.15em] text-white/40 no-underline transition-colors hover:text-[#D4AF37]">← 내 서재</Link>
      </nav>
      <header className="mb-12 border-b border-white/10 pb-10">
        <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]">{label}</p>
        <div className="flex items-start gap-5">
          {ch.no !== null && (
            <span className="shrink-0 font-classic text-5xl italic leading-none text-[#D4AF37]/30 md:text-6xl">{String(ch.no).padStart(2, '0')}</span>
          )}
          <div className="min-w-0">
            <h1 className="break-keep font-classic text-3xl italic leading-[1.25] text-white md:text-[2.6rem]">{ch.title}</h1>
            {ch.subtitle && <p className="mt-3 break-keep text-[15px] font-light leading-relaxed text-white/50">{ch.subtitle}</p>}
          </div>
        </div>
      </header>
      <article
        className="prose-custom mx-auto mb-16 max-w-[720px] text-lg font-light not-italic leading-[2] tracking-[-0.01em] text-gray-200"
        dangerouslySetInnerHTML={{ __html: data!.html }}
      />
      <nav className="mx-auto flex max-w-[720px] justify-between gap-4 border-t border-white/10 pt-8 text-[12px] font-bold tracking-[0.1em]">
        {data!.prev ? (
          <Link href={href(data!.prev)} className="text-white/50 no-underline hover:text-[#D4AF37]">← {data!.prev.no !== null ? `${data!.prev.no}장` : '프롤로그'}</Link>
        ) : <span />}
        {data!.next ? (
          <Link href={href(data!.next)} className="text-white/50 no-underline hover:text-[#D4AF37]">{data!.next.no !== null ? `${data!.next.no}장` : '에필로그'} →</Link>
        ) : <span />}
      </nav>
    </>
  );
}
