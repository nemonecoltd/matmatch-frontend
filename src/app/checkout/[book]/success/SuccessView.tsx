'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authHeaders } from '@/lib/booksCheckout';

type State = 'wait' | 'confirming' | 'paid' | 'retry' | 'failed' | 'login';

/**
 * 토스가 결제 인증 뒤 돌려보내는 주소 — paymentKey·orderId·amount를 서버(/orders/confirm)에 넘겨 승인을 받는다.
 * 쿼리 파라미터는 useSearchParams 대신 window.location에서 읽는다(Suspense 빈 화면 사고 방지).
 * 이 화면의 새로고침·중복 호출은 서버가 멱등으로 처리한다. 일시 오류·확인 중(409/503)이면 몇 번 자동 재시도하고,
 * 그래도 안 되면 서버 복구 작업이 마무리하므로 '잠시 뒤 내 서재에서 확인'으로 안내한다.
 */
export default function SuccessView() {
  const { session, isLoading, signInWithGoogle } = useAuth();
  const token = session?.access_token;
  const [state, setState] = useState<State>('wait');
  const [msg, setMsg] = useState('');
  const ran = useRef(false);

  useEffect(() => {
    if (isLoading) return;
    if (!token) { setState('login'); return; }
    if (ran.current) return;
    ran.current = true;
    const q = new URLSearchParams(window.location.search);
    const paymentKey = q.get('paymentKey') || '';
    const orderId = q.get('orderId') || '';
    const amount = Number(q.get('amount'));
    if (!paymentKey || !orderId || !Number.isFinite(amount)) { setMsg('결제 정보를 확인할 수 없습니다.'); setState('failed'); return; }
    setState('confirming');

    (async () => {
      for (let i = 0; i < 6; i++) {
        try {
          const res = await fetch('/api/orders/confirm', {
            method: 'POST', headers: authHeaders(token), body: JSON.stringify({ payment_key: paymentKey, order_id: orderId, amount }),
          });
          if (res.ok) { setState('paid'); return; }
          if (res.status === 409 || res.status === 503 || res.status === 502) { setState('retry'); await new Promise((r) => setTimeout(r, 2500)); continue; }
          const body = await res.json().catch(() => ({}));
          setMsg(typeof body?.detail === 'string' ? body.detail : '결제를 확인하지 못했습니다.');
          setState('failed');
          return;
        } catch {
          setState('retry');
          await new Promise((r) => setTimeout(r, 2500));
        }
      }
      setState('retry');
      setMsg('확인이 지연되고 있습니다. 결제가 완료되었다면 자동으로 반영됩니다. 잠시 뒤 내 서재에서 확인해 주세요.');
    })();
  }, [isLoading, token]);

  if (state === 'login') {
    return (
      <>
        <h1 className="mb-3 font-classic text-2xl italic text-white">로그인이 필요합니다</h1>
        <p className="mb-6 break-keep text-sm font-light text-white/50">결제를 확인하려면 결제하신 계정으로 로그인해 주세요. 결제는 로그인 후 자동으로 확인됩니다.</p>
        <button onClick={() => signInWithGoogle(window.location.href)} className="rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold text-[#0c0c0c]">로그인</button>
      </>
    );
  }
  if (state === 'paid') {
    return (
      <>
        <h1 className="mb-3 break-keep font-classic text-2xl italic text-white">구매가 완료되었습니다</h1>
        <p className="mb-8 break-keep text-sm font-light text-white/55">이제 전권을 읽으실 수 있습니다. 영수증과 주문 내역은 내 서재에서 확인하세요.</p>
        <Link href="/library" className="inline-block rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] no-underline">내 서재로 가기</Link>
      </>
    );
  }
  if (state === 'failed') {
    return (
      <>
        <h1 className="mb-3 font-classic text-2xl italic text-white">결제를 완료하지 못했습니다</h1>
        <p className="mb-8 break-keep text-sm font-light text-white/55">{msg} 금액이 청구되었다면 자동으로 취소되거나 문의해 주시면 확인해 드립니다.</p>
        <Link href="/books" className="text-[13px] font-light text-white/50 underline underline-offset-4">책 소개로 돌아가기</Link>
      </>
    );
  }
  return (
    <>
      <h1 className="mb-3 font-classic text-2xl italic text-white">결제를 확인하고 있습니다</h1>
      <p className="break-keep text-sm font-light text-white/50">{msg || '잠시만 기다려 주세요. 이 화면을 닫지 마세요.'}</p>
      {msg && <Link href="/library" className="mt-8 inline-block text-[13px] text-[#D4AF37] underline underline-offset-4">내 서재 열기</Link>}
    </>
  );
}
