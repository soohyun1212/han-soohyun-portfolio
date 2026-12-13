'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Only animate elements that are actually present in the current layouts.
const revealSelectors = '.portfolio-home .section-header, .portfolio-home .project-card, .portfolio-home .aqui-feature, .portfolio-home .competency-grid > article, .portfolio-home .planning-grid > article, .portfolio-home .tools-table > .tool-row, .portfolio-home .profile-grid, .portfolio-home .profile-history, .portfolio-home .contact-grid, .portfolio-home .contact-invitation, .case-study .case-chapter-label, .case-study .case-roles article, .case-study .evidence-step-copy, .case-study .case-design article, .case-study .outcome-editorial, .case-study .reflection-editorial, .case-study #deliverables .case-chapter-content';

export function PortfolioInteractions() {
  const pathname = usePathname();
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observed = new WeakSet<Element>();
    const animations = new Set<Animation>();
    function play(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
      if (motion.matches || !el.animate || el.contains(document.activeElement)) return;
      const a = el.animate(frames, options);
      animations.add(a);
      a.finished.then(() => animations.delete(a), () => animations.delete(a));
    }
    // One short compositor-friendly animation per block; no nested icon/text
    // animations, clipping, rotation, image filters, or invisible long delays.
    const easing='cubic-bezier(.22,1,.36,1)';
    function enter(el: Element, delay=0) {
      if (animations.size >= 12) return;
      play(el,[{opacity:.72,transform:'translate3d(0,8px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:280,delay,fill:'backwards',easing});
    }
    const hero = document.querySelector('.portfolio-home .hero');
    const lead = document.querySelector('.case-study .case-lead');
    if (hero) ['.hero-topline','.hero-masthead','.hero-copy'].forEach((s,i)=>{const el=hero.querySelector(s);if(el)enter(el,i*35);});
    if (lead) {const copy=lead.querySelector('.case-lead-copy');if(copy)enter(copy);}
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      let index=0;
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        observer?.unobserve(target);
        enter(target,Math.min(index++,3)*30);
      }
    },{threshold:0,rootMargin:'0px 0px 64px 0px'}) : null;
    function register(root: ParentNode = document) {
      if (!observer || motion.matches) return;
      const candidates=Array.from(root.querySelectorAll(revealSelectors));
      if(root instanceof Element && root.matches(revealSelectors)) candidates.unshift(root);
      for(const el of candidates) if(!observed.has(el)){observed.add(el);observer.observe(el);}
    }
    register();
    const mutations = new MutationObserver(records => {
      for(const record of records) for(const node of record.addedNodes) if(node instanceof Element) register(node);
    });
    const grid=document.querySelector('.portfolio-home .all-project-grid');
    if(grid) mutations.observe(grid,{childList:true,subtree:true});
    const nav = document.querySelector<HTMLElement>('.case-jump-nav, .detail-section-nav');
    const links = Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? []);
    const header = document.querySelector<HTMLElement>('.site-header');
    const anatomy = document.querySelector('.hero-anatomy');
    const home = document.querySelector('.portfolio-home');
    const detail = document.querySelector('.case-study');
    const primaryLinks = Array.from(header?.querySelectorAll<HTMLAnchorElement>('nav a') ?? []);
    const homeSections = [
      ['about','about'], ['competencies','about'], ['projects','projects'],
      ['planning-approach','about'], ['tools-and-skills','about'],
      ['built-with-ai','about'], ['contact','contact'],
    ].map(([id,key])=>({section:home ? document.getElementById(id) : null,key}));
    const detailContact = detail ? document.getElementById('contact') : null;
    let previousPrimary: HTMLAnchorElement | undefined;
    function updatePrimary() {
      if (!header || !primaryLinks.length || (!home && !detail)) return;
      const threshold = header.getBoundingClientRect().bottom + 32;
      let key = detail ? 'projects' : '';
      if (home) {
        for (const entry of homeSections) {
          if (entry.section && entry.section.getBoundingClientRect().top <= threshold) key = entry.key;
        }
      }
      if (detailContact && detailContact.getBoundingClientRect().top <= threshold) key = 'contact';
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12) key = 'contact';
      const active = primaryLinks.find(link => link.hash === '#' + key);
      if (active !== previousPrimary) {
        previousPrimary?.removeAttribute('aria-current');
        active?.setAttribute('aria-current', detail && key === 'projects' ? 'true' : 'location');
        previousPrimary = active;
      }
    }
    function highlight(e: Event) {
      const target = e.target;
      const link = target instanceof Element ? target.closest('a[href^="#"]') : null;
      const href = link?.getAttribute('href');
      anatomy?.querySelectorAll('a').forEach(a=>a.classList.toggle('anatomy-active', !!href && a.getAttribute('href')===href));
    }
    function clearHighlight(e: Event) {
      const related = (e as MouseEvent).relatedTarget;
      if (related instanceof Node && anatomy?.contains(related)) return;
      anatomy?.querySelectorAll('.anatomy-active').forEach(a=>a.classList.remove('anatomy-active'));
    }
    anatomy?.addEventListener('pointerover',highlight);
    anatomy?.addEventListener('pointerout',clearHighlight);
    anatomy?.addEventListener('focusin',highlight);
    anatomy?.addEventListener('focusout',clearHighlight);
    let frame = 0;
    let measuredHeader = 0, measuredNav = 0;
    let previousActive: HTMLAnchorElement | undefined;
    const sections = links.map(link=>document.getElementById(link.hash.slice(1)));
    function measure() {
      if(!nav || !header) return;
      const h=header.offsetHeight, n=nav.offsetHeight;
      if(h!==measuredHeader){measuredHeader=h;document.documentElement.style.setProperty('--portfolio-header-height',h+'px');}
      if(n!==measuredNav){measuredNav=n;document.documentElement.style.setProperty('--case-nav-height',n+'px');}
    }
    const resizeObserver = typeof ResizeObserver!=='undefined' ? new ResizeObserver(()=>{measure();schedule();}) : null;
    if(header) resizeObserver?.observe(header);
    if(nav) resizeObserver?.observe(nav);
    function update() {
      frame = 0;
      updatePrimary();
      if (!nav || !header) return;
      const compact = window.innerWidth<=950;
      const threshold = measuredHeader + (compact ? measuredNav : 0) + 65;
      let active: HTMLAnchorElement | undefined = links[0];
      for (let i=0;i<sections.length;i++) {
        if (sections[i] && sections[i]!.getBoundingClientRect().top <= threshold) active = links[i];
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12) active = links.at(-1);
      const changed = active !== previousActive;
      if(changed) { previousActive?.removeAttribute('aria-current'); active?.setAttribute('aria-current','location'); previousActive=active; }
      if (compact && changed && active) {
        const nr=nav.getBoundingClientRect(), lr=active.getBoundingClientRect();
        if(lr.left<nr.left || lr.right>nr.right) nav.scrollTo({left:nav.scrollLeft+lr.left-nr.left-(nr.width-lr.width)/2,behavior:'auto'});
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function onMotion() { if (motion.matches) { observer?.disconnect(); animations.forEach(a => a.cancel()); } else { document.querySelectorAll(revealSelectors).forEach(el=>{if(!observed.has(el)){observed.add(el);observer?.observe(el);}}); } }
    motion.addEventListener('change', onMotion);
    function onResize(){measure();schedule();}
    if(nav || home || detail) window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('hashchange', schedule);
    window.addEventListener('pageshow', schedule);
    window.addEventListener('resize', onResize);
    measure();update();
    return () => {
      observer?.disconnect(); mutations.disconnect(); resizeObserver?.disconnect(); animations.forEach(a => a.cancel());
      motion.removeEventListener('change', onMotion);
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', onResize);
      window.removeEventListener('hashchange', schedule); window.removeEventListener('pageshow', schedule);
      previousPrimary?.removeAttribute('aria-current');
      anatomy?.removeEventListener('pointerover',highlight);
      anatomy?.removeEventListener('pointerout',clearHighlight);
      anatomy?.removeEventListener('focusin',highlight);
      anatomy?.removeEventListener('focusout',clearHighlight);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);
  return null;
}
