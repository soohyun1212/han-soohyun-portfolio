'use client';

export function ContactActions() {
  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      window.alert(label + '가 복사되었습니다.');
    } catch {
      window.alert('복사하지 못했습니다. 연락처를 직접 선택해 복사해주세요.');
    }
  }
  return <><div className="contact-grid"><div><span className="contact-label">E-MAIL</span><a className="contact-value" href="mailto:sky4194119@naver.com">sky4194119@naver.com</a><button type="button" className="contact-action" onClick={() => copyText('sky4194119@naver.com', '이메일 주소')}>이메일 복사 <span aria-hidden="true">＋</span></button></div><div><span className="contact-label">PHONE</span><span className="contact-value">010-8266-5074</span><button type="button" className="contact-action" onClick={() => copyText('010-8266-5074', '전화번호')}>전화번호 복사 <span aria-hidden="true">＋</span></button></div></div></>;
}
