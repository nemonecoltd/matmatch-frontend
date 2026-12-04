'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { authHeaders, FULL_PRODUCT_ID, isAppShell, loadTossSdk, TOSS_CLIENT_KEY, type TossWidgets } from '@/lib/booksCheckout';
import { FULL_BOOK_PRICE_KRW } from '@/lib/bookPrice';

type Phase = 'init' | 'login' | 'owned' | 'ready' | 'error';

/**
 * 결제 화면 — 가격·주문은 서버가 정한다. 여기서 금액을 정하지 않고, 서버가 내려준 주문(order_id·amount)으로만 결제창을 연다.
 * 승인은 결제 후 /checkout/[book]/success가 서버(/orders/confirm)에 요청한다.
 */
export default function CheckoutView({ bookSlug, bookTitle }: { bookSlug: string; bookTitle: string }) {
  const { session, user, isLoading, signInWithGoogle } = useAuth();
  const token = session?.access_token;
  const [phase, setPhase] = useState<Phase>('init');
  const [order, setOrder] = useState<{ order_id: string; amount: number; order_name: string; customer_key: string } | null>(null);
  const [agreeWithdrawal, setAgreeWithdrawal] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [note, setNote] = useState('');
  const [paying, setPaying] = useState(false);
  const [widgetReady, setWidgetReady] = useState(false);
  const widgetsRef = useRef<TossWidgets | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (isAppShell()) { window.location.replace('/books'); return; }   // 앱에서는 구매 동선을 열지 않는다(지시서 7장)
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!token) { setPhase('login'); return; }
    if (started.current) return;
    started.current = true;
    (async () => {
      try {
        const res = await fetch('/api/orders', { method: 'POST', headers: authHeaders(token), body: JSON.stringify({ product_id: FULL_PRODUCT_ID }) });
        if (res.status === 409) { setPhase('owned'); return; }
        if (res.status === 403) { setNote('결제 준비 중입니다. 곧 오픈합니다.'); setPhase('error'); return; }   // 서버 허용 계정 제한(테스트 기간)
        if (res.status === 429) { setNote('요청이 많습니다. 잠시 뒤 다시 시도해 주세요.'); setPhase('error'); return; }
        if (!res.ok) { setNote('주문을 만들지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); setPhase('error'); return; }
        const o = await res.json();
        setOrder(o);
        if (!TOSS_CLIENT_KEY) { setNote('결제 설정이 아직 완료되지 않았습니다.'); setPhase('error'); return; }
        setPhase('ready');      // 결제수단을 그릴 자리(#payment-method)를 먼저 화면에 만든다 — 위젯은 아래 effect가 그 다음에 불러온다
      } catch {
        setNote('결제창을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.');
        setPhase('error');
      }
    })();
  }, [isLoading, token]);

  // 화면에 자리가 생긴 뒤(phase=ready)에 토스 위젯을 불러온다. 자리가 없을 때 호출하면 위젯이 렌더 대상을 못 찾는다.
  useEffect(() => {
    if (phase !== 'ready' || !order || widgetsRef.current) return;
    let alive = true;
    (async () => {
      try {
        await loadTossSdk();
        const widgets = window.TossPayments!(TOSS_CLIENT_KEY).widgets({ customerKey: order.customer_key });
        await widgets.setAmount({ currency: 'KRW', value: order.amount });
        await widgets.renderPaymentMethods({ selector: '#payment-method' });
        if (!alive) return;
        widgetsRef.current = widgets;
        setWidgetReady(true);
      } catch {
        if (alive) { setNote('결제창을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.'); setPhase('error'); }
      }
    })();
    return () => { alive = false; };
  }, [phase, order]);

  async function pay() {
    if (!order || !widgetsRef.current || paying) return;
    setPaying(true); setNote('');
    try {
      await widgetsRef.current.requestPayment({
        orderId: order.order_id,
        orderName: order.order_name,
        ...(user?.email ? { customerEmail: user.email } : {}),
        successUrl: `${window.location.origin}/checkout/${bookSlug}/success`,
        failUrl: `${window.location.origin}/checkout/${bookSlug}/fail`,
      });
    } catch (e) {
      const code = (e as { code?: string } | null)?.code;
      setNote(code === 'USER_CANCEL' || code === 'PAY_PROCESS_CANCELED' ? '결제를 취소했어요. 준비되면 다시 눌러 주세요.' : '결제창을 열지 못했습니다. 잠시 뒤 다시 눌러 주세요.');
      setPaying(false);
    }
  }

  const center = 'mx-auto max-w-[480px] text-center';
  if (phase === 'init') return <p className="py-24 text-center text-sm font-light text-white/40">결제를 준비하고 있습니다…</p>;
  if (phase === 'login') {
    return (
      <div className={center}>
        <h1 className="mb-3 font-classic text-2xl italic text-white">로그인 후 구매할 수 있습니다</h1>
        <p className="mb-6 break-keep text-sm font-light text-white/50">구매 내역은 계정에 저장되어 어느 기기에서든 이어서 읽을 수 있습니다.</p>
        <button onClick={() => signInWithGoogle(window.location.href)} className="rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c]">로그인</button>
      </div>
    );
  }
  if (phase === 'owned') {
    return (
      <div className={center}>
        <h1 className="mb-3 font-classic text-2xl italic text-white">이미 보유하고 있습니다</h1>
        <Link href="/library" className="mt-4 inline-block rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] no-underline">내 서재로 가기</Link>
      </div>
    );
  }
  if (phase === 'error') {
    return (
      <div className={center}>
        <p className="mb-6 break-keep text-sm font-light text-white/60">{note}</p>
        <Link href="/books" className="text-[13px] font-light text-white/40 underline underline-offset-4">책 소개로 돌아가기</Link>
      </div>
    );
  }

  const canPay = agreeWithdrawal && agreeTerms && widgetReady && !paying;
  return (
    <>
      <p className="mb-4 text-[10px] font-black uppercase tracking-[0.35em] text-[#D4AF37]">NEMONE BOOKS</p>
      <h1 className="mb-8 break-keep font-classic text-2xl italic text-white md:text-3xl">결제</h1>
      <div className="mb-8 flex items-center justify-between gap-4 rounded-sm border border-white/10 p-5">
        <div className="min-w-0">
          <p className="break-keep text-[15px] text-white">{bookTitle} · 전권</p>
          <p className="mt-1 text-[12px] font-light text-white/40">전자책 · 구매 후 영구 열람</p>
        </div>
        <p className="shrink-0 text-lg font-bold text-[#D4AF37]">{(order?.amount ?? FULL_BOOK_PRICE_KRW).toLocaleString()}원</p>
      </div>

      <div id="payment-method" className="mb-6 min-h-[120px]" />
      {!widgetReady && <p className="mb-6 -mt-4 text-center text-[12px] font-light text-white/40">결제수단을 불러오는 중…</p>}

      <div className="mb-6 space-y-3 text-[13px] font-light leading-relaxed text-white/70">
        <label className="flex cursor-pointer items-start gap-2">
          <input type="checkbox" checked={agreeWithdrawal} onChange={(e) => setAgreeWithdrawal(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#D4AF37]" />
          <span className="break-keep">디지털 콘텐츠는 유료 본문을 열람하기 시작하면 청약철회가 제한될 수 있으며, 결제일로부터 7일 이내라도 <b className="font-medium text-white">유료 본문을 열람하기 전에만</b> 전액 환불됨을 확인했습니다. <Link href="/refund" target="_blank" className="text-[#D4AF37] underline underline-offset-4">환불 규정</Link> (필수)</span>
        </label>
        <label className="flex cursor-pointer items-start gap-2">
          <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#D4AF37]" />
          <span className="break-keep">주문 내용을 확인했으며 <Link href="/terms" target="_blank" className="text-[#D4AF37] underline underline-offset-4">이용약관</Link>과 <Link href="/privacy" target="_blank" className="text-[#D4AF37] underline underline-offset-4">개인정보 처리방침</Link>에 동의합니다. (필수)</span>
        </label>
      </div>

      <button
        onClick={pay}
        disabled={!canPay}
        className="w-full rounded-sm bg-[#D4AF37] px-7 py-4 text-[14px] font-bold tracking-[0.1em] text-[#0c0c0c] transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
      >
        {paying ? '결제창을 여는 중…' : `${(order?.amount ?? FULL_BOOK_PRICE_KRW).toLocaleString()}원 결제하기`}
      </button>
      {note && <p className="mt-4 text-center text-[13px] font-light text-white/60">{note}</p>}
    </>
  );
}
