/**
 * Maison Éclat — script.js v3.0
 */
'use strict';

/* ============================================
   UTILS
   ============================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const Utils = {
  smoothScrollTo(target) {
    const el = $(target);
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY - ($('.nav')?.offsetHeight || 0);
    scrollTo({ top, behavior: 'smooth' });
  },

  debounce(fn, ms = 100) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  },

  throttle(fn, ms = 100) {
    let ok = true;
    return (...args) => { if (!ok) return; fn(...args); ok = false; setTimeout(() => ok = true, ms); };
  },

  isTouch: () => 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  isMobile: () => /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent),

  lockScroll() {
    const w = innerWidth - document.documentElement.clientWidth;
    document.body.style.cssText += `overflow:hidden;padding-right:${w}px`;
    document.body.classList.add('no-scroll');
  },

  unlockScroll() {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    document.body.classList.remove('no-scroll');
  }
};

/* ============================================
   NAVIGATION
   ============================================ */
class Navigation {
  constructor() {
    this.nav        = $('.nav');
    this.btn        = $('.menu-btn');
    this.overlay    = $('.menu-overlay');
    this.closeBtn   = $('.menu-close');
    this.links      = $$('.menu-link');
    this.open       = false;
    this.init();
  }

  init() {
    if (!this.btn || !this.overlay) return;

    this.btn.addEventListener('click',      () => this.toggle(true));
    this.closeBtn?.addEventListener('click', () => this.toggle(false));

    this.links.forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        const target = link.getAttribute('href');
        this.toggle(false);
        setTimeout(() => Utils.smoothScrollTo(target), 600);
      });
    });

    document.addEventListener('keydown', e => e.key === 'Escape' && this.open && this.toggle(false));

    this.overlay.addEventListener('click', e => e.target === this.overlay && this.toggle(false));

    // Prevent scroll bleed on iOS
    $('.menu-bg')?.addEventListener('touchmove', e => this.open && e.preventDefault(), { passive: false });

    window.addEventListener('scroll', Utils.throttle(() => this.#handleScroll(), 100), { passive: true });

    window.addEventListener('resize', Utils.debounce(() => {
      if (this.open && innerWidth > 1024) this.toggle(false);
    }, 250));
  }

  toggle(state) {
    this.open = state;
    this.overlay.classList.toggle('is-open', state);
    this.overlay.setAttribute('aria-hidden', !state);
    this.btn.setAttribute('aria-expanded', state);
    state ? Utils.lockScroll() : Utils.unlockScroll();
    setTimeout(() => (state ? this.closeBtn : this.btn)?.focus(), state ? 600 : 100);
  }

  #handleScroll() {
    const scrolled = scrollY > 100;
    this.nav.style.background    = scrolled ? 'rgba(26,26,26,.98)' : 'linear-gradient(180deg,rgba(26,26,26,.95) 0%,transparent 100%)';
    this.nav.style.backdropFilter = scrolled ? 'blur(20px)' : 'blur(10px)';
    this.nav.style.boxShadow      = scrolled ? '0 2px 20px rgba(0,0,0,.3)' : 'none';
  }
}

/* ============================================
   HERO
   ============================================ */
class Hero {
  constructor() {
    this.btnPrimary   = $('.btn-primary');
    this.btnSecondary = $('.btn-secondary');
    this.indicator    = $('.scroll-indicator');
    this.image        = $('.hero-image');
    this.content      = $('.hero-content');
    this.parallax     = !Utils.isMobile() && innerWidth > 768;
    this.init();
  }

  init() {
    this.btnPrimary?.addEventListener('click',   () => this.#nav('#collection'));
    this.btnSecondary?.addEventListener('click', () => this.#nav('#contact'));

    if (this.indicator) {
      this.indicator.style.cursor = 'pointer';
      this.indicator.addEventListener('click', () => scrollBy({ top: innerHeight * .9, behavior: 'smooth' }));
    }

    if (Utils.isTouch()) this.#addTouchFeedback();
    if (this.parallax) window.addEventListener('scroll', Utils.throttle(() => this.#handleParallax(), 16), { passive: true });

    window.addEventListener('orientationchange', () => {
      setTimeout(() => { this.parallax = !Utils.isMobile() && innerWidth > 768; }, 300);
    });

    this.#addRipple();
  }

  #nav(target) {
    const btn = target === '#collection' ? this.btnPrimary : this.btnSecondary;
    btn.style.opacity = '.7';
    setTimeout(() => { btn.style.opacity = ''; Utils.smoothScrollTo(target); }, 300);
  }

  #handleParallax() {
    if (scrollY >= innerHeight) return;
    this.image?.style.setProperty('transform', `translateY(${scrollY * .3}px)`);
    if (this.content && scrollY < 500)
      this.content.style.opacity = Math.max(1 - scrollY / 500, 0);
  }

  #addTouchFeedback() {
    [this.btnPrimary, this.btnSecondary].forEach(btn => {
      if (!btn) return;
      btn.addEventListener('touchstart', () => btn.style.transform = 'scale(.98)', { passive: true });
      btn.addEventListener('touchend',   () => btn.style.transform = '',           { passive: true });
    });
  }

  #addRipple() {
    $$('.btn-primary,.btn-secondary').forEach(btn => {
      btn.addEventListener('click', function(e) {
        this.querySelector('.ripple')?.remove();
        const { left, top } = this.getBoundingClientRect();
        const r = document.createElement('span');
        r.className = 'ripple';
        r.style.cssText = `position:absolute;left:${e.clientX-left}px;top:${e.clientY-top}px;width:0;height:0;border-radius:50%;background:rgba(255,255,255,.5);transform:translate(-50%,-50%);pointer-events:none`;
        this.appendChild(r);
        r.animate([{ width:'0',height:'0',opacity:1 },{ width:'300px',height:'300px',opacity:0 }],
          { duration:600, easing:'ease-out' }).onfinish = () => r.remove();
      });
    });
  }
}

/* ============================================
   FORM — APPOINTMENT
   ============================================ */
class AppointmentForm {
  constructor() {
    this.form       = $('#appointmentForm');
    this.wrapper    = $('.rendezvous-form');
    this.success    = $('#formSuccess');
    this.init();
  }

  init() {
    if (!this.form) return;

    // Min date = today
    const dateInput = $('#date');
    if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];

    this.form.addEventListener('submit', e => this.#submit(e));
    $('#newAppointment')?.addEventListener('click', () => this.#reset());
    this.#setupValidation();
  }

  #setupValidation() {
    $$('input,select,textarea', this.form).forEach(el => {
      el.addEventListener('focus', () => el.style.borderColor = 'var(--gold)');
      el.addEventListener('blur',  () => {
        el.style.borderColor = el.required && !el.value.trim()
          ? 'rgba(255,100,100,.5)'
          : 'rgba(197,160,89,.2)';
      });
    });
  }

  async #submit(e) {
    e.preventDefault();
    const btn  = $('.form-submit', this.form);
    const text = $('.submit-text', btn);
    const orig = text.textContent;

    text.textContent = 'Envoi en cours…';
    btn.disabled = true;
    btn.style.opacity = '.7';

    try {
      await new Promise(r => setTimeout(r, 1500));
      this.wrapper.style.display = 'none';
      this.success.removeAttribute('hidden');
      setTimeout(() => this.success.scrollIntoView({ behavior:'smooth', block:'center' }), 100);
    } catch {
      alert('Error al enviar. Inténtelo de nuevo.');
      text.textContent = orig;
      btn.disabled = false;
      btn.style.opacity = '1';
    }
  }

  #reset() {
    this.form.reset();
    this.success.setAttribute('hidden', '');
    this.wrapper.style.display = 'flex';
    const btn  = $('.form-submit', this.form);
    const text = $('.submit-text', btn);
    text.textContent = 'Réserver Rendez-vous';
    btn.disabled = false;
    btn.style.opacity = '1';
    setTimeout(() => this.form.scrollIntoView({ behavior:'smooth', block:'start' }), 100);
  }
}

/* ============================================
   FORM — NEWSLETTER
   ============================================ */
class Newsletter {
  constructor() {
    this.form = $('#newsletterForm');
    this.form?.addEventListener('submit', e => this.#submit(e));
  }

  async #submit(e) {
    e.preventDefault();
    const btn  = $('.newsletter-submit', this.form);
    const text = $('.newsletter-submit-text', btn);
    const orig = text.textContent;

    text.textContent = 'Envoi…';
    btn.disabled = true;
    btn.style.opacity = '.7';

    const ok = await new Promise(r => setTimeout(() => r(true), 1500)).catch(() => false);

    if (ok) {
      text.textContent = 'Inscrit! ✓';
      btn.style.background = '#4CAF50';
      this.form.reset();
    } else {
      text.textContent = 'Erreur';
      btn.style.background = '#f44336';
    }

    setTimeout(() => {
      text.textContent = orig;
      btn.disabled = false;
      btn.style.opacity = btn.style.background = '';
    }, 3000);
  }
}

/* ============================================
   GALLERY
   ============================================ */
class Gallery {
  constructor() {
    this.items = $$('.galerie-item:not(.galerie-item-cta)');
    this.init();
  }

  init() {
    this.items.forEach(item => {
      item.style.cursor = 'pointer';
      item.setAttribute('tabindex', '0');
      item.setAttribute('role', 'button');
      item.addEventListener('click',   () => this.#flash(item));
      item.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), this.#flash(item)));
    });
  }

  #flash(item) {
    item.style.transform = 'scale(1.02)';
    setTimeout(() => item.style.transform = '', 300);
  }
}

/* ============================================
   ACCESSIBILITY
   ============================================ */
class A11y {
  constructor() {
    this.#skipLink();
    this.#keyboardClass();
    this.#reducedMotion();
    this.#announce('Página de Maison Éclat cargada correctamente');
  }

  #skipLink() {
    const link = $('.skip-link');
    link?.addEventListener('click', e => {
      e.preventDefault();
      const target = $(link.getAttribute('href'));
      if (!target) return;
      target.setAttribute('tabindex', '-1');
      target.focus();
      target.scrollIntoView({ behavior:'smooth', block:'start' });
    });
  }

  #keyboardClass() {
    let kb = false;
    document.addEventListener('keydown',    e => { if (e.key === 'Tab' && !kb) { kb = true;  document.body.classList.add('keyboard-nav'); } });
    document.addEventListener('mousedown',  ()  => { if (kb) { kb = false; document.body.classList.remove('keyboard-nav'); } });
    document.addEventListener('touchstart', ()  => { if (kb) { kb = false; document.body.classList.remove('keyboard-nav'); } }, { passive:true });
  }

  #reducedMotion() {
    const mq = matchMedia('(prefers-reduced-motion:reduce)');
    document.body.classList.toggle('reduce-motion', mq.matches);
    mq.addEventListener('change', e => document.body.classList.toggle('reduce-motion', e.matches));
  }

  #announce(msg) {
    const el = document.createElement('div');
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-atomic', 'true');
    el.className = 'visually-hidden';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2000);
  }
}

/* ============================================
   TOUCH ENHANCER
   ============================================ */
class Touch {
  constructor() {
    if (!Utils.isTouch()) return;
    document.body.classList.add('touch-device');
    this.#minTargets();
    this.#feedback();
    this.#noDoubleTap();
  }

  #minTargets() {
    $$('a,button,[role="button"]').forEach(el => {
      const { width, height } = el.getBoundingClientRect();
      if (width < 44 || height < 44) Object.assign(el.style, { minWidth:'44px', minHeight:'44px', display:'inline-flex', alignItems:'center', justifyContent:'center' });
    });
  }

  #feedback() {
    $$('a:not(.menu-link),button:not(.btn-primary):not(.btn-secondary)').forEach(el => {
      el.addEventListener('touchstart', () => el.style.opacity = '.7', { passive:true });
      el.addEventListener('touchend',   () => setTimeout(() => el.style.opacity = '', 150), { passive:true });
    });
  }

  #noDoubleTap() {
    $$('button,a').forEach(el => {
      el.addEventListener('touchend', e => { e.preventDefault(); el.click(); }, { passive:false });
    });
  }
}

/* ============================================
   BOOT
   ============================================ */
function boot() {
  new Navigation();
  new Hero();
  new AppointmentForm();
  new Newsletter();
  new Gallery();
  new A11y();
  new Touch();

  // Preload hero image hint
  const hero = $('.hero-image');
  if (hero?.src) {
    const link = document.createElement('link');
    Object.assign(link, { rel:'preload', as:'image', href:hero.src });
    document.head.appendChild(link);
  }

  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    console.log('%c 🎨 Maison Éclat v3.0 ', 'background:#C5A059;color:#1A1A1A;padding:8px 16px;font-weight:bold');
    window.MaisonEclat = { utils: Utils };
  }
}

document.readyState === 'loading'
  ? document.addEventListener('DOMContentLoaded', boot)
  : boot();