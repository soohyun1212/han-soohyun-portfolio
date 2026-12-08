'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Only animate elements that are actually present in the current layouts.
const revealSelectors = '.portfolio-home .section-header, .portfolio-home .project-card, .portfolio-home .aqui-feature, .portfolio-home .competency-grid, .portfolio-home .planning-grid, .portfolio-home .tools-table, .portfolio-home .profile-grid, .portfolio-home .profile-history, .portfolio-home .contact-grid, .portfolio-home .contact-invitation, .case-study .case-chapter-label, .case-study .case-roles article, .case-study .evidence-step-copy, .case-study .evidence-figure, .case-study .case-design article, .case-study .outcome-headline, .case-study .outcome-output, .case-study .outcome-stats, .case-study .outcome-preview, .case-study .reflection-takeaway, .case-study .reflection-body, .case-study #deliverables .case-chapter-content';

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
    // Animate the heading and artwork in sequence, without delaying access to content.
    const hero = document.querySelector('.portfolio-home .hero');
    const lead = document.querySelector('.case-study .case-lead');
    if (hero) {
      ['.hero-topline', '.hero-masthead', '.hero-copy', '.hero-anatomy'].forEach((selector, i) => {
        const el = hero.querySelector(selector);
        if (el) play(el, selector==='.hero-masthead' ? [{clipPath:'inset(0 100% 0 0)',opacity:.65},{clipPath:'inset(0 0% 0 0)',opacity:1}] : [{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}], {duration:760,delay:i*95,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'});
      });
    }
    if (lead) {
      ['.case-lead-copy','.case-hero-media'].forEach((selector,i)=>{
        const el=lead.querySelector(selector);
        if(el) play(el,[{opacity:.45,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:540,delay:i*90,easing:'cubic-bezier(.22,1,.36,1)'});
      });
    }
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      let index=0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer?.unobserve(target);
        const easing='cubic-bezier(.22,1,.36,1)';
        if (target.matches('.planning-grid,.competency-grid,.tools-table')) {
          Array.from(target.children).forEach((card,i)=>{
            const delay=i*130;
            play(card,[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,delay,fill:'backwards',easing});
            const number=card.querySelector('.planning-number,.competency-number,.tool-number');
            if(number) play(number,[{clipPath:'inset(100% 0 0 0)',transform:'translateY(24px)'},{clipPath:'inset(0 0 0 0)',transform:'translateY(0)'}],{duration:680,delay:delay+70,fill:'backwards',easing});
            const icon=card.querySelector('.portfolio-icon');
            if(icon) play(icon,[{opacity:0,transform:'scale(.65) rotate(-14deg)'},{opacity:1,transform:'scale(1) rotate(0deg)'}],{duration:640,delay:delay+180,fill:'backwards',easing});
            const heading=card.querySelector('h3'), body=card.querySelector('p,ul');
            if(heading) play(heading,[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:530,delay:delay+140,fill:'backwards',easing});
            if(body) play(body,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:510,delay:delay+230,fill:'backwards',easing});
          });
        } else if(target.matches('.section-header')) {
          const kicker=target.querySelector('.section-kicker'), title=target.querySelector('h2'), copy=target.querySelector('p');
          if(kicker) play(kicker,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing});
          if(title) play(title,[{opacity:0,clipPath:'inset(0 0 100% 0)',transform:'translateY(24px)'},{opacity:1,clipPath:'inset(0 0 0 0)',transform:'translateY(0)'}],{duration:760,delay:80,fill:'backwards',easing});
          if(copy) play(copy,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,delay:240,fill:'backwards',easing});
        } else {
          play(target,[{opacity:.15,transform:'translateY(24px)'},{opacity:1,transform:'translateY(0)'}],{duration:620,delay:Math.min(index++,3)*75,fill:'backwards',easing});
        }
      }
    }, { threshold: 0.08 }) : null;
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
    const nav = document.querySelector<HTMLElement>('.case-jump-nav, .detail-section-nav');
    const links = Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]') ?? []);
    const header = document.querySelector<HTMLElement>('.site-header');
    const anatomy = document.querySelector('.hero-anatomy');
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
    function update() {
      frame = 0;
      if (!nav || !header) return;
      const offset = header.offsetHeight;
      document.documentElement.style.setProperty('--portfolio-header-height', offset + 'px');
      const compact = window.matchMedia('(max-width: 950px)').matches;
      document.documentElement.style.setProperty('--case-nav-height', nav.offsetHeight + 'px');
      const threshold = offset + (compact ? nav.offsetHeight : 0) + 65;
      let active: HTMLAnchorElement | undefined = links[0];
      for (const link of links) {
        const section = document.getElementById(link.hash.slice(1));
        if (section && section.getBoundingClientRect().top <= threshold) active = link;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12) active = links.at(-1);
      const changed = active && active.getAttribute('aria-current') !== 'location';
      links.forEach(link => link === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
      if (compact && changed && active) {
        const nr=nav.getBoundingClientRect(), lr=active.getBoundingClientRect();
        if(lr.left<nr.left || lr.right>nr.right) nav.scrollTo({left:nav.scrollLeft+lr.left-nr.left-(nr.width-lr.width)/2,behavior:'auto'});
      }
      const article=document.querySelector('.case-article');
      if(article) {
        const rect=article.getBoundingClientRect();
        const progress=Math.min(1,Math.max(0,(threshold-rect.top)/Math.max(1,rect.height-window.innerHeight+threshold)));
        nav.style.setProperty('--case-progress', String(progress));
      }
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    function onMotion() { if (motion.matches) { observer?.disconnect(); animations.forEach(a => a.cancel()); } else { document.querySelectorAll(revealSelectors).forEach(el=>{if(!observed.has(el)){observed.add(el);observer?.observe(el);}}); } }
    motion.addEventListener('change', onMotion);
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    update();
    return () => {
      observer?.disconnect(); mutations.disconnect(); animations.forEach(a => a.cancel());
      motion.removeEventListener('change', onMotion);
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
      anatomy?.removeEventListener('pointerover',highlight);
      anatomy?.removeEventListener('pointerout',clearHighlight);
      anatomy?.removeEventListener('focusin',highlight);
      anatomy?.removeEventListener('focusout',clearHighlight);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);
  return null;
}
