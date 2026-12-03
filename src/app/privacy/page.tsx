import { permanentRedirect } from 'next/navigation';
import { BUSINESS } from '@/lib/business';

// 개인정보처리방침은 네모네 통합 방침 한 곳에서 관리한다 — 같은 내용을 두 곳에 두지 않는다.
export default function PrivacyPage() {
  permanentRedirect(BUSINESS.privacyUrl);
}
