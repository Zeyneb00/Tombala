// Ses efektleri. Ses dosyası yok, çan seslerini tarayıcı üretir.

const ANAHTAR = 'tombala-ses-kapali'
let ortam = null

export function sesKapaliMi() {
  try {
    return localStorage.getItem(ANAHTAR) === '1'
  } catch {
    return false
  }
}

export function sesiAyarla(kapali) {
  try {
    localStorage.setItem(ANAHTAR, kapali ? '1' : '0')
  } catch {
    // Gizli pencerede kaydedilemezse sorun değil
  }
}

// Tarayıcılar sese ancak sayfaya bir kez dokunulduktan sonra izin verir.
export function sesiHazirla() {
  const Ortam = window.AudioContext || window.webkitAudioContext
  if (!Ortam) return
  ortam ??= new Ortam()
  if (ortam.state !== 'running') ortam.resume().catch(() => {})
}

// Tek bir çan vuruşu
function can(ctx, cikis, frekans, zaman, guc, sure) {
  // Ana ses ve üstüne iki ince tını
  for (const [kat, oran, kisalma] of [[1, 1, 1], [2.76, 0.35, 0.5], [5.4, 0.12, 0.25]]) {
    const osilator = ctx.createOscillator()
    const kazanc = ctx.createGain()
    osilator.frequency.value = frekans * kat
    kazanc.gain.setValueAtTime(0.0001, zaman)
    kazanc.gain.exponentialRampToValueAtTime(guc * oran, zaman + 0.008)
    kazanc.gain.exponentialRampToValueAtTime(0.0001, zaman + sure * kisalma)
    osilator.connect(kazanc).connect(cikis)
    osilator.start(zaman)
    osilator.stop(zaman + sure * kisalma + 0.02)
  }
}

const DO = 523.25, MI = 659.25, SOL = 783.99

// Her efekt: [nota, kaçıncı saniyede, güç, süre]
const EFEKTLER = {
  // Kart ve onay: kısa ve hafif
  yaz: [[MI, 0, 0.13, 0.25], [SOL, 0.07, 0.13, 0.35]],
  gonder: [[SOL, 0, 0.14, 0.4], [DO * 2, 0.09, 0.16, 0.7]],
  cagri: [[DO * 2, 0, 0.17, 0.6], [SOL, 0.16, 0.17, 0.6], [DO * 2, 0.32, 0.17, 0.9]],
  geri: [[MI, 0, 0.13, 0.4], [DO, 0.12, 0.13, 0.7]],
  // Ağaç
  sus: [[SOL * 2, 0, 0.22, 1.1], [DO * 4, 0.09, 0.14, 1.2]],
  cinko: [[DO, 0, 0.2, 1.2], [MI, 0.12, 0.2, 1.2], [SOL, 0.24, 0.2, 1.3], [DO * 2, 0.36, 0.24, 1.8]],
  tombala: [
    [DO, 0, 0.18, 1], [MI, 0.11, 0.18, 1], [SOL, 0.22, 0.18, 1],
    [DO * 2, 0.33, 0.2, 1.2], [MI * 2, 0.44, 0.2, 1.2], [SOL * 2, 0.55, 0.2, 1.4],
    [DO, 0.85, 0.14, 2.6], [MI, 0.85, 0.14, 2.6], [SOL, 0.85, 0.14, 2.6], [DO * 2, 0.85, 0.18, 2.8],
    [DO * 4, 1.15, 0.07, 1], [SOL * 2, 1.3, 0.07, 1], [MI * 4, 1.45, 0.06, 1], [DO * 4, 1.6, 0.06, 1.4],
  ],
}

export function efektKur(ctx, ad, baslangic) {
  for (const [nota, an, guc, sure] of EFEKTLER[ad]) {
    can(ctx, ctx.destination, nota, baslangic + an, guc, sure)
  }
}

// gecikme: kaç saniye sonra çalsın
export function cal(ad, gecikme = 0) {
  if (sesKapaliMi() || ortam?.state !== 'running') return
  efektKur(ortam, ad, ortam.currentTime + gecikme + 0.02)
}
