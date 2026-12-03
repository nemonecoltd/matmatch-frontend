// 사업자 정보 — 푸터·이용약관·환불 안내가 전부 여기서 읽는다(2026-12-03).
// 값의 출처는 산타 사이트의 BUSINESS 상수(santa/frontend-v2/src/lib/business.ts, 2026-10-09 사용자 확인). 두 곳이 어긋나지 않게 고칠 때 같이 고친다.
// 출판사 신고번호는 표기하지 않는다: 이 서비스는 출판사가 아니라 플랫폼(네모네AIM)이 도서를 판매하는 형식이다(사용자 결정 2026-12-03).
export const BUSINESS = {
  serviceName: '네모네AIM',
  name: '네모네 주식회사',
  ceo: '정환석',
  regNo: '116-86-03188',
  mailOrderNo: '2024-제주한경-92',
  address: '제주특별자치도 제주시 한경면 낙조길 196-18',
  tel: '02-6417-7318',
  hours: '주중 09:00~18:00',
  email: 'contact@nemoneai.com',
  privacyUrl: 'https://auth.nemoneai.com/privacy',   // 네모네 통합 개인정보처리방침
  unifiedTermsUrl: 'https://auth.nemoneai.com/terms', // 네모네 통합 이용약관(계정·회원)
  effectiveDate: '2026년 12월 3일',
} as const;
