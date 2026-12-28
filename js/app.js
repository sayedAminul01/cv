'use strict';

/* ── tiny helpers ─────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const ready = fn => document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn);

const Nav = (() => {
  const wrap  = $('#navWrap');
  const ham   = $('#hamburger');
  const mob   = $('#menu');
  let sections = [];

  const onScroll = () => {
    wrap?.classList.toggle('scrolled', window.scrollY > 16);
    spy();
  };

  const spy = () => {
    const mid = window.scrollY + window.innerHeight / 3;
    let cur = '';
    sections.forEach(s => { if (s.offsetTop <= mid) cur = s.id; });
    $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.s === cur));
  };

  const toggleMob = () => {
    const open = mob.classList.toggle('open');
    ham.setAttribute('aria-expanded', String(open));
  };

  const closeMob = () => {
    ham?.setAttribute('aria-expanded', 'false');
    mob?.classList.remove('open');
  };

  const init = () => {
    sections = $$('section[id]');
    let raf = false;
    window.addEventListener('scroll', () => {
      if (!raf) { requestAnimationFrame(() => { onScroll(); raf = false; }); raf = true; }
    }, { passive: true });
    ham?.addEventListener('click', toggleMob);
    $$('.nav-link').forEach(l => l.addEventListener('click', closeMob));
    document.addEventListener('click', e => {
      if (mob?.classList.contains('open') && !mob.contains(e.target) && !ham?.contains(e.target)) closeMob();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMob(); });
    onScroll();
  };

  return { init };
})();

const Typist = (() => {
  const words = ['business websites', 'web applications', 'Android & iOS apps', 'APIs and backends', 'fast, secure hosting'];
  let wi = 0, ci = 0, del = false;
  const tick = el => {
    const w = words[wi];
    el.textContent = del ? w.slice(0, --ci) : w.slice(0, ++ci);
    let t = del ? 32 : 65;
    if (!del && ci === w.length) { del = true; t = 2000; }
    else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; t = 380; }
    setTimeout(() => tick(el), t);
  };
  const init = () => {
    const el = $('#typist');
    if (el && !matchMedia('(prefers-reduced-motion: reduce)').matches) tick(el);
  };
  return { init };
})();

const ContactForm = (() => {
  const WA_NUMBER = '919365489154'; // country code + number, no +

  const fields = [
    {
      inp: 'fName',    err: 'errName',
      validate: v => v.trim().length >= 2 ? '' : 'Please enter your full name (min 2 characters).'
    },
    {
      inp: 'fEmail',   err: 'errEmail',
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'
    },
    {
      inp: 'fSubject', err: 'errSubject',
      validate: v => v.trim().length >= 3 ? '' : 'Please enter a subject (min 3 characters).'
    },
    {
      inp: 'fMsg',     err: 'errMsg',
      validate: v => v.trim().length >= 10 ? '' : 'Please write a message (min 10 characters).'
    },
  ];

  const validate = ({ inp, err, validate }) => {
    const el = document.getElementById(inp);
    const em = document.getElementById(err);
    if (!el || !em) return true;
    const msg = validate(el.value);
    em.textContent = msg;
    el.classList.toggle('err', !!msg);
    return !msg;
  };

  const validateAll = () => fields.reduce((ok, f) => validate(f) && ok, true);

  const init = () => {
    const form = $('#contactForm');
    if (!form) return;

    // Live validation on blur
    fields.forEach(f => {
      const el = document.getElementById(f.inp);
      el?.addEventListener('blur', () => validate(f));
      el?.addEventListener('input', () => { if (el.classList.contains('err')) validate(f); });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateAll()) return;

      // Collect values
      const name    = document.getElementById('fName').value.trim();
      const email   = document.getElementById('fEmail').value.trim();
      const subject = document.getElementById('fSubject').value.trim();
      const message = document.getElementById('fMsg').value.trim();

      // Build pre-filled WhatsApp message
      const text = [
        `👋 Hello Sayed Aminul,`,
        ``,
        `I found your portfolio and would like to get in touch.`,
        ``,
        `*Name:* ${name}`,
        `*Email:* ${email}`,
        `*Subject:* ${subject}`,
        ``,
        `*Message:*`,
        message,
        ``,
        `Looking forward to hearing from you.`
      ].join('\n');

      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  };

  return { init };
})();

/* ============================================================
   8. BACK TO TOP
============================================================ */
const BTT = (() => {
  const init = () => {
    const btn = $('#btt');
    if (!btn) return;
    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 380), { passive: true });
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  };
  return { init };
})();

/* ============================================================
   9. FOOTER YEAR
============================================================ */
const FooterYear = (() => {
  const init = () => { const el = $('#fyear'); if (el) el.textContent = new Date().getFullYear(); };
  return { init };
})();

ready(() => {
  Nav.init();
  Typist.init();
  ContactForm.init();
  BTT.init();
  FooterYear.init();
});
