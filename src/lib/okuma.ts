let temizlikKontrol: AbortController | null = null;

function dinamikSinyal(): AbortSignal {
  if (!temizlikKontrol) {
    temizlikKontrol = new AbortController();
  }
  return temizlikKontrol.signal;
}

const w = typeof window !== 'undefined' ? (window as Window & { __atolyeOkumaSwap?: boolean }) : null;
if (w && !w.__atolyeOkumaSwap) {
  w.__atolyeOkumaSwap = true;
  document.addEventListener('astro:before-swap', () => {
    temizlikKontrol?.abort();
    temizlikKontrol = null;
  });
}

function panoyaKopyala(metin: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(metin)
      .then(() => true)
      .catch(() => false);
  }
  try {
    const alan = document.createElement('textarea');
    alan.value = metin;
    alan.setAttribute('readonly', '');
    alan.style.position = 'fixed';
    alan.style.opacity = '0';
    document.body.appendChild(alan);
    alan.select();
    const ok = document.execCommand('copy');
    alan.remove();
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

function svgIkonOlustur(tur: 'kopyala' | 'onay'): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '13');
  svg.setAttribute('height', '13');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  if (tur === 'kopyala') {
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('x', '9');
    rect.setAttribute('y', '9');
    rect.setAttribute('width', '13');
    rect.setAttribute('height', '13');
    rect.setAttribute('rx', '2');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1');
    svg.append(rect, path);
  } else {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M20 6 9 17l-5-5');
    svg.append(path);
  }
  return svg;
}

function dugmeIcerikYaz(dugme: HTMLButtonElement, ikon: 'kopyala' | 'onay', metin: string): void {
  dugme.replaceChildren(svgIkonOlustur(ikon), document.createTextNode(metin));
}

export function kodKopyalamaKur(): void {
  const bloklar = document.querySelectorAll<HTMLPreElement>('.prose pre.astro-code');
  bloklar.forEach((pre) => {
    if (pre.parentElement?.classList.contains('kod-kapsayici')) return;
    const kapsayici = document.createElement('div');
    kapsayici.className = 'kod-kapsayici';

    const ust = document.createElement('div');
    ust.className = 'kod-ust';

    const dil = document.createElement('span');
    dil.className = 'kod-dil';
    dil.textContent = pre.dataset.language || 'kod';

    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.className = 'kod-kopyala';
    dugmeIcerikYaz(dugme, 'kopyala', 'Kopyala');
    dugme.setAttribute('aria-label', 'Kodu panoya kopyala');

    let zamanlayici: number | undefined;
    dugme.addEventListener('click', async () => {
      const kod = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      const ok = await panoyaKopyala(kod);
      dugmeIcerikYaz(dugme, ok ? 'onay' : 'kopyala', ok ? 'Kopyalandı' : 'Kopyalanamadı');
      dugme.dataset.durum = ok ? 'tamam' : 'hata';
      window.clearTimeout(zamanlayici);
      zamanlayici = window.setTimeout(() => {
        dugmeIcerikYaz(dugme, 'kopyala', 'Kopyala');
        delete dugme.dataset.durum;
      }, 1800);
    });

    ust.append(dil, dugme);
    pre.parentNode?.insertBefore(kapsayici, pre);
    kapsayici.append(ust, pre);
  });
}

export function baslikBaglariKur(): void {
  const basliklar = document.querySelectorAll<HTMLHeadingElement>('.prose h2[id], .prose h3[id]');
  basliklar.forEach((h) => {
    if (h.querySelector('.baslik-bag')) return;
    const bag = document.createElement('a');
    bag.className = 'baslik-bag';
    bag.href = `#${h.id}`;
    bag.textContent = '#';
    bag.setAttribute('aria-label', `${h.textContent?.trim() ?? 'Bölüm'} bağlantısı`);
    bag.addEventListener('click', (e) => {
      e.preventDefault();
      const hedefUrl = `${window.location.origin}${window.location.pathname}#${h.id}`;
      window.history.replaceState(null, '', `#${h.id}`);
      h.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
      void panoyaKopyala(hedefUrl);
    });
    h.appendChild(bag);
  });
}

export function okumaCubuguKur(): void {
  const cubuk = document.getElementById('okuma-cubugu');
  const yazi = document.querySelector<HTMLElement>('article.yazi');
  if (!cubuk || !yazi) return;

  const signal = dinamikSinyal();
  let bekliyor = false;
  const guncelle = () => {
    bekliyor = false;
    const dikdortgen = yazi.getBoundingClientRect();
    const toplam = Math.max(1, yazi.offsetHeight - window.innerHeight * 0.65);
    const ilerleme = Math.min(1, Math.max(0, -dikdortgen.top / toplam));
    cubuk.style.transform = `scaleX(${ilerleme.toFixed(4)})`;
  };

  const planla = () => {
    if (bekliyor) return;
    bekliyor = true;
    window.requestAnimationFrame(guncelle);
  };

  window.addEventListener('scroll', planla, { passive: true, signal });
  window.addEventListener('resize', planla, { passive: true, signal });
  guncelle();
}

export function yukariCikKur(): void {
  const dugme = document.getElementById('yukari-cik') as HTMLButtonElement | null;
  if (!dugme) return;

  const signal = dinamikSinyal();
  const guncelle = () => {
    dugme.hidden = window.scrollY <= 600;
  };

  if (!dugme.dataset.bagli) {
    dugme.dataset.bagli = '1';
    dugme.addEventListener('click', () => {
      const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: azHareket ? 'auto' : 'smooth' });
    });
  }

  window.addEventListener('scroll', guncelle, { passive: true, signal });
  guncelle();
}

export function paylasKopyalaKur(): void {
  const dugme = document.querySelector<HTMLButtonElement>('.paylas-kopyala');
  if (!dugme || dugme.dataset.bagli) return;
  dugme.dataset.bagli = '1';

  const etiketSpan = dugme.querySelector('span');
  const varsayilan = etiketSpan?.textContent ?? 'Bağlantıyı kopyala';
  let zamanlayici: number | undefined;

  dugme.addEventListener('click', async () => {
    const hedef = dugme.dataset.url || window.location.href;
    const ok = await panoyaKopyala(hedef);
    if (etiketSpan) etiketSpan.textContent = ok ? 'Bağlantı kopyalandı' : 'Kopyalanamadı';
    window.clearTimeout(zamanlayici);
    zamanlayici = window.setTimeout(() => {
      if (etiketSpan) etiketSpan.textContent = varsayilan;
    }, 2000);
  });
}

export function okumaKur(): void {
  kodKopyalamaKur();
  baslikBaglariKur();
  okumaCubuguKur();
  yukariCikKur();
  paylasKopyalaKur();
}
