import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface InstallChoiceEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function InstallAppBanner() {
  const [installEvent, setInstallEvent] = useState<InstallChoiceEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem('reklamai-install-banner-dismissed') === 'true');
  const [showIosSteps, setShowIosSteps] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const platform = navigator.platform;
    const iosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setStandalone(isStandalone);
    setIsIos(iosDevice && !isStandalone);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallChoiceEvent);
    };
    const onInstalled = () => {
      setStandalone(true);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem('reklamai-install-banner-dismissed', 'true');
  };

  const install = async () => {
    if (isIos) {
      setShowIosSteps((shown) => !shown);
      return;
    }
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    setInstallEvent(null);
    if (choice.outcome === 'accepted') dismiss();
  };

  if (dismissed || standalone || (!isIos && !installEvent)) return null;

  return (
    <aside className="fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-xl rounded-2xl border border-amber-200/80 bg-slate-950/95 p-4 text-white shadow-2xl shadow-slate-950/30 backdrop-blur-xl sm:bottom-5 sm:px-5" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950"><Download className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold sm:text-base">ReklamAI Studio'yu Telefonuna Yükle</p>
          <p className="mt-0.5 text-xs text-slate-300">Daha hızlı erişim için ana ekranına ekle.</p>
        </div>
        <button type="button" onClick={dismiss} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white" aria-label="Yükleme önerisini kapat"><X className="h-4 w-4" /></button>
      </div>
      <button type="button" onClick={() => void install()} className="mt-3 w-full rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300">Uygulamayı Yükle</button>
      {isIos && showIosSteps && (
        <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-sm text-slate-100">
          <p className="font-semibold">iPhone’da ana ekrana ekleme</p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-xs leading-relaxed text-slate-300">
            <li>Alt menüdeki Paylaş (↑) simgesine dokunun.</li>
            <li>“Ana Ekrana Ekle” seçin.</li>
          </ol>
        </div>
      )}
    </aside>
  );
}
