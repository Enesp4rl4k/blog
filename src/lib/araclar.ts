const EULER_GAMMA = 0.5772156649015329;

/** Standart normal birikimli dağılım fonksiyonu (Abramowitz & Stegun). */
export function normCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * ax);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  const erf = 1 - poly * Math.exp(-ax * ax);
  return 0.5 * (1 + sign * erf);
}

/** Standart normal ters birikimli dağılım (Acklam yaklaşımı). */
export function normInv(p: number): number {
  const clamped = Math.min(1 - 1e-12, Math.max(1e-12, p));
  const a = [
    -3.969683028665376e1, 2.209460984245205e2, -2.759285104469687e2, 1.38357751867269e2,
    -3.066479806614716e1, 2.506628277459239,
  ];
  const b = [
    -5.447609879822406e1, 1.615858368580409e2, -1.556989798598866e2, 6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3, -3.223964580411365e-1, -2.400758277161838, -2.549732539343734,
    4.374664141464968, 2.938163982698783,
  ];
  const d = [
    7.784695709041462e-3, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  if (clamped < pLow) {
    const q = Math.sqrt(-2 * Math.log(clamped));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (clamped <= pHigh) {
    const q = clamped - 0.5;
    const r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  }
  const q = Math.sqrt(-2 * Math.log(1 - clamped));
  return -(
    (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
    ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  );
}

export interface DsrGirdi {
  denemeSayisi: number;
  gozlemSayisi: number;
  yillikSharpe: number;
  carpiklik: number;
  basiklik: number;
}

export interface DsrSonuc {
  dsrYuzde: number;
  yillikEsik: number;
  donemlikSr: number;
  sr0: number;
  durum: 'guclu' | 'sinirda' | 'zayif';
}

export function hesaplaDsr(g: DsrGirdi): DsrSonuc {
  const n = Math.max(1, Math.round(g.denemeSayisi));
  const t = Math.max(10, Math.round(g.gozlemSayisi));
  const sr = g.yillikSharpe / Math.sqrt(252);
  const sharpeStd = Math.sqrt(1 / (t - 1));
  const sr0 =
    n < 2
      ? 0
      : sharpeStd *
        ((1 - EULER_GAMMA) * normInv(1 - 1 / n) + EULER_GAMMA * normInv(1 - 1 / (n * Math.E)));

  const paydaVar = Math.max(1e-6, 1 - g.carpiklik * sr + ((g.basiklik - 1) / 4) * sr * sr);
  const z = ((sr - sr0) * Math.sqrt(t - 1)) / Math.sqrt(paydaVar);
  const dsrYuzde = normCdf(z) * 100;
  const yillikEsik = sr0 * Math.sqrt(252);

  const durum: DsrSonuc['durum'] =
    dsrYuzde >= 95 ? 'guclu' : dsrYuzde >= 80 ? 'sinirda' : 'zayif';

  return { dsrYuzde, yillikEsik, donemlikSr: sr, sr0, durum };
}

export interface DcfGirdi {
  ilkSna: number;
  buyumeYuzde: number;
  iskontoYuzde: number;
  ucBuyumeYuzde: number;
  yilSayisi: number;
}

export interface DcfHucre {
  rYuzde: number;
  gYuzde: number;
  deger: number | null;
  merkez: boolean;
}

export interface DcfSonuc {
  toplamDeger: number;
  acikDonemPv: number;
  ucDegerPv: number;
  ucPayiYuzde: number;
  rEksen: number[];
  gEksen: number[];
  matris: DcfHucre[][];
}

function tekDcfDegeri(
  ilkSna: number,
  buyume: number,
  r: number,
  g: number,
  yil: number,
): { toplam: number; acik: number; uc: number } | null {
  if (r <= g + 0.002) return null;
  let acik = 0;
  let sonSna = ilkSna;
  for (let t = 1; t <= yil; t++) {
    const fcf = ilkSna * Math.pow(1 + buyume, t - 1);
    sonSna = fcf;
    acik += fcf / Math.pow(1 + r, t);
  }
  const uc = (sonSna * (1 + g)) / (r - g) / Math.pow(1 + r, yil);
  return { toplam: acik + uc, acik, uc };
}

export function hesaplaDcf(d: DcfGirdi): DcfSonuc {
  const b = d.buyumeYuzde / 100;
  const r = d.iskontoYuzde / 100;
  const g = Math.min(d.ucBuyumeYuzde / 100, r - 0.01);
  const yil = Math.max(3, Math.round(d.yilSayisi));

  const ana = tekDcfDegeri(d.ilkSna, b, r, g, yil) ?? { toplam: 0, acik: 0, uc: 0 };
  const rAdimlar = [-2, -1, 0, 1, 2];
  const gAdimlar = [-1, -0.5, 0, 0.5, 1];

  const rEksen = rAdimlar.map((dr) => Number((d.iskontoYuzde + dr).toFixed(1)));
  const gEksen = gAdimlar.map((dg) => Number((g * 100 + dg).toFixed(1)));

  const matris: DcfHucre[][] = rEksen.map((rYuzde, ri) =>
    gEksen.map((gYuzde, gi) => {
      const sonuc = tekDcfDegeri(d.ilkSna, b, rYuzde / 100, gYuzde / 100, yil);
      return {
        rYuzde,
        gYuzde,
        deger: sonuc ? sonuc.toplam : null,
        merkez: ri === 2 && gi === 2,
      };
    }),
  );

  return {
    toplamDeger: ana.toplam,
    acikDonemPv: ana.acik,
    ucDegerPv: ana.uc,
    ucPayiYuzde: ana.toplam > 0 ? (ana.uc / ana.toplam) * 100 : 0,
    rEksen,
    gEksen,
    matris,
  };
}

export interface MaliyetGirdi {
  brutSharpe: number;
  yillikVolYuzde: number;
  yillikDongu: number;
  takerBp: number;
  makerBp: number;
  makerOraniYuzde: number;
}

export interface MaliyetSonuc {
  efektifBp: number;
  yillikSurtunmeYuzde: number;
  maliyetSharpeKaybi: number;
  netSharpe: number;
  gerekenMakerYuzde: number | null;
}

export function hesaplaMaliyet(m: MaliyetGirdi): MaliyetSonuc {
  const makerOran = Math.min(1, Math.max(0, m.makerOraniYuzde / 100));
  const efektifBp = makerOran * m.makerBp + (1 - makerOran) * m.takerBp;
  const yillikSurtunmeYuzde = m.yillikDongu * (efektifBp / 100);
  const maliyetSharpeKaybi = yillikSurtunmeYuzde / Math.max(1, m.yillikVolYuzde);
  const netSharpe = m.brutSharpe - maliyetSharpeKaybi;

  const maksKatlanilabilirBp = (m.brutSharpe * m.yillikVolYuzde * 100) / Math.max(1, m.yillikDongu);
  let gerekenMakerYuzde: number | null;

  if (m.takerBp <= maksKatlanilabilirBp) {
    gerekenMakerYuzde = 0;
  } else if (m.makerBp >= maksKatlanilabilirBp || m.takerBp <= m.makerBp) {
    gerekenMakerYuzde = null;
  } else {
    gerekenMakerYuzde = Math.min(
      100,
      Math.max(0, ((m.takerBp - maksKatlanilabilirBp) / (m.takerBp - m.makerBp)) * 100),
    );
  }

  return {
    efektifBp,
    yillikSurtunmeYuzde,
    maliyetSharpeKaybi,
    netSharpe,
    gerekenMakerYuzde,
  };
}
