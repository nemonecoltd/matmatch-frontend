import { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SuccessView from './SuccessView';

export const metadata: Metadata = { title: '결제 확인 | 네모네AIM', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#0c0c0c]">
      <Header />
      <main className="mx-auto max-w-[520px] px-5 pb-28 pt-32 text-center md:pt-40">
        <SuccessView />
      </main>
      <Footer />
    </div>
  );
}
