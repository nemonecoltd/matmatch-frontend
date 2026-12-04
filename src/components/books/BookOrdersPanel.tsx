'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { BUSINESS } from '@/lib/business';
import { authHeaders } from '@/lib/booksCheckout';

interface Order {
  id: string; product_id: string; amount: number; status: string;
  approved_at: string | null; refunded_at: string | null; receipt_url: string | null; created_at: string;
  refundable: boolean; accessed: boolean;
}

const STATUS: Record<string, string> = { paid: '결제 완료', refunded: '환불 완료', pending: '결제 대기', confirming: '확인 중', failed: '결제 실패', expired: '만료' };
const fmt = (s: string | null) => (s ? new Date(s).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }) : '');

/**
 * 구매 내역 + 환불 신청 — 내 서재(/library)와 마이페이지(/my)가 같이 쓴다.
 * 환불 버튼은 서버가 '지금 환불 가능'(결제 7일 이내 + 유료 본문 열람 전)이라고 알려 준 주문에만 보인다. 실제 판단은 눌렀을 때 서버가 다시 한다.
 * 브라우저 confirm()은 쓰지 않고 화면 안에서 한 번 더 확인받는다.
 */
export default function BookOrdersPanel({ onRefunded }: { onRefunded?: () => void }) {
  const { session } = useAuth();
  const token = session?.access_token;
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(() => {
    if (!token) return;
    fetch('/api/orders/me', { headers: authHeaders(token), cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setOrders(Array.isArray(d) ? d : []))
      .catch(() => setOrders([]));
  }, [token]);

  useEffect(() => { load(); }, [load]);

  async function refund(id: string) {
    if (!token) return;
    setBusy(id); setMsg(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}/refund`, { method: 'POST', headers: authHeaders(token) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setMsg({ ok: true, text: '환불이 완료되었습니다. 카드 결제는 카드사에 따라 취소 반영까지 영업일 기준 수일이 걸릴 수 있어요.' });
        setAsking(null);
        load();
        onRefunded?.();
      } else {
        setMsg({ ok: false, text: typeof body?.detail === 'string' ? body.detail : '환불을 처리하지 못했어요. 잠시 뒤 다시 시도하거나 문의해 주세요.' });
        setAsking(null);
        load();
      }
    } catch {
      setMsg({ ok: false, text: '환불을 처리하지 못했어요. 잠시 뒤 다시 시도하거나 문의해 주세요.' });
    } finally {
      setBusy(null);
    }
  }

  const shown = (orders ?? []).filter((o) => o.status !== 'expired' && o.status !== 'pending' && o.status !== 'confirming' && o.status !== 'failed');
  if (!orders || shown.length === 0) return null;

  return (
    <section>
      <h2 className="mb-4 text-[11px] font-black uppercase tracking-[0.25em] text-white/40">구매 내역</h2>
      <ul className="divide-y divide-white/5 border-y border-white/10">
        {shown.map((o) => (
          <li key={o.id} className="py-3.5 text-[13px] font-light text-white/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>맛의 문명사 전권 · {fmt(o.approved_at || o.created_at)} · {o.amount.toLocaleString()}원 · {STATUS[o.status] || o.status}</span>
              <span className="flex items-center gap-4 text-[12px]">
                {o.receipt_url && <a href={o.receipt_url} target="_blank" rel="noopener noreferrer" className="text-[#D4AF37] underline underline-offset-4">영수증</a>}
                {o.refundable && asking !== o.id && (
                  <button onClick={() => { setAsking(o.id); setMsg(null); }} className="text-white/50 underline underline-offset-4 hover:text-white">환불 신청</button>
                )}
              </span>
            </div>
            {o.refundable && asking === o.id && (
              <div className="mt-3 rounded-sm border border-white/15 p-4">
                <p className="mb-3 break-keep text-[13px] leading-relaxed text-white/70">
                  환불하면 결제가 취소되고 전권을 더 이상 읽을 수 없습니다. 환불하시겠어요?
                </p>
                <div className="flex gap-3">
                  <button disabled={busy === o.id} onClick={() => refund(o.id)} className="rounded-sm bg-[#D4AF37] px-5 py-2.5 text-[12px] font-bold text-[#0c0c0c] disabled:opacity-50">
                    {busy === o.id ? '처리 중…' : '환불하기'}
                  </button>
                  <button disabled={busy === o.id} onClick={() => setAsking(null)} className="rounded-sm border border-white/25 px-5 py-2.5 text-[12px] font-bold text-white">취소</button>
                </div>
              </div>
            )}
            {o.status === 'paid' && !o.refundable && (
              <p className="mt-1.5 break-keep text-[12px] text-white/35">
                {o.accessed ? '유료 본문을 열람하여 직접 환불은 어려워요.' : '결제일로부터 7일이 지나 직접 환불은 어려워요.'} 문의가 필요하면 <Link href="/refund" className="underline underline-offset-4">환불 안내</Link> 또는 {BUSINESS.email}로 연락해 주세요.
              </p>
            )}
          </li>
        ))}
      </ul>
      {msg && <p className={`mt-4 break-keep text-[13px] ${msg.ok ? 'text-[#D4AF37]' : 'text-white/60'}`}>{msg.text}</p>}
      <p className="mt-4 break-keep text-[12px] font-light leading-relaxed text-white/40">
        환불은 결제일로부터 7일 이내, 유료 본문을 열람하기 전에 가능합니다. <Link href="/refund" className="underline underline-offset-4">환불 규정</Link>
      </p>
    </section>
  );
}
