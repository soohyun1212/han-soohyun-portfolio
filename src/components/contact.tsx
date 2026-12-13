'use client';
import { useState, type FormEvent } from 'react';
import { PortfolioIcon, Arrow } from './icons';
import './contact-form.css';

const email = 'sky4194119@naver.com';
const phone = '010-8266-5074';

export function ContactActions() {
  const [draft, setDraft] = useState<{href: string; body: string} | null>(null);
  const [notice, setNotice] = useState('');
  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      window.alert(label+' 복사 완료');
    } catch {
      window.alert('복사하지 못했습니다. 연락처를 직접 선택해 복사해주세요.');
    }
  }
  function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const reply = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name || !reply || !message) {
      setNotice('이름, 이메일, 문의 내용을 모두 입력해 주세요.');
      return;
    }
    const subject = '[포트폴리오 문의] ' + name.replace(/[\r\n]/g, ' ');
    const body = '이름 / 소속: ' + name + '\r\n회신 이메일: ' + reply + '\r\n\r\n' + message.replace(/\r?\n/g, '\r\n');
    const href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    setDraft({href, body});
    setNotice('메일 앱에서 내용을 확인한 뒤 전송해 주세요. 앱이 열리지 않으면 아래 내용을 복사해 보내실 수 있습니다.');
    window.location.href = href;
  }
  async function copyDraft() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.body);
      setNotice('문의 내용을 복사했습니다. 사용하시는 메일에서 붙여넣어 보내 주세요.');
    } catch {
      setNotice('자동 복사가 지원되지 않습니다. 아래 내용을 직접 선택해 복사해 주세요.');
    }
  }
  return <div className="contact-workspace">
    <section className="contact-details" aria-labelledby="contact-details-title">
      <h3 id="contact-details-title">연락처</h3>
      <p className="contact-details-intro">채용, 프로젝트 및 협업에 관한 연락을 기다립니다.</p>
      <div className="contact-grid">
        <div>
          <span className="contact-label"><PortfolioIcon name="mail"/>E-MAIL</span>
          <a className="contact-value" href={'mailto:'+email}>{email}</a>
          <button type="button" className="contact-action" onClick={() => copyText(email, '이메일 주소')}>이메일 복사 <PortfolioIcon name="copy"/></button>
        </div>
        <div>
          <span className="contact-label"><PortfolioIcon name="phone"/>PHONE</span>
          <a className="contact-value" href="tel:+821082665074">{phone}</a>
          <button type="button" className="contact-action" onClick={() => copyText(phone, '전화번호')}>전화번호 복사 <PortfolioIcon name="clipboard"/></button>
        </div>
      </div>
    </section>
    <section className="contact-message" aria-labelledby="contact-message-title">
      <div className="contact-message-heading">
        <h3 id="contact-message-title">문의하기</h3>
        <p>연락처와 문의 내용을 남겨 주세요.</p>
      </div>
      <form className="contact-form" onSubmit={prepareEmail} onChange={() => { if (draft) setDraft(null); if (notice) setNotice(''); }}>
        <div className="contact-form-fields">
          <div className="contact-field">
            <label htmlFor="contact-name">이름 / 소속 <span aria-hidden="true">*</span></label>
            <input id="contact-name" name="name" autoComplete="name" placeholder="이름 또는 소속" required maxLength={100}/>
          </div>
          <div className="contact-field">
            <label htmlFor="contact-email">회신 이메일 <span aria-hidden="true">*</span></label>
            <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required maxLength={254}/>
          </div>
          <div className="contact-field contact-field-message">
            <label htmlFor="contact-message">문의 내용 <span aria-hidden="true">*</span></label>
            <textarea id="contact-message" name="message" rows={5} placeholder="문의하실 내용을 입력해 주세요." required maxLength={2000}/>
          </div>
        </div>
        <div className="contact-form-bottom">
          <p id="contact-mail-help">메일 앱에서 작성한 내용을 확인하고 전송할 수 있습니다.</p>
          <button className="contact-send" type="submit" aria-describedby="contact-mail-help">메일 작성하기 <Arrow diagonal/></button>
        </div>
        <p className="contact-form-notice" role="status" aria-live="polite">{notice}</p>
        {draft && <div className="contact-draft">
          <div className="contact-draft-actions"><a href={draft.href}>메일 앱 다시 열기</a><button type="button" onClick={copyDraft}>문의 내용 복사</button></div>
          <textarea aria-label="복사할 문의 내용" readOnly value={draft.body} rows={3}/>
        </div>}
      </form>
    </section>
  </div>;
}
