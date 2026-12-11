// The project pages share the homepage's theme preference.
(() => {
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  theme.addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = t;
    theme.setAttribute('aria-pressed', t === 'dark');
    try { localStorage.setItem('nl-theme', t); } catch (e) {}
  });

  const diagram = document.querySelector('.fig');
  const dialog = document.querySelector('dialog');
  const canvas = dialog.querySelector('.canvas');
  diagram.innerHTML = window.FIGS(diagram.dataset.fig);
  dialog.querySelector('p').textContent = document.querySelector('.glance figcaption').textContent;
  document.querySelector('.zoom').addEventListener('click', () => {
    canvas.replaceChildren(diagram.firstElementChild.cloneNode(true));
    dialog.showModal();
    canvas.scrollLeft = 0;
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => canvas.replaceChildren());

  const copy = document.querySelector('.copy');
  const code = document.querySelector('.bib code');
  let reset;
  copy.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(code.textContent);
      copied = true;
    } catch {
      const selection = getSelection();
      selection.selectAllChildren(code);
      try { copied = document.execCommand('copy'); } catch {}
      if (copied) selection.removeAllRanges();
    }
    copy.textContent = copied ? 'Copied' : 'Text selected';
    copy.classList.toggle('done', copied);
    clearTimeout(reset);
    reset = setTimeout(() => { copy.textContent = 'Copy'; copy.classList.remove('done'); }, 1800);
  });

  const nav = [...document.querySelectorAll('.toc a')];
  const sections = nav.map(a => document.querySelector(a.hash));
  let active;
  function highlight() {
    const bottom = scrollY + innerHeight >= root.scrollHeight - 2;
    const i = bottom ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= 110);
    if (i === active) return;
    nav[active]?.removeAttribute('aria-current');
    nav[i]?.setAttribute('aria-current', 'location');
    active = i;
  }
  addEventListener('scroll', highlight, { passive: true });
  addEventListener('resize', highlight);
  highlight();
})();
