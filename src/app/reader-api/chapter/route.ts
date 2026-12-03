import { NextRequest, NextResponse } from 'next/server';
import { getAllChapters, getChapter, getChapterMarkdown, markdownToHtml } from '@/lib/books';

/**
 * 유료 장 본문 API — 이 경로만이 유료 본문을 내려준다(정적 페이지·클라이언트 번들에는 유료 본문이 없다, 지시서 4장·10장).
 *
 * 순서: ① 로그인 토큰 확인 ② 백엔드 POST /library/access가 권한을 판정하고, 유료 장을 처음 열면 열람 개시 시각을 기록한다
 * ③ 허가가 났을 때만 본문(HTML)을 돌려준다. 권한이 없으면 본문 없이 403.
 * `/api/*`는 백엔드로 넘어가는 rewrite 대상이라 이 경로는 /reader-api 아래에 둔다.
 */
export const dynamic = 'force-dynamic';

const BACKEND = process.env.BACKEND_INTERNAL_URL || 'http://127.0.0.1:8080';
const SLUG_RE = /^[a-z0-9-]{1,60}$/;

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function GET(req: NextRequest) {
  const book = req.nextUrl.searchParams.get('book') || '';
  const slug = req.nextUrl.searchParams.get('slug') || '';
  if (!SLUG_RE.test(book) || !SLUG_RE.test(slug)) return json({ error: 'bad request' }, 400);

  const auth = req.headers.get('authorization') || '';
  if (!auth.startsWith('Bearer ')) return json({ error: 'login required' }, 401);

  let chapter;
  try {
    chapter = getChapter(book, slug);
  } catch {
    chapter = null;
  }
  if (!chapter) return json({ error: 'not found' }, 404);
  if (chapter.free) return json({ error: 'free', redirect: `/books/${book}/${slug}` }, 200);   // 무료 장은 공개 페이지가 맡는다

  let access: Response;
  try {
    access = await fetch(`${BACKEND}/library/access`, {
      method: 'POST',
      headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ book, chapter: slug }),
      cache: 'no-store',
    });
  } catch {
    return json({ error: 'upstream' }, 502);
  }
  if (access.status === 401) return json({ error: 'login required' }, 401);
  if (access.status === 403) return json({ error: 'no entitlement' }, 403);
  if (!access.ok) return json({ error: 'upstream' }, 502);
  const { first_access: firstAccess } = (await access.json()) as { first_access?: boolean };

  const all = getAllChapters(book);
  const idx = all.findIndex((c) => c.slug === slug);
  const pick = (c: (typeof all)[number] | null) => (c ? { slug: c.slug, no: c.no, title: c.title, free: c.free } : null);
  return json({
    chapter: {
      slug: chapter.slug,
      no: chapter.no,
      title: chapter.title,
      subtitle: chapter.subtitle,
      partKind: chapter.partKind,
      partNo: chapter.partNo ?? null,
      partTitle: chapter.partTitle ?? null,
    },
    html: markdownToHtml(getChapterMarkdown(book, slug)),
    prev: pick(idx > 0 ? all[idx - 1] : null),
    next: pick(idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null),
    firstAccess: Boolean(firstAccess),
  });
}
