// Project page: theme (shared with the homepage), the schematic, BibTeX copy, section highlight.
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelector('.theme')?.addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    try { localStorage.setItem('nl-theme', t); } catch (e) {}
  });

  // the schematic draws itself the first time it scrolls into view
  document.querySelectorAll('.fig[data-fig]').forEach((el) => {
    if (!window.FIGS) return;
    el.innerHTML = window.FIGS(el.dataset.fig);
    if (still || !('IntersectionObserver' in window)) return;
    el.classList.add('wait');
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      el.classList.remove('wait');
      el.classList.add('build');
    }, { threshold: 0.35 });
    io.observe(el);
  });

  document.querySelectorAll('.copy').forEach((b) => b.addEventListener('click', async () => {
    const code = b.parentElement.querySelector('code').textContent;
    try { await navigator.clipboard.writeText(code); } catch (e) {
      const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('code'));
      const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand('copy'); s.removeAllRanges();
    }
    b.textContent = 'Copied'; b.classList.add('done');
    setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1600);
  }));

  // top bar: hairline once scrolled; mark the section in view
  const bar = document.querySelector('.bar');
  const onScroll = () => bar.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const links = [...document.querySelectorAll('.toc a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + e.target.id)));
    }), { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach((s) => io.observe(s));
  }
})();
