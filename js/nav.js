/* Island nav: скрытие при скролле вниз, мобильное меню, активный пункт */
(function () {
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const menu = document.getElementById('menu');
  const sticky = document.getElementById('sticky');
  if (!nav) return;

  /* --- скрытие навбара --------------------------------- */
  let last = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const down = y > last && y > 240;
    nav.classList.toggle('is-hidden', down && !menu.classList.contains('is-open'));
    if (sticky) {
      const visible = y > 900 && !isFooterVisible();
      sticky.hidden = false;
      sticky.inert = !visible;
      sticky.classList.toggle('is-in', visible);
    }
    last = y;
    ticking = false;
  }

  function isFooterVisible() {
    const f = document.getElementById('booking');
    if (!f) return false;
    return f.getBoundingClientRect().top < window.innerHeight * 0.9;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* --- мобильное меню ---------------------------------- */
  let closeTimer;
  function setMenu(open) {
    clearTimeout(closeTimer);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('is-locked', open);
    document.querySelectorAll('main, footer, #sticky, .tool-button').forEach((el) => { el.inert = open; });
    if (open) window.lenis?.stop();
    else window.lenis?.start();
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => {
        if (burger.getAttribute('aria-expanded') === 'true') menu.classList.add('is-open');
      });
    } else {
      menu.classList.remove('is-open');
      onScroll();
      burger.focus({ preventScroll: true });
      closeTimer = setTimeout(() => { menu.hidden = true; }, 460);
    }
  }

  burger?.addEventListener('click', () => {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  menu?.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
    if (e.key !== 'Tab' || burger.getAttribute('aria-expanded') !== 'true') return;
    const links = Array.from(menu.querySelectorAll('a'));
    const lastLink = links[links.length - 1];
    if (e.shiftKey && document.activeElement === burger) {
      e.preventDefault(); lastLink.focus();
    } else if (!e.shiftKey && document.activeElement === lastLink) {
      e.preventDefault(); burger.focus();
    }
  });

  /* --- активный пункт ---------------------------------- */
  const links = Array.from(document.querySelectorAll('.nav__links a'));
  const targets = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if (targets.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute('href') === '#' + entry.target.id;
          if (on) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => spy.observe(t));
  }
})();
