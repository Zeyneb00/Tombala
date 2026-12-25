import { useEffect, useState } from 'react';
import { hesapla } from './hesapla';
import NoelBaba from './NoelBaba';
import './Agac.css';

// 9 süsün yeri ve rengi. Sıra, karttaki kutuların sırasıyla aynı.
const SUSLER = [
  { x: 260, y: 240, renk: '#f2b632' },
  { x: 300, y: 252, renk: '#e2404d' },
  { x: 340, y: 240, renk: '#b388eb' },
  { x: 212, y: 395, renk: '#7cc4ea' },
  { x: 300, y: 408, renk: '#f2b632' },
  { x: 388, y: 395, renk: '#e2404d' },
  { x: 170, y: 574, renk: '#f48fb1' },
  { x: 300, y: 580, renk: '#f0843f' },
  { x: 430, y: 574, renk: '#7cc4ea' },
];

// Her katın ışık sırası: genişlik, yükseklik, sarkma, ampul sayısı
const ISIKLAR = [
  { en: 34, y: 195, sarkma: 14, adet: 5 },
  { en: 70, y: 335, sarkma: 22, adet: 7 },
  { en: 98, y: 498, sarkma: 28, adet: 9 },
];

function IsikSirasi({ en, y, sarkma, adet, yaniyor }) {
  const ampuller = Array.from({ length: adet }, (_, i) => {
    const t = i / (adet - 1);
    return { x: 300 - en + 2 * en * t, y: y + 4 * sarkma * t * (1 - t) };
  });
  return (
    <g>
      <path
        d={`M${300 - en} ${y}Q300 ${y + sarkma * 2} ${300 + en} ${y}`}
        fill="none" stroke="#0d3f2c" strokeWidth="3"
      />
      {ampuller.map((a) => (
        <g key={a.x}>
          {yaniyor && <circle cx={a.x} cy={a.y} r="13" fill="#ffd45e" opacity="0.3" />}
          <circle cx={a.x} cy={a.y} r="5.5" fill={yaniyor ? '#ffe28a' : '#5c8f7a'} />
        </g>
      ))}
    </g>
  );
}

// Noel Baba'nın her katta duracağı yer (ağacın solunda).
// En alt kata yerden uzanabildiği için orada merdiven yok.
const NOEL_BABA_YERI = [
  { x: 210, y: 296, merdiven: true },
  { x: 162, y: 450, merdiven: true },
  { x: 120, y: 636, merdiven: false },
];

// En son onaylanan tahminin sırası. Hiç tutan yoksa -1.
function sonTutan(tahminler) {
  const tutanlar = tahminler.filter((t) => t.durum === 'tuttu');
  if (tutanlar.length === 0) return -1;
  return tutanlar.reduce((son, t) =>
    (t.onay_zamani ?? '') >= (son.onay_zamani ?? '') ? t : son
  ).sira;
}

function noelBabaYeri(sira, asiyor) {
  if (sira === -1) return { x: 70, y: 648, yon: 1, merdiven: false }; // yerde bekler
  const kat = NOEL_BABA_YERI[Math.floor(sira / 3)];
  const sutun = sira % 3;
  if (sutun === 2) return { ...kat, x: 600 - kat.x, yon: -1 }; // sağdaki süse sağdan uzanır
  if (sutun === 1 && asiyor) {
    // Ortadaki süsün yanına gelir
    return { ...kat, x: 250, y: kat.merdiven ? kat.y + 12 : kat.y, yon: 1 };
  }
  return { ...kat, yon: 1 };
}

function Sus({ x, y, renk, yeni }) {
  return (
    <g className={yeni ? 'agac-yeni-sus' : undefined}>
      {/* Süsün ipi */}
      <path d={`M${x} ${y - 23}V${y - 34}`} stroke="#f7e3a1" strokeWidth="2" strokeLinecap="round" />
      <rect x={x - 5} y={y - 24} width="10" height="8" rx="2" fill="#f7e3a1" />
      <circle cx={x} cy={y} r="18" fill={renk} />
      <circle cx={x - 6} cy={y - 7} r="5" fill="#fff" opacity="0.75" />
    </g>
  );
}

function BosYer({ x, y, bekliyor }) {
  return (
    <circle
      className={bekliyor ? 'agac-bekliyor' : undefined}
      cx={x} cy={y} r={bekliyor ? 17 : 13}
      fill="none"
      stroke={bekliyor ? '#ffd45e' : '#a9dcc4'}
      strokeWidth={bekliyor ? 4 : 2}
      strokeDasharray="4 5"
    />
  );
}

function Yildiz({ yaniyor }) {
  return (
    <g transform="translate(300 88)">
      {yaniyor && (
        <>
          <circle r="84" fill="#ffd45e" opacity="0.18" />
          <circle r="60" fill="#ffd45e" opacity="0.32" />
        </>
      )}
      <path
        d="M0 -40L10.5 -14.5L38 -12.4L17 5.5L23.5 32.4L0 18L-23.5 32.4L-17 5.5L-38 -12.4L-10.5 -14.5Z"
        fill={yaniyor ? '#ffd45e' : '#7f9fb3'}
        stroke={yaniyor ? '#fff3c4' : '#b9d0de'}
        strokeWidth="4" strokeLinejoin="round"
      />
    </g>
  );
}

export default function Agac({ tahminler }) {
  const { tutan, katlar, tombala } = hesapla(tahminler);
  // Sayfa açılırken zaten takılı olan süsler için animasyon oynamasın
  const [ilkTutan] = useState(tutan);
  // Süsü asınca kolunu indirir. Ortadaysa diğer süsleri kapatmamak için kenara döner.
  const son = sonTutan(tahminler);
  const [asilan, setAsilan] = useState(son);
  useEffect(() => {
    const zamanlayici = setTimeout(() => setAsilan(son), 1800);
    return () => clearTimeout(zamanlayici);
  }, [son]);

  const asiyor = son !== asilan;

  const bekleyen = new Set(
    tahminler.filter((t) => t.durum === 'bekliyor').map((t) => t.sira)
  );

  return (
    <svg className="agac" viewBox="0 0 600 700" role="img" aria-label={`Ağaçta ${tutan.size} süs var`}>
      {/* Kar ve gövde */}
      <ellipse cx="300" cy="660" rx="290" ry="34" fill="#fff" />
      <ellipse cx="310" cy="656" rx="190" ry="17" fill="#c9dfea" />
      <rect x="276" y="596" width="48" height="62" rx="6" fill="#6d4129" />
      <rect x="302" y="596" width="22" height="62" rx="6" fill="#523020" />

      {/* Alt, orta ve üst kat */}
      <path d="M300 330 C340 440 440 540 515 590 Q468 620 408 602 Q354 628 300 608 Q246 628 192 602 Q132 620 85 590 C160 540 260 440 300 330Z" fill="#1f7a55" />
      <path d="M300 330 C340 440 440 540 515 590 Q468 620 408 602 Q354 628 300 608Z" fill="#186446" />
      <path d="M300 200 C330 290 400 370 462 420 Q425 444 382 428 Q342 452 300 434 Q258 452 218 428 Q175 444 138 420 C200 370 270 290 300 200Z" fill="#278a61" />
      <path d="M300 200 C330 290 400 370 462 420 Q425 444 382 428 Q342 452 300 434Z" fill="#1d7150" />
      <path d="M300 100 C320 170 360 230 405 270 Q380 288 352 276 Q326 296 300 280 Q274 296 248 276 Q220 288 195 270 C240 230 280 170 300 100Z" fill="#319b6e" />
      <path d="M300 100 C320 170 360 230 405 270 Q380 288 352 276 Q326 296 300 280Z" fill="#247f59" />

      {ISIKLAR.map((isik, kat) => (
        <IsikSirasi key={kat} {...isik} yaniyor={katlar[kat]} />
      ))}

      {SUSLER.map((sus, sira) =>
        tutan.has(sira)
          ? <Sus key={sira} {...sus} yeni={!ilkTutan.has(sira)} />
          : <BosYer key={sira} x={sus.x} y={sus.y} bekliyor={bekleyen.has(sira)} />
      )}

      <Yildiz yaniyor={tombala} />
      <NoelBaba {...noelBabaYeri(son, asiyor)} asiyor={asiyor} />
    </svg>
  );
}
