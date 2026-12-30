import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

export type LegalDocument = 'kvkk' | 'privacy' | 'terms';

interface LegalModalProps {
  open: boolean;
  document: LegalDocument;
  onClose: () => void;
}

const DOCUMENTS: { id: LegalDocument; label: string; title: string; paragraphs: string[] }[] = [
  {
    id: 'kvkk',
    label: 'KVKK Aydınlatma Metni',
    title: 'KVKK Aydınlatma Metni',
    paragraphs: [
      'Veri sorumlusu, ReklamAI Studio hizmetini işleten hizmet sağlayıcısıdır. İletişim talepleriniz için uygulamadaki destek kanallarını kullanabilirsiniz.',
      'Hesap oluşturma ve hizmet sunumu sırasında e-posta adresiniz; kimlik doğrulama, hesabın yönetimi, güvenlik bildirimleri ve sizinle iletişim amaçlarıyla işlenir. Ödeme bildirimi gönderdiğinizde gönderen ad soyadınız, seçilen paket, tutar ve ödeme bildiriminin durumu ödeme kontrolü ve kredi tanımlama amacıyla işlenir. Banka kartı veya internet bankacılığı giriş bilgileriniz bu uygulama üzerinden istenmez.',
      'Yüklediğiniz ürün fotoğrafları ve oluşturulan reklam görselleri, reklam üretimi, sonuçların hesabınızda ve Kütüphanem bölümünde saklanması ve talep ettiğiniz çıktının sunulması amacıyla işlenir. Kimlik, profil, ödeme bildirimi ve üretim kayıtları Supabase altyapısında tutulabilir. Görsel üretimi için görseliniz ve sahne talimatlarınız Fal.ai hizmetine; reklam metni üretimi için ürün bilgileri, hedef kitle ve reklam amacı Google Gemini hizmetine aktarılır. Bu sağlayıcıların altyapısı yurt dışında bulunabileceğinden kişisel verileriniz yurt dışına aktarılabilir. Aktarımlar, yürürlükteki KVKK ve yurt dışı aktarım hükümlerine uygun şekilde gerçekleştirilmelidir.',
      'Veriler; hizmetin sunulması ve sözleşmenin ifası, hukuki yükümlülüklerin yerine getirilmesi, ödeme ve güvenlik kayıtlarının tutulması ve gerekli durumlarda açık rızanızın alınması amaçlarıyla, ilgili mevzuatta öngörülen süreler boyunca saklanır. Saklama amacı sona erdiğinde veriler silinir, yok edilir veya anonim hale getirilir.',
      'KVKK’nın 11. maddesi kapsamında kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işleme amacını ve amaca uygun kullanımı öğrenme, aktarılan üçüncü kişileri bilme, eksik veya yanlış işlenen verilerin düzeltilmesini isteme, şartları oluştuğunda silme veya yok etme talebinde bulunma, yapılan işlemlerin aktarılan kişilere bildirilmesini isteme, otomatik analiz sonucu aleyhinize bir sonucun ortaya çıkmasına itiraz etme ve kanuna aykırı işleme nedeniyle zararın giderilmesini talep etme haklarına sahipsiniz. Başvurularınızı hizmet sağlayıcısına iletebilirsiniz.',
    ],
  },
  {
    id: 'privacy',
    label: 'Gizlilik Politikası',
    title: 'Gizlilik Politikası',
    paragraphs: [
      'ReklamAI Studio, hesabınızı ve oluşturduğunuz reklamları sunabilmek için gerekli bilgileri işler. Hesap e-postanız, kredi bakiyeniz, ödeme bildirimleri ve reklam üretimleriniz hizmet kapsamında kullanılır. Parolalar Supabase Auth tarafından yönetilir; uygulama parolanızı düz metin olarak saklamaz.',
      'Ürün görselleri ve üretim talepleri reklam üretiminde kullanılan bulut hizmetlerine aktarılır. Ödeme ve profil bilgileri reklam üretim sağlayıcılarına gönderilmez. Erişim, hizmetin çalışması ve güvenliği için gerekli ölçüde sınırlandırılır.',
      'Hesabınızın veya içeriğinizin silinmesi ya da verileriniz hakkında bilgi talebi için uygulama destek kanallarından başvurabilirsiniz. Yasal yükümlülükler veya çözülmemiş ödeme işlemleri nedeniyle tutulması gereken kayıtlar ilgili süreler boyunca saklanabilir.',
    ],
  },
  {
    id: 'terms',
    label: 'Kullanım Koşulları',
    title: 'Kullanım Koşulları',
    paragraphs: [
      'Reklam üretimleri, hesabınızdaki kredi bakiyesi üzerinden yapılır. Her başarılı reklam üretimi bir kredi kullanır. Paket satın alımı, seçilen paket miktarındaki krediyi hesabınıza tanımlamak üzere ödeme bildirimi ve yönetici onayı sürecine tabidir.',
      'Kredi kullanılarak tamamlanan üretimlerde kullanılan kredi iade edilmez. Kullanılmamış krediler için iade veya devir, satın alma koşulları ve yürürlükteki tüketici mevzuatı çerçevesinde değerlendirilir. Bu koşul, emredici yasal haklarınızı ortadan kaldırmaz.',
      'Yüklediğiniz kaynak görseller üzerindeki haklar size veya ilgili hak sahibine aittir. Oluşturulan reklam görsellerini, üçüncü kişilerin haklarını ve uygulanabilir mevzuatı ihlal etmemek koşuluyla kullanabilirsiniz. Yapay zeka çıktıları benzersizlik, doğruluk veya belirli bir ticari sonuca ilişkin garanti taşımaz; yayımlamadan önce içeriği ve kullanım haklarını kontrol etmeniz gerekir.',
      'Hizmeti yasa dışı, yanıltıcı, başkasının haklarını ihlal eden veya güvenliği tehlikeye atan içerikler üretmek için kullanmayın. ReklamAI Studio, hizmetin güvenli ve mevzuata uygun çalışması için gerekli durumlarda içeriği veya hesabı sınırlandırabilir.',
    ],
  },
];

export function LegalModal({ open, document, onClose }: LegalModalProps) {
  const [activeDocument, setActiveDocument] = useState<LegalDocument>(document);

  useEffect(() => {
    if (open) setActiveDocument(document);
  }, [document, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const active = DOCUMENTS.find((item) => item.id === activeDocument) ?? DOCUMENTS[0];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="legal-title">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7">
          <div><h2 id="legal-title" className="text-xl font-bold text-slate-900">{active.title}</h2><p className="mt-1 text-sm text-slate-500">ReklamAI Studio · Bilgilendirme</p></div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Kapat"><X className="h-5 w-5" /></button>
        </div>
        <div className="border-b border-slate-100 px-4 sm:px-7"><div className="flex gap-1 overflow-x-auto py-2">{DOCUMENTS.map((item) => <button key={item.id} type="button" onClick={() => setActiveDocument(item.id)} className={`shrink-0 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${activeDocument === item.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}>{item.label}</button>)}</div></div>
        <div className="max-h-[calc(90vh-145px)] space-y-4 overflow-y-auto px-5 py-5 sm:px-7">
          {active.paragraphs.map((paragraph, index) => <p key={index} className="text-sm leading-7 text-slate-700">{paragraph}</p>)}
        </div>
      </div>
    </div>
  );
}
