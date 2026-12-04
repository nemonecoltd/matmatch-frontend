'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import BookOrdersPanel from '@/components/books/BookOrdersPanel';
import { authHeaders, CHECKOUT_ENABLED, FULL_PRODUCT_ID, isAppShell } from '@/lib/booksCheckout';

interface Ch { slug: string; no: number | null; title: string; free: boolean; partKind: string; partNo: number | null; partTitle: string | null }

export default function LibraryView({ bookSlug, bookTitle, chapters }: { bookSlug: string; bookTitle: string; chapters: Ch[] }) {
  const { session, isLoading, signInWithGoogle } = useAuth();
  const token = session?.access_token;
  const [owned, setOwned] = useState<Set<string> | null>(null);
  const [resume, setResume] = useState<{ chapter: string | null; percent: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!token) return;
    const h = authHeaders(token);
    Promise.all([
      fetch(`/api/entitlements/chapters?book=${bookSlug}`, { headers: h, cache: 'no-store' }).then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch(`/api/reading-progress/${bookSlug}`, { headers: h, cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ])
      .then(([ent, prog]) => {
        setOwned(new Set<string>(ent.products || []));
        setResume(prog);
      })
      .catch(() => setFailed(true));
  }, [token, bookSlug]);

  if (isLoading || (token && owned === null && !failed)) {
    return <p className="py-24 text-center text-sm font-light text-white/40">불러오는 중…</p>;
  }
  if (!token) {
    return (
      <div className="mx-auto max-w-[520px] rounded-sm border border-white/10 p-8 text-center">
        <h1 className="mb-3 font-classic text-2xl italic text-white">내 서재</h1>
        <p className="mb-6 break-keep text-sm font-light text-white/50">로그인하면 구매한 책과 읽던 곳을 볼 수 있습니다.</p>
        <button onClick={() => signInWithGoogle(window.location.href)} className="rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c]">로그인</button>
      </div>
    );
  }
  if (failed) return <p className="py-24 text-center text-sm font-light text-white/50">서재를 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.</p>;

  const hasFull = owned!.has(FULL_PRODUCT_ID);
  const resumeCh = chapters.find((c) => c.slug === resume?.chapter);
  const href = (c: Ch) => (c.free ? `/books/${bookSlug}/${c.slug}` : `/library/${bookSlug}/${c.slug}`);
  const canOpen = (c: Ch) => c.free || hasFull || (c.partNo !== null && owned!.has(`${bookSlug}:p${c.partNo}`));
  const showBuy = CHECKOUT_ENABLED && !isAppShell() && !hasFull;

  return (
    <>
      <header className="mb-10 border-b border-white/10 pb-8">
        <p className="mb-3 text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]">내 서재</p>
        <h1 className="break-keep font-classic text-3xl italic text-white md:text-4xl">{bookTitle}</h1>
        <p className="mt-3 text-sm font-light text-white/50">{hasFull ? '전권을 보유하고 있습니다. 영구 열람할 수 있습니다.' : '프롤로그와 1부는 무료로 읽을 수 있습니다.'}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          {resumeCh && (
            <Link href={href(resumeCh)} className="rounded-sm bg-[#D4AF37] px-6 py-3 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] no-underline">
              이어읽기 · {resumeCh.no !== null ? `${resumeCh.no}장 ` : ''}{resumeCh.title}
            </Link>
          )}
          {showBuy && (
            <Link href={`/checkout/${bookSlug}`} className="rounded-sm border border-[#D4AF37]/60 px-6 py-3 text-[13px] font-bold tracking-[0.1em] text-[#D4AF37] no-underline">전권 구매</Link>
          )}
        </div>
      </header>

      <ol className="mb-16 divide-y divide-white/5">
        {chapters.map((c) => (
          <li key={c.slug} className="flex items-center justify-between gap-4 py-3.5">
            <span className="min-w-0 break-keep text-[15px] font-light text-white/80">
              <span className="mr-3 text-[11px] font-bold tracking-widest text-white/30">
                {c.partKind === 'prologue' ? 'PRO' : c.partKind === 'epilogue' ? 'EPI' : `${c.partNo}-${String(c.no).padStart(2, '0')}`}
              </span>
              {c.title}
            </span>
            {canOpen(c) ? (
              <Link href={href(c)} className="shrink-0 text-[11px] font-bold tracking-[0.12em] text-[#D4AF37] no-underline">{c.free ? '무료 · 읽기 →' : '읽기 →'}</Link>
            ) : (
              <span className="shrink-0 text-[11px] text-white/30">구매 후 열람</span>
            )}
          </li>
        ))}
      </ol>

      <BookOrdersPanel onRefunded={() => window.location.reload()} />
    </>
  );
}
