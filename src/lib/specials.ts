// 스페셜(시리즈) SEO 공용 도우미 — 목록·상세·글 페이지·사이트맵이 같이 쓴다.
const BACKEND = process.env.BACKEND_URL || 'http://127.0.0.1:8080'
export const SITE = 'https://nemoneai.com'

/** HTML 태그·공백을 걷어 내고 길이를 자른다(메타 설명·구조화 데이터용). */
export function plainClip(text: string | null | undefined, max: number): string {
  const t = String(text ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

export type SpecialBrief = { id: number; title: string }

/**
 * 글 번호 → 그 글이 속한 스페셜 목록. 목록 API의 post_ids(JSON 문자열)로 한 번에 만든다(글 페이지마다 호출하지 않도록 1시간 캐시).
 * 조회가 실패하면 빈 맵 — 시리즈 링크가 안 보일 뿐 글 렌더링에는 영향이 없다.
 */
export async function getSpecialsByPost(): Promise<Map<number, SpecialBrief[]>> {
  const map = new Map<number, SpecialBrief[]>()
  try {
    const res = await fetch(`${BACKEND}/specials`, { next: { revalidate: 3600 } })
    if (!res.ok) return map
    const list = (await res.json()) as Array<{ id: number; title?: string; post_ids?: string | number[] }>
    for (const s of list) {
      let ids: unknown = s.post_ids
      if (typeof ids === 'string') { try { ids = JSON.parse(ids) } catch { ids = [] } }
      if (!Array.isArray(ids) || !s.title) continue
      for (const pid of ids) {
        const n = Number(pid)
        if (!Number.isFinite(n)) continue
        map.set(n, [...(map.get(n) ?? []), { id: Number(s.id), title: s.title }])
      }
    }
  } catch { /* 부가 기능 */ }
  return map
}
