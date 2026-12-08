'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const revealSelectors = '.portfolio-home .hero-copy, .portfolio-home .hero-anatomy, .portfolio-home .section-header, .portfolio-home .project-card, .portfolio-home .planning-grid article, .detail-page .detail-section-label, .detail-page .contribution-grid article, .detail-page .evidence-step, .detail-page .decision, .detail-page .result-grid article';

export function PortfolioInteractions() {
  const pathname = usePathname();
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observed = new WeakSet<Element>();
    const animations = new Set<Animation>();
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer?.unobserve(target);
        if (motion.matches || target.contains(document.activeElement) || !target.animate) continue;
        const animation = target.animate([{ opacity: 0.45, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.2,1)' });
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      }
    }, { threshold: 0.04 }) : null;
    function register() {
      if (!observer || motion.matches) return;
      document.querySelectorAll(revealSelectors).forEach(el => {
        if (!observed.has(el)) { observed.add(el); observer.observe(el); }
      });
    }
    register();
    const mutations = new MutationObserver(register);
    const main = document.querySelector('main');
    if (main) mutations.observe(main, { childList: true, subtree: true });
    const nav = document.querySelector<HTMLElement>('.detail-section-nav');
    const links = Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? []);
    const header = document.querySelector<HTMLElement>('.site-header');
    let frame = 0;
    function update() {
      frame = 0;
      if (!nav || !header) return;
      const offset = header.offsetHeight;
      document.documentElement.style.setProperty('--portfolio-header-height', offset + 'px');
      const threshold = offset + nav.offsetHeight + 40;
      let active: HTMLAnchorElement | undefined;
      for (const link of links) {
        const section = document.getElementById(link.hash.slice(1));
        if (section && section.getBoundingClientRect().top <= threshold) active = link;
      }
      links.forEach(link => link === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function onMotion() { if (motion.matches) { observer?.disconnect(); animations.forEach(a => a.cancel()); } }
    motion.addEventListener('change', onMotion);
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    update();
    return () => {
      observer?.disconnect(); mutations.disconnect(); animations.forEach(a => a.cancel());
      motion.removeEventListener('change', onMotion);
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);
  return null;
}
