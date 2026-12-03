import type { Metadata } from 'next';

// 내 서재·리더는 로그인 사용자 전용 — 검색에 노출하지 않는다(robots.txt에서도 차단되어 있다).
export const metadata: Metadata = {
  title: '내 서재 | 네모네AIM',
  robots: { index: false, follow: false },
};

export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  return children;
}
