import Link from 'next/link';
import { hasAiWalkingLegs } from '@/lib/walking-legs';
import { PersonalDownloads } from './personal-downloads';
import { withBasePath } from '@/lib/site-path';

export function Header({ detail = false }: { detail?: boolean }) {
  const prefix = detail ? withBasePath('/') : '';
  return <header className="site-header"><div className="header-inner">
    <Link className="wordmark" href={detail ? '/' : '#top'} aria-label="한수현 포트폴리오 홈">한수현<span className="wordmark-small">PORTFOLIO</span></Link>
    <nav aria-label="주요 메뉴"><a href={`${prefix}#about`}>About</a><a href={`${prefix}#projects`}>Projects</a><a href="#contact">Contact</a></nav>
  </div></header>;
}

export function Footer({ detail = false }: { detail?: boolean }) {
  const prefix = detail ? withBasePath('/') : '';
  return <footer className="site-footer"><a className="footer-brand" href={detail ? withBasePath('/') : '#top'}>한수현<span>LOBSTER / 2026</span></a><nav aria-label="하단 메뉴"><a href={`${prefix}#projects`}>Projects</a><a href={`${prefix}#about`}>About</a><a href="#contact">Contact</a><a href="#top">↑ Top</a></nav><span className="copyright">© 2026 한수현</span>
    <PersonalDownloads allowDownload/>
    <p className="footer-resolution">본 포트폴리오는 PC 환경(1920 × 1080 해상도)에 최적화되어 있습니다.</p>
    <div className="image-credits-visible" aria-label="이미지 출처"><p className="image-credits-heading">Image Credits</p>
      <div className="image-credits-content">
        <p><a href="https://commons.wikimedia.org/wiki/File:The_American_lobster_(Plate_4)_(6678741085).jpg" target="_blank" rel="noreferrer">The American Lobster, Plate 4 — F. H. Herrick / Biodiversity Heritage Library</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a> · 편집본</p>
        {hasAiWalkingLegs ? <p>WALKING LEGS — <a href="https://openai.com/policies/terms-of-use/" target="_blank" rel="noreferrer">ChatGPT AI 생성 이미지</a> (2026) · 한수현 아트 디렉션 · 하프톤 및 톤 보정</p> : <p><a href="https://www.fws.gov/media/crayfish-shore" target="_blank" rel="noreferrer">Crayfish on the shore — Ryan Hagerty / U.S. Fish &amp; Wildlife Service</a> · Public Domain · 편집본</p>}
      </div>
    </div>
  </footer>;
}
