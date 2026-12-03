import { notFound, redirect } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BottomTabBar from '@/components/BottomTabBar';
import { getChapter } from '@/lib/books';
import ChapterReader from './ChapterReader';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ book: string; slug: string }>;
}

/**
 * 유료 장 리더의 서버 껍데기 — 본문은 여기서 렌더하지 않는다.
 * 본문은 클라이언트가 /reader-api/chapter에서 권한 확인 뒤에 받아 온다(정적·번들에 유료 본문이 섞이지 않게).
 */
export default async function LibraryChapterPage({ params }: Props) {
  const { book, slug } = await params;
  let chapter;
  try {
    chapter = getChapter(book, slug);
  } catch {
    chapter = null;
  }
  if (!chapter) notFound();
  if (chapter.free) redirect(`/books/${book}/${slug}`);        // 무료 장은 공개 페이지에서 읽는다

  return (
    <div className="min-h-screen bg-[#0c0c0c]">
      <Header />
      <main className="mx-auto max-w-[900px] px-5 pb-28 pt-28 md:px-10 md:pt-36">
        <ChapterReader book={book} slug={slug} />
      </main>
      <Footer />
      <BottomTabBar />
    </div>
  );
}
