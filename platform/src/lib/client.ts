// Site-wide behaviour: theme, search, copy buttons, menu.
export {};
const root = document.documentElement;
document.querySelector('[data-theme-toggle]')!.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
});

// code blocks in notes come from markdown, so their copy button is added here
for (const pre of document.querySelectorAll('.md pre[data-language="cpp"]')) {
  const wrap = document.createElement('div');
  wrap.className = 'code';
  pre.replaceWith(wrap);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'copy';
  b.dataset.copy = '';
  b.textContent = 'Copy';
  wrap.append(b, pre);
}

document.addEventListener('click', async (e) => {
  const el = e.target as HTMLElement;
  const copy = el.closest<HTMLButtonElement>('[data-copy]');
  if (copy) {
    try {
      await navigator.clipboard.writeText(copy.parentElement!.querySelector('pre')!.innerText);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Copy failed';
    }
    setTimeout(() => (copy.textContent = 'Copy'), 1500);
  }
  const menu = document.querySelector<HTMLDetailsElement>('.menu[open]');
  if (menu && !menu.contains(el)) menu.open = false;
});

type Hit = { t: string; m: string; u: string; k: string };
const dialog = document.querySelector<HTMLDialogElement>('dialog.search')!;
const box = dialog.querySelector('input')!;
const list = dialog.querySelector('.hits')!;
const opener = document.querySelector<HTMLElement>('[data-find]')!;
let index: Hit[] | undefined;
let sel = 0;

function render() {
  const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
  const score = (h: Hit) => {
    const t = h.t.toLowerCase();
    const all = `${t} ${h.m.toLowerCase()} ${h.k}`;
    if (!words.every((w) => all.includes(w))) return -1;
    return words.reduce((s, w) => s + (t.startsWith(w) ? 3 : t.includes(w) ? 2 : 0), 0);
  };
  const hits = (index ?? []).map((h) => ({ h, s: score(h) })).filter((x) => x.s >= 0).sort((a, b) => b.s - a.s).slice(0, 30);
  sel = 0;
  list.replaceChildren(
    ...hits.map(({ h }, i) => {
      const a = document.createElement('a');
      a.href = h.u;
      a.setAttribute('role', 'listitem');
      a.classList.toggle('on', i === 0);
      const b = document.createElement('b');
      b.textContent = h.t;
      const s = document.createElement('span');
      s.textContent = h.m;
      a.append(b, s);
      return a;
    }),
  );
  if (!hits.length) {
    const p = document.createElement('p');
    p.textContent = index ? 'Nothing matches. Try fewer or shorter words.' : 'Loading…';
    list.replaceChildren(p);
  }
}

async function open() {
  dialog.showModal();
  box.select();
  render();
  if (index) return;
  try {
    index = await (await fetch(opener.dataset.index!)).json();
    render();
  } catch {
    list.textContent = 'The search index could not be loaded. Check your connection and reopen search.';
  }
}
opener.addEventListener('click', open);
box.addEventListener('input', render);
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());
dialog.addEventListener('keydown', (e) => {
  const links = [...list.querySelectorAll('a')];
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    links[sel]?.classList.remove('on');
    sel = Math.max(0, Math.min(links.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
    links[sel]?.classList.add('on');
    links[sel]?.scrollIntoView({ block: 'nearest' });
  }
  if (e.key === 'Enter' && document.activeElement === box) links[sel]?.click();
});
document.addEventListener('keydown', (e) => {
  const typing = (e.target as HTMLElement).closest('input, textarea, select');
  if ((e.key === '/' && !typing) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault();
    if (!dialog.open) open();
  }
});
