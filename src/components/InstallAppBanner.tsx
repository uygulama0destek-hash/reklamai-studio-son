import { useEffect, useRef, useState } from 'react';
import { Download, MonitorDown, Smartphone, X } from 'lucide-react';

interface InstallChoiceEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const INSTALL_REQUEST_EVENT = 'reklamai-install-request';

export function requestPwaInstall() {
  window.dispatchEvent(new Event(INSTALL_REQUEST_EVENT));
}

export function InstallAppBanner() {
  const installEventRef = useRef<InstallChoiceEvent | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [inAppBrowser, setInAppBrowser] = useState(false);
  const [tipDismissed, setTipDismissed] = useState(false);

  useEffect(() => {
    const displayMode = window.matchMedia('(display-mode: standalone)');
    const updateStandalone = () => setStandalone(displayMode.matches);
    setInAppBrowser(/Instagram|FBAN|FBAV/i.test(navigator.userAgent));
    updateStandalone();
    displayMode.addEventListener('change', updateStandalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      installEventRef.current = event as InstallChoiceEvent;
    };
    const onInstalled = () => {
      installEventRef.current = null;
      setStandalone(true);
      setGuideOpen(false);
    };
    const onInstallRequest = () => {
      const deferredPrompt = installEventRef.current;
      if (!deferredPrompt) {
        setGuideOpen(true);
        return;
      }
      void (async () => {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        installEventRef.current = null;
        if (choice.outcome === 'accepted') setGuideOpen(false);
      })();
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    window.addEventListener(INSTALL_REQUEST_EVENT, onInstallRequest);
    return () => {
      displayMode.removeEventListener('change', updateStandalone);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      window.removeEventListener(INSTALL_REQUEST_EVENT, onInstallRequest);
    };
  }, []);

  if (standalone) return null;

  return (
    <>
      {inAppBrowser && !tipDismissed && (
        <aside className="fixed inset-x-3 top-20 z-[60] mx-auto flex max-w-2xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/95 px-4 py-3 text-sm text-amber-950 shadow-lg backdrop-blur-sm">
          <p className="flex-1 leading-relaxed">En iyi deneyim ve uygulamayı telefonunuza yüklemek için sağ üstteki menüden 'Tarayıcıda Aç' seçeneğine dokunun.</p>
          <button type="button" onClick={() => setTipDismissed(true)} className="shrink-0 rounded-lg p-1 text-amber-800 hover:bg-amber-100" aria-label="Bilgilendirmeyi kapat"><X className="h-4 w-4" /></button>
        </aside>
      )}
      {guideOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm" onClick={() => setGuideOpen(false)} role="dialog" aria-modal="true" aria-labelledby="install-guide-title">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><Download className="h-5 w-5" /></span>
            <div><h2 id="install-guide-title" className="text-xl font-bold text-slate-900">ReklamAI Studio’yu Yükle</h2><p className="mt-0.5 text-sm text-slate-500">Cihazına göre aşağıdaki adımları izle.</p></div>
          </div>
          <button type="button" onClick={() => setGuideOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Kapat"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-6 space-y-3">
          <section className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 font-semibold text-slate-900"><Smartphone className="h-4 w-4 text-indigo-600" />iPhone (Safari)</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">1. Alt menüdeki Paylaş (↑) simgesine dokunun → 2. ‘Ana Ekrana Ekle’ seçeneğini seçin.</p>
          </section>
          <section className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 font-semibold text-slate-900"><Smartphone className="h-4 w-4 text-emerald-600" />Android (Chrome)</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">1. Sağ üstteki Üç Nokta (⋮) menüsüne dokunun → 2. ‘Uygulamayı Yükle’ veya ‘Ana Ekrana Ekle’ seçin.</p>
          </section>
          <section className="rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center gap-2 font-semibold text-slate-900"><MonitorDown className="h-4 w-4 text-violet-600" />Bilgisayar (Chrome / Edge)</div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Adres çubuğunun sağındaki ‘Yükle’ simgesine tıklayın.</p>
          </section>
        </div>
        <button type="button" onClick={() => setGuideOpen(false)} className="mt-5 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800">Anladım</button>
        </div>
        </div>
      )}
    </>
  );
}
