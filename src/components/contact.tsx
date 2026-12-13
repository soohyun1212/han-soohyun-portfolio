'use client';
import { useRef, useState, type FormEvent } from 'react';
import { PortfolioIcon, Arrow } from './icons';
import './contact-form.css';

const email = 'sky4194119@naver.com';
const phone = '010-8266-5074';

export function ContactActions() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error' | 'activation'>('idle');
  const [notice, setNotice] = useState('');
  const sending = useRef(false);
  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      window.alert(label+' 복사 완료');
    } catch {
      window.alert('복사하지 못했습니다. 연락처를 직접 선택해 복사해주세요.');
    }
  }
  async function sendInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const reply = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name || !reply || !message) {
      setStatus('error');
      setNotice('이름, 이메일, 문의 내용을 모두 입력해 주세요.');
      return;
    }
    sending.current = true;
    setStatus('sending');
    setNotice('문의 내용을 전송하고 있습니다.');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('https://formsubmit.co/ajax/' + email, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name, email: reply, message,
          _subject: '[포트폴리오 문의] ' + name.replace(/[\r\n]/g, ' '),
          _honey: String(data.get('_honey') ?? ''),
          _template: 'table',
          _url: window.location.origin + window.location.pathname
        })
      });
      const result = await response.json();
      const providerMessage = typeof result.message === 'string' ? result.message : '';
      if (/activat|confirm|actived/i.test(providerMessage)) {
        setStatus('activation');
        setNotice('문의 기능의 최초 이메일 인증이 필요합니다. 아직 발송이 확인되지 않았습니다. 이메일로 직접 연락해 주세요.');
        return;
      }
      if (!response.ok || !(result.success === true || result.success === 'true')) {
        throw new Error('Submission not confirmed');
      }
      form.reset();
      setStatus('success');
      setNotice('문의가 접수되었습니다. 입력하신 이메일로 답변드리겠습니다.');
    } catch {
      setStatus('error');
      setNotice('전송을 확인하지 못했습니다. 입력한 내용은 유지됩니다. 잠시 후 다시 시도하거나 이메일로 직접 연락해 주세요.');
    } finally {
      window.clearTimeout(timeout);
      sending.current = false;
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
      <form className="contact-form" onSubmit={sendInquiry} aria-busy={status === 'sending'} onChange={() => { if (!sending.current && status !== 'idle') { setStatus('idle'); setNotice(''); } }}>
        <div className="contact-form-fields">
          <div hidden aria-hidden="true"><input type="text" name="_honey" tabIndex={-1} autoComplete="off"/></div>
          <div className="contact-field">
            <label htmlFor="contact-name">이름 / 소속 <span aria-hidden="true">*</span></label>
            <input id="contact-name" name="name" autoComplete="name" placeholder="이름 또는 소속" required disabled={status === 'sending'} maxLength={100}/>
          </div>
          <div className="contact-field">
            <label htmlFor="contact-email">회신 이메일 <span aria-hidden="true">*</span></label>
            <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="name@example.com" required disabled={status === 'sending'} maxLength={254}/>
          </div>
          <div className="contact-field contact-field-message">
            <label htmlFor="contact-message">문의 내용 <span aria-hidden="true">*</span></label>
            <textarea id="contact-message" name="message" rows={5} placeholder="문의하실 내용을 입력해 주세요." required disabled={status === 'sending'} maxLength={2000}/>
          </div>
        </div>
        <div className="contact-form-bottom">
          <p id="contact-mail-help">입력하신 정보는 문의 전달 및 회신에 사용되며 <a href="https://formsubmit.co/" target="_blank" rel="noreferrer">FormSubmit</a>을 통해 전송됩니다.</p>
          <button className="contact-send" type="submit" disabled={status === 'sending'} aria-describedby="contact-mail-help">{status === 'sending' ? '전송 중…' : '문의 보내기'} <Arrow diagonal/></button>
        </div>
        <p className="contact-form-notice" data-status={status} role="status" aria-live="polite" aria-atomic="true">{notice}</p>
      </form>
    </section>
  </div>;
}
