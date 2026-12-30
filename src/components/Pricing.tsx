import { Check, Crown, Rocket, Sparkles } from 'lucide-react';

interface PricingProps {
  onChooseFree: () => void;
  onSelectPackage: (plan: { name: string; price: number; credits: number }) => void;
}

const PLANS = [
  {
    icon: Sparkles,
    name: 'Başlangıç (Ücretsiz)',
    price: '₺0',
    amount: 0,
    creditCount: 3,
    period: '',
    credits: '3 Kredi',
    desc: 'Sistemi ücretsiz test etmek isteyen işletmeler için',
    features: [
      '3 ücretsiz reklam üretimi',
      'Tüm konseptlere erişim',
      'Tüm reklam formatları',
      'PNG olarak yüksek çözünürlüklü indirme',
    ],
    cta: 'Ücretsiz Başla',
    highlight: false,
  },
  {
    icon: Rocket,
    name: 'KOBİ',
    price: '₺790',
    amount: 790,
    creditCount: 50,
    period: '',
    credits: '50 Kredi',
    desc: 'Reklam başı ~₺15,80 — Stüdyo çekiminden %95 daha ekonomik',
    features: [
      '50 reklam kredisi',
      'Öncelikli üretim kuyruğu',
      'Marka renkleri ve logo ekleme',
      'Sınırsız reklam metni varyasyonu',
      'E-posta desteği',
    ],
    cta: 'KOBİ Paketini Seç',
    highlight: true,
  },
  {
    icon: Crown,
    name: 'Kurumsal',
    price: '₺2.490',
    amount: 2490,
    creditCount: 200,
    period: '',
    credits: '200 Kredi',
    desc: 'Reklam başı ~₺12,45 — Ajans ve geniş ürün katalogları için',
    features: [
      '200 reklam kredisi',
      'Sınırsız marka profili',
      'Takım üyeleri ve rol yönetimi',
      'API erişimi',
      '7/24 özel destek hattı',
    ],
    cta: 'İletişime Geç',
    highlight: false,
  },
];

export function Pricing({ onChooseFree, onSelectPackage }: PricingProps) {
  return (
    <section id="fiyatlandirma" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-600 ring-1 ring-indigo-100">
            Şeffaf Fiyatlandırma
          </span>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl sm:leading-[1.2]">
            İşletmenize Uyan Paketi Seçin
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-slate-600">
            Gizli ücret yok, taahhüt yok. İstediğiniz zaman paketinizi değiştirin.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 ${
                plan.highlight
                  ? 'border-2 border-indigo-600 bg-gradient-to-b from-indigo-50/80 to-white shadow-[0_24px_60px_-20px_rgb(79_70_229/0.35)]'
                  : 'border border-slate-200 bg-white shadow-[0_4px_24px_-8px_rgb(15_23_42/0.12)] hover:shadow-[0_16px_40px_-16px_rgb(15_23_42/0.2)]'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-lg shadow-indigo-600/30">
                  En Popüler
                </span>
              )}
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    plan.highlight
                      ? 'bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-600/25'
                      : 'bg-slate-100'
                  }`}
                >
                  <plan.icon
                    className={`h-5 w-5 ${plan.highlight ? 'text-white' : 'text-indigo-600'}`}
                  />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-xs font-medium text-slate-500">{plan.credits}</p>
                </div>
              </div>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-base font-medium text-slate-500">{plan.period}</span>
                )}
              </div>
              <p className="mt-2 text-sm text-slate-600">{plan.desc}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <span
                      className={`mt-0.5 flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full ${
                        plan.highlight ? 'bg-indigo-600' : 'bg-emerald-100'
                      }`}
                    >
                      <Check
                        className={`h-3 w-3 ${plan.highlight ? 'text-white' : 'text-emerald-600'}`}
                      />
                    </span>
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => {
                  if (plan.amount === 0) onChooseFree();
                  else onSelectPackage({ name: plan.name, price: plan.amount, credits: plan.creditCount });
                }}
                className={`mt-8 w-full rounded-xl py-3 text-sm font-semibold transition-all ${
                  plan.highlight
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/30'
                    : 'border border-slate-200 bg-white text-slate-800 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
