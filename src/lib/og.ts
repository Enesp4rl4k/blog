import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import satori, { type Font } from 'satori';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import { SITE } from '../site';

const require = createRequire(import.meta.url);

let hazirPromise: Promise<Font[]> | null = null;

async function kaynaklariYukle(): Promise<Font[]> {
  if (!hazirPromise) {
    hazirPromise = (async () => {
      const wasmYolu = require.resolve('@resvg/resvg-wasm/index_bg.wasm');
      const wasmBaytlari = await readFile(wasmYolu);
      await initWasm(wasmBaytlari);

      const sansKok = join(dirname(require.resolve('@fontsource/ibm-plex-sans/package.json')), 'files');
      const monoKok = join(dirname(require.resolve('@fontsource/ibm-plex-mono/package.json')), 'files');

      const [sans400, sans400Ext, sans600, sans600Ext, mono500, mono500Ext] = await Promise.all([
        readFile(join(sansKok, 'ibm-plex-sans-latin-400-normal.woff')),
        readFile(join(sansKok, 'ibm-plex-sans-latin-ext-400-normal.woff')),
        readFile(join(sansKok, 'ibm-plex-sans-latin-600-normal.woff')),
        readFile(join(sansKok, 'ibm-plex-sans-latin-ext-600-normal.woff')),
        readFile(join(monoKok, 'ibm-plex-mono-latin-500-normal.woff')),
        readFile(join(monoKok, 'ibm-plex-mono-latin-ext-500-normal.woff')),
      ]);

      return [
        { name: 'PlexSans', data: sans400, weight: 400, style: 'normal' },
        { name: 'PlexSansExt', data: sans400Ext, weight: 400, style: 'normal' },
        { name: 'PlexSans', data: sans600, weight: 600, style: 'normal' },
        { name: 'PlexSansExt', data: sans600Ext, weight: 600, style: 'normal' },
        { name: 'PlexMono', data: mono500, weight: 500, style: 'normal' },
        { name: 'PlexMonoExt', data: mono500Ext, weight: 500, style: 'normal' },
      ];
    })();
  }
  return hazirPromise;
}

interface SatoriDugum {
  type: string;
  props: Record<string, unknown>;
}

function el(type: string, style: Record<string, unknown>, children?: unknown): SatoriDugum {
  return { type, props: { style, children } };
}

function kirp(metin: string, sinir: number): string {
  const temiz = metin.replace(/\s+/g, ' ').trim();
  if (temiz.length <= sinir) return temiz;
  return `${temiz.slice(0, sinir - 1).trimEnd()}…`;
}

export interface OgKartVerisi {
  baslik: string;
  ozet: string;
  ustEtiket: string;
  altBilgi: string;
}

export async function ogKartUret(veri: OgKartVerisi): Promise<Uint8Array> {
  const fonts = await kaynaklariYukle();
  const baslik = kirp(veri.baslik, 110);
  const ozet = kirp(veri.ozet, 165);
  const punto = baslik.length > 78 ? 44 : baslik.length > 52 ? 52 : 60;

  const vdom = el(
    'div',
    {
      display: 'flex',
      flexDirection: 'column',
      width: '1200px',
      height: '630px',
      backgroundColor: '#f7f5f0',
      color: '#141413',
      fontFamily: 'PlexSans, PlexSansExt',
    },
    [
      el('div', {
        display: 'flex',
        width: '1200px',
        height: '10px',
        backgroundColor: '#0d6b58',
      }),
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexGrow: 1,
          padding: '54px 72px 52px',
        },
        [
          // Üst şerit: marka + kategori hapı
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            },
            [
              el(
                'div',
                {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                },
                [
                  el(
                    'div',
                    {
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      backgroundColor: '#0d6b58',
                      color: '#ffffff',
                      fontSize: '24px',
                      fontWeight: 600,
                    },
                    'A',
                  ),
                  el(
                    'span',
                    {
                      fontFamily: 'PlexMono, PlexMonoExt',
                      fontSize: '20px',
                      fontWeight: 500,
                      letterSpacing: '0.06em',
                      color: '#52504a',
                    },
                    SITE.ad.toUpperCase(),
                  ),
                ],
              ),
              el(
                'div',
                {
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 18px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(13, 107, 88, 0.1)',
                  border: '1.5px solid rgba(13, 107, 88, 0.28)',
                  fontFamily: 'PlexMono, PlexMonoExt',
                  fontSize: '18px',
                  fontWeight: 500,
                  color: '#0d6b58',
                },
                veri.ustEtiket.toUpperCase(),
              ),
            ],
          ),

          // Orta blok: başlık ve özet
          el(
            'div',
            {
              display: 'flex',
              flexDirection: 'column',
              gap: '22px',
            },
            [
              el(
                'div',
                {
                  display: 'flex',
                  fontSize: `${punto}px`,
                  fontWeight: 600,
                  lineHeight: 1.14,
                  letterSpacing: '-0.02em',
                  color: '#141413',
                },
                baslik,
              ),
              el(
                'div',
                {
                  display: 'flex',
                  fontSize: '25px',
                  fontWeight: 400,
                  lineHeight: 1.45,
                  color: '#52504a',
                },
                ozet,
              ),
            ],
          ),

          // Alt şerit: yazar + meta
          el(
            'div',
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: '24px',
              borderTop: '1.5px solid rgba(20, 20, 19, 0.14)',
            },
            [
              el(
                'span',
                {
                  fontSize: '22px',
                  fontWeight: 600,
                  color: '#141413',
                },
                SITE.yazar || SITE.ad,
              ),
              el(
                'span',
                {
                  fontFamily: 'PlexMono, PlexMonoExt',
                  fontSize: '18px',
                  fontWeight: 500,
                  color: '#52504a',
                },
                veri.altBilgi,
              ),
            ],
          ),
        ],
      ),
    ],
  );

  const svg = await satori(vdom as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });
  return resvg.render().asPng();
}
