// 전자책 결제 화면 공용 설정 — 클라이언트에서도 읽는다(fs를 쓰지 않는다. lib/books.ts를 import하지 말 것).
//
// 결제 UI는 빌드 시점 스위치 NEXT_PUBLIC_BOOKS_CHECKOUT=1일 때만 켜진다. 꺼져 있으면(기본) /checkout은 "결제 준비 중" 안내이고
// /books에는 구매 버튼이 생기지 않는다 — 토스 가맹 승인 전에도 안전하게 배포하기 위한 장치다.
// 토스 클라이언트 키(NEXT_PUBLIC_TOSS_CLIENT_KEY)는 빌드 시 번들에 박히므로 deploy.sh에서 export한다.
// 결제위젯 연동 키(test_gck_… / live_gck_…)를 쓴다.

export const CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_BOOKS_CHECKOUT === '1';
export const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || '';
export const FULL_PRODUCT_ID = 'civilization:full';

declare global {
  interface Window {
    TossPayments?: (clientKey: string) => TossPaymentsInstance;
    __NEMONE_APP__?: boolean;
  }
}

export interface TossWidgets {
  setAmount(a: { currency: 'KRW'; value: number }): Promise<void>;
  renderPaymentMethods(o: { selector: string; variantKey?: string }): Promise<unknown>;
  renderAgreement(o: { selector: string; variantKey?: string }): Promise<unknown>;
  requestPayment(o: {
    orderId: string;
    orderName: string;
    successUrl: string;
    failUrl: string;
    customerEmail?: string;
  }): Promise<void>;
}
export interface TossPaymentsInstance {
  widgets(o: { customerKey: string }): TossWidgets;
}

let sdkPromise: Promise<void> | null = null;

/** 토스 결제 SDK(v2 standard)를 스크립트로 불러온다 — npm 패키지를 추가하지 않는다. 한 번만 로드한다. */
export function loadTossSdk(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('브라우저에서만 사용할 수 있습니다'));
  if (window.TossPayments) return Promise.resolve();
  if (sdkPromise) return sdkPromise;
  sdkPromise = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://js.tosspayments.com/v2/standard';
    s.async = true;
    s.onload = () => (window.TossPayments ? resolve() : reject(new Error('토스 SDK를 불러오지 못했습니다')));
    s.onerror = () => {
      sdkPromise = null;
      reject(new Error('토스 SDK를 불러오지 못했습니다'));
    };
    document.head.appendChild(s);
  });
  return sdkPromise;
}

/** 앱(네이티브 셸)이 주입하는 플래그 — 앱에서는 구매 동선을 보이지 않는다(구글플레이 정책, 지시서 7장). */
export function isAppShell(): boolean {
  return typeof window !== 'undefined' && Boolean(window.__NEMONE_APP__);
}

export function authHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}
