import { Link } from 'react-router-dom'

/** Qısa məxfilik siyasəti. Lansmandan əvvəl hüquqşünas yoxlamalıdır. */
export function PrivacyText() {
  return (
    <article className="prose">
      <h1>Məxfilik siyasəti</h1>
      <p className="muted">Qaralama. Lansmandan əvvəl hüquqşünas tərəfindən yoxlanmalıdır.</p>
      <h2>Hansı məlumatı saxlayırıq</h2>
      <p>Ad, telefon, e-poçt, rezervasiya və gəliş tarixçəsi, paketləriniz. İstəsəniz: doğum tarixi və sağlamlıq qeydi.</p>
      <h2>Kim görür</h2>
      <p>Yalnız yazıldığınız və ya paket aldığınız studiyanın işçiləri. Başqa studiyalar sizi axtarışda tapa bilmir,
        yalnız tam telefon nömrənizi və ya e-poçtunuzu bilsələr sizə paket əlavə edə bilərlər.</p>
      <h2>Sağlamlıq qeydi</h2>
      <p>Zədə və ya sağlamlıq qeydini yalnız siz yazırsınız və yalnız "müəllim görsün" razılığını versəniz dərsinizin müəllimi görür.
        Razılığı istənilən vaxt profildən geri götürə bilərsiniz.</p>
      <h2>Məlumatın yeri</h2>
      <p>Məlumat Supabase serverlərində (Avropa İttifaqı) saxlanılır. "Fərdi məlumatlar haqqında" Qanuna uyğun olaraq
        qeydiyyat zamanı razılığınız alınır.</p>
      <h2>Hüquqlarınız</h2>
      <p>Profilinizi istənilən vaxt düzəldə bilərsiniz. Hesabın silinməsi üçün studiyaya və ya platformaya yazın.</p>
    </article>
  )
}

export default function Privacy() {
  return (
    <>
      <Link to="/profile" className="back">‹ Profil</Link>
      <PrivacyText />
    </>
  )
}
