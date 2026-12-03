import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomTabBar from '@/components/BottomTabBar';
import { getAllChapters, getBook } from '@/lib/books';
import LibraryView from './LibraryView';

export const dynamic = 'force-dynamic';

/** 내 서재 — 목차(공개 정보)는 서버가 넘기고, 보유 여부·이어읽기·주문 내역은 로그인 후 클라이언트가 채운다. */
export default function LibraryPage() {
  const book = getBook('civilization');
  const chapters = getAllChapters('civilization').map((c) => ({
    slug: c.slug, no: c.no, title: c.title, free: c.free,
    partKind: c.partKind, partNo: c.partNo ?? null, partTitle: c.partTitle ?? null,
  }));
  return (
    <div className="min-h-screen bg-[#0c0c0c]">
      <Header />
      <main className="mx-auto max-w-[900px] px-5 pb-28 pt-28 md:px-10 md:pt-36">
        <LibraryView bookSlug="civilization" bookTitle={book.title} chapters={chapters} />
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}
