import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const yazilar = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/yazilar' }),
  schema: z.object({
    baslik: z.string(),
    ozet: z.string(),
    tarih: z.coerce.date(),
    guncelleme: z.coerce.date().optional(),
    kategori: z.enum(['yapay-zeka', 'quant', 'degerleme', 'teknoloji']),
    etiketler: z.array(z.string()).default([]),
    proje: z.string().optional(),
    gorsel: z.string().optional(),
    onecikan: z.boolean().default(false),
    taslak: z.boolean().default(false),
  }),
});

const projeler = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projeler' }),
  schema: z.object({
    ad: z.string(),
    ozet: z.string(),
    durum: z.enum(['aktif', 'deneysel', 'tamamlandi']).default('aktif'),
    teknolojiler: z.array(z.string()).default([]),
    repo: z.string().url().optional(),
    demo: z.string().url().optional(),
    sira: z.number().default(100),
    taslak: z.boolean().default(false),
  }),
});

export const collections = { yazilar, projeler };
