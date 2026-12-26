// Sayfanın ortasında duran kısa bilgi yazısı: "Yükleniyor…" gibi
export default function Durum({ children }) {
  return <p role="status" className="text-center text-xl font-semibold">{children}</p>
}
