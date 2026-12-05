import { MetadataRoute } from 'next'
import { getServicePostMap } from '@/lib/serviceHome'

export const revalidate = 3600 // 1시간마다 사이트맵 재생성

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://nemoneai.com'
  
  // 1. 모든 게시물 데이터 가져오기
  let posts: any[] = []
  let specials: any[] = []
  try {
    const [resPosts, resSpecials] = await Promise.all([
      fetch('http://127.0.0.1:8080/posts?limit=10000', { next: { revalidate: 3600 } }),
      fetch('http://127.0.0.1:8080/specials', { next: { revalidate: 3600 } })
    ])
    
    if (resPosts.ok) {
      const data = await resPosts.json()
      posts = Array.isArray(data) ? data : (data.posts || [])
    }
    if (resSpecials.ok) {
      specials = await resSpecials.json()
    }
  } catch (error) {
    console.error("Sitemap fetch error:", error)
  }

  // 2. 게시물 상세 페이지 URL 생성
  // 계열 서비스(PACE·PLANTS) 소속 기사는 정본이 서비스 쪽이라 맛매치 사이트맵에서 뺀다(해당 서비스 사이트맵에 실림)
  const serviceMap = await getServicePostMap()
  const postUrls = posts.filter((post) => !serviceMap.has(Number(post.id))).map((post) => ({
    url: `${baseUrl}/posts/${post.id}`,
    lastModified: new Date(post.created_at || new Date()),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // 시리즈의 갱신일 = 소속 글 중 가장 최근 발행일(글이 추가돼도 시리즈 생성일로 고정돼 있으면 크롤러가 갱신을 모른다). 조회 실패 시 생성일.
  const latestOf = new Map<number, string>()
  await Promise.all(specials.map(async (s) => {
    try {
      const r = await fetch(`http://127.0.0.1:8080/specials/${s.id}`, { next: { revalidate: 3600 } })
      if (!r.ok) return
      const d = await r.json()
      const dates = (Array.isArray(d?.posts) ? d.posts : []).map((p: any) => String(p.created_at || '')).filter(Boolean).sort()
      if (dates.length) latestOf.set(Number(s.id), dates[dates.length - 1])
    } catch { /* 생성일로 대체 */ }
  }))
  const specialUrls = specials.map((s) => ({
    url: `${baseUrl}/special/${s.id}`,
    lastModified: new Date(latestOf.get(Number(s.id)) || s.created_at || new Date()),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  // 3. 고정 페이지 URL 생성 (nemoneai.com 도메인만 포함)
  const staticUrls = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1.0 },
    { url: `${baseUrl}/aim`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${baseUrl}/special`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${baseUrl}/category/Taste`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${baseUrl}/category/Culture`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${baseUrl}/category/Life`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${baseUrl}/category/Tech`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    // 전자책 상품 페이지와 법적 안내(2026-12-03) — 판매 동선이 검색에 잡혀야 한다
    { url: `${baseUrl}/books`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.3 },
    { url: `${baseUrl}/refund`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.3 },
  ]

  return [...staticUrls, ...postUrls, ...specialUrls]
}
