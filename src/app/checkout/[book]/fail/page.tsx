import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata: Metadata = { title: '결제 실패 | 네모네AIM', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

/** 토스가 결제 실패·취소 때 돌려보내는 주소(?code=&message=). 메시지는 텍스트로만 표시한다. */
export default function FailPage({ params, searchParams }: { params: { book: string }; searchParams: { code?: string; message?: string } }) {
  const cancelled = searchParams.code === 'PAY_PROCESS_CANCELED' || searchParams.code === 'USER_CANCEL';
  return (
    <div className="min-h-screen bg-[#0c0c0c]">
      <Header />
      <main className="mx-auto max-w-[520px] px-5 pb-28 pt-32 text-center md:pt-40">
        <h1 className="mb-3 break-keep font-classic text-2xl italic text-white">{cancelled ? '결제를 취소하셨습니다' : '결제가 완료되지 않았습니다'}</h1>
        {!cancelled && searchParams.message && (
          <p className="mb-2 break-keep text-sm font-light text-white/55">{String(searchParams.message).slice(0, 200)}</p>
        )}
        <p className="mb-8 break-keep text-sm font-light text-white/40">결제는 진행되지 않았고 금액이 청구되지 않았습니다.</p>
        <Link href={`/checkout/${params.book}`} className="inline-block rounded-sm bg-[#D4AF37] px-7 py-3.5 text-[13px] font-bold tracking-[0.1em] text-[#0c0c0c] no-underline">다시 결제하기</Link>
        <div className="mt-5"><Link href="/books" className="text-[13px] font-light text-white/40 underline underline-offset-4">책 소개로 돌아가기</Link></div>
      </main>
      <Footer />
    </div>
  );
}
