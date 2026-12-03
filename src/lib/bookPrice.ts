// 전권 1종 판매가(원) — 결제 연동 전 표시용 상수(2026-12-03 확정, 부별·장별 판매 없음).
// 클라이언트 컴포넌트(PurchaseSection)에서도 읽으므로 fs를 쓰는 lib/books.ts에 두지 않는다(유료 본문이 클라이언트 번들에 섞이는 것을 막는 가드레일).
// 결제를 열 때(Phase 2) 서버의 products.price를 단일 출처로 바꾸고 이 상수는 제거한다.
export const FULL_BOOK_PRICE_KRW = 12900;
