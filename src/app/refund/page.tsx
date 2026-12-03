import { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, LegalSection } from '@/components/LegalPage';
import { BUSINESS } from '@/lib/business';

export const metadata: Metadata = {
  title: '환불·청약철회 안내 | 네모네AIM',
  description: '《맛의 문명사》 전자책의 환불·청약철회 규정. 결제일로부터 7일 이내, 유료 본문을 열람하기 전이면 전액 환불됩니다.',
  alternates: { canonical: 'https://nemoneai.com/refund' },
  robots: { index: true, follow: true },
};

export const dynamic = 'force-static';

export default function RefundPage() {
  return (
    <LegalPage eyebrow="NEMONE BOOKS" title="환불·청약철회 안내" effective={BUSINESS.effectiveDate}>
      <LegalSection heading="상품 안내">
        <p>
          《맛의 문명사》는 웹에서 열람하는 디지털 콘텐츠(전자책)입니다. 별도의 배송은 없으며, 결제가 승인되면 즉시 내 서재에서 열람하실 수 있습니다.
          한 번 구매하시면 영구적으로 열람하실 수 있습니다(서비스 종료 시 처리는 <Link href="/terms">북스 이용약관</Link>을 따릅니다).
        </p>
      </LegalSection>

      <LegalSection heading="구매 전 미리보기">
        <p>
          구매 전에 <strong>프롤로그와 1부(1~5장)를 무료로 전문 공개</strong>하고 있습니다. 구매하시기 전에 반드시 읽어 보시고 결정해 주세요.
        </p>
      </LegalSection>

      <LegalSection heading="청약철회(환불)">
        <p>
          결제일로부터 <strong>7일 이내</strong>이면서 <strong>유료 콘텐츠(2부~5부, 에필로그)의 본문을 열람하기 전</strong>에는 전액 환불해 드립니다.
        </p>
        <p>
          디지털 콘텐츠는 이용을 시작한 경우 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라 청약철회가 제한될 수 있습니다.
          유료 본문을 한 번이라도 열람하신 뒤에는 이 법에 따라 환불이 제한됩니다. 무료로 공개된 프롤로그와 1부의 열람은 청약철회를 제한하는 사유가 되지 않습니다.
        </p>
      </LegalSection>

      <LegalSection heading="콘텐츠 하자">
        <p>
          콘텐츠가 열리지 않거나 내용이 안내와 다른 경우에는 확인 후 바로잡거나 환불해 드립니다. 콘텐츠를 이용할 수 있게 된 날부터 3개월 이내,
          또는 그 사실을 알게 된 날부터 30일 이내에 아래 문의처로 알려 주세요.
        </p>
      </LegalSection>

      <LegalSection heading="환불 방법과 기간">
        <p>
          환불은 결제하신 수단으로 취소됩니다. 환불 요청이 접수되면 3영업일 이내에 결제 취소를 진행하며, 카드 결제는 카드사 사정에 따라
          취소 반영까지 영업일 기준 수일이 더 걸릴 수 있습니다.
        </p>
      </LegalSection>

      <LegalSection heading="환불 문의">
        <p>
          이메일 <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a> · 전화 {BUSINESS.tel} ({BUSINESS.hours})<br />
          {BUSINESS.name} · 통신판매업 신고번호 {BUSINESS.mailOrderNo}
        </p>
      </LegalSection>
    </LegalPage>
  );
}
