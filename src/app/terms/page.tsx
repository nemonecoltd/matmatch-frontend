import { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, LegalSection } from '@/components/LegalPage';
import { BUSINESS } from '@/lib/business';

export const metadata: Metadata = {
  title: '북스 이용약관 | 네모네AIM',
  description: '네모네AIM 북스(전자책)의 구매·열람·이용 범위·환불·저작권에 관한 이용약관.',
  alternates: { canonical: 'https://nemoneai.com/terms' },
  robots: { index: true, follow: true },
};

export const dynamic = 'force-static';

export default function TermsPage() {
  return (
    <LegalPage eyebrow="NEMONE BOOKS" title="네모네AIM 북스 이용약관" effective={BUSINESS.effectiveDate}>
      <LegalSection heading="제1조 (목적)">
        <p>
          이 약관은 {BUSINESS.name}(이하 &lsquo;회사&rsquo;)가 운영하는 {BUSINESS.serviceName} 북스(이하 &lsquo;서비스&rsquo;)에서 전자책을 구매하고 열람하는 것과 관련하여
          회사와 이용자의 권리·의무와 책임, 그 밖에 필요한 사항을 정합니다. 회사는 서비스 안에서 전자책을 이용자에게 판매하는 통신판매업자입니다.
        </p>
      </LegalSection>

      <LegalSection heading="제2조 (정의)">
        <p>① &lsquo;전자책&rsquo;은 서비스에서 웹으로 열람하도록 제공하는 디지털 콘텐츠(현재 《맛의 문명사》)를 말합니다.</p>
        <p>② &lsquo;내 서재&rsquo;는 이용자가 구매하거나 열람할 수 있는 전자책을 모아 보여 주는 화면을 말합니다.</p>
        <p>③ &lsquo;이용자&rsquo;는 이 약관에 따라 서비스를 이용하는 사람을 말합니다.</p>
      </LegalSection>

      <LegalSection heading="제3조 (약관의 효력과 통합 약관)">
        <p>
          ① 이 약관은 서비스의 화면에 게시하여 효력이 생깁니다. 회사는 관련 법령을 어기지 않는 범위에서 약관을 고칠 수 있으며, 고친 약관은 시행일 7일 전(이용자에게
          불리한 변경은 30일 전)부터 서비스에 공지합니다.
        </p>
        <p>
          ② 계정(회원가입·로그인)과 개인정보 처리는 <a href={BUSINESS.unifiedTermsUrl} target="_blank" rel="noopener noreferrer">네모네 통합 이용약관</a>과{' '}
          <a href={BUSINESS.privacyUrl} target="_blank" rel="noopener noreferrer">개인정보처리방침</a>을 따르고, 전자책의 구매·열람·환불은 이 약관을 따릅니다.
          두 약관이 같은 사항을 다르게 정하면 전자책의 구매·열람·환불에 관해서는 이 약관이 먼저 적용됩니다.
        </p>
      </LegalSection>

      <LegalSection heading="제4조 (서비스의 내용)">
        <p>① 서비스는 전자책을 웹 페이지에서 열람하는 방식으로 제공합니다. 파일(PDF·EPUB)을 내려받아 소유하는 방식이 아닙니다.</p>
        <p>② 일부 장(프롤로그와 1부)은 구매 전에도 로그인 없이 무료로 열람할 수 있습니다.</p>
        <p>③ 유료 콘텐츠는 구매한 이용자의 계정으로 로그인한 경우에만 열람할 수 있습니다.</p>
      </LegalSection>

      <LegalSection heading="제5조 (구매와 결제)">
        <p>① 이용자는 서비스에 게시된 상품(《맛의 문명사》 전권 1종)의 구성·가격·이용 조건을 확인한 뒤 로그인하여 구매합니다.</p>
        <p>② 가격은 상품 화면에 표시한 금액이며, 결제는 결제대행사를 통한 카드·간편결제 등으로 합니다. 결제가 승인되면 즉시 내 서재에서 열람할 수 있습니다.</p>
        <p>③ 이미 구매한 상품은 다시 구매할 수 없습니다. 결제가 승인되었는데 열람 권한이 부여되지 않은 경우 회사는 확인 후 바로잡거나 결제를 취소합니다.</p>
      </LegalSection>

      <LegalSection heading="제6조 (이용 범위)">
        <p>① 구매한 전자책은 이용자 본인이 개인적인 목적으로 열람하는 데에만 사용할 수 있습니다.</p>
        <p>② 이용자는 전자책의 전부 또는 일부를 복제·전송·배포·공유하거나 영리 목적으로 이용할 수 없으며, 계정을 다른 사람과 함께 쓰거나 양도할 수 없습니다.</p>
        <p>③ 이용자가 제2항을 어기는 경우 회사는 이용을 제한할 수 있으며, 이로 인해 회사나 저작권자에게 손해가 생기면 이용자가 배상할 책임이 있습니다.</p>
      </LegalSection>

      <LegalSection heading="제7조 (이용 기간과 서비스 종료)">
        <p>① 한 번 구매한 전자책은 서비스가 제공되는 동안 영구적으로 열람할 수 있습니다.</p>
        <p>
          ② 회사가 서비스를 종료하려는 경우 종료일 30일 전까지 서비스 화면에 공지합니다. 종료로 이용자가 구매한 전자책을 더 이상 열람할 수 없게 되는 경우
          회사는 관련 법령에 따라 환불하거나 그에 준하는 합리적인 보상을 합니다.
        </p>
      </LegalSection>

      <LegalSection heading="제8조 (청약철회와 환불)">
        <p>
          ① 환불과 청약철회의 구체적인 조건은 <Link href="/refund">환불·청약철회 안내</Link>에 따릅니다. 결제일로부터 7일 이내이면서 유료 본문을 열람하기 전에는 전액 환불됩니다.
        </p>
        <p>
          ② 유료 본문을 열람한 경우 디지털 콘텐츠의 특성상 「전자상거래 등에서의 소비자보호에 관한 법률」에 따라 청약철회가 제한될 수 있으며, 구매 전에 프롤로그와 1부를
          무료로 공개하여 내용을 미리 확인할 수 있게 합니다.
        </p>
      </LegalSection>

      <LegalSection heading="제9조 (콘텐츠의 변경)">
        <p>
          회사는 오탈자 정정, 사실 관계 보완 등 콘텐츠의 품질을 높이기 위해 전자책의 내용을 고칠 수 있습니다. 구매한 이용자는 고쳐진 내용을 그대로 열람합니다.
        </p>
      </LegalSection>

      <LegalSection heading="제10조 (저작권)">
        <p>전자책과 서비스에 포함된 글·이미지·편집 구성의 저작권은 회사 또는 정당한 권리를 가진 저작권자에게 있으며, 이용자는 이 약관이 허용한 범위 안에서만 이용할 수 있습니다.</p>
      </LegalSection>

      <LegalSection heading="제11조 (책임의 제한)">
        <p>
          회사는 천재지변, 통신·결제 장애 등 회사가 통제할 수 없는 사유로 서비스를 제공하지 못한 경우 책임을 지지 않습니다. 다만 회사의 고의 또는 과실이 있는 경우에는
          관련 법령에 따릅니다. 이용자가 자신의 기기·네트워크 환경 때문에 열람하지 못하는 경우에도 회사는 책임을 지지 않지만, 가능한 범위에서 이용을 돕습니다.
        </p>
      </LegalSection>

      <LegalSection heading="제12조 (분쟁 해결)">
        <p>이 약관과 서비스 이용에 관한 분쟁에는 대한민국 법을 적용하며, 소송이 필요한 경우 민사소송법에 따른 관할 법원에 제기합니다.</p>
      </LegalSection>

      <LegalSection heading="사업자 정보와 문의">
        <p>
          {BUSINESS.name} · 대표 {BUSINESS.ceo} · 사업자등록번호 {BUSINESS.regNo} · 통신판매업 신고번호 {BUSINESS.mailOrderNo}<br />
          {BUSINESS.address}<br />
          고객센터 {BUSINESS.tel} ({BUSINESS.hours}) · <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
