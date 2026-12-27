import React from 'react';
import { Users, MapPin, Globe, ArrowUp } from 'lucide-react';

interface AuthMissionPanelProps {
  panelRef?: React.RefObject<HTMLDivElement | null>;
  showScrollUpButton?: boolean;
  onScrollToLogin?: () => void;
}

export const AuthMissionPanel: React.FC<AuthMissionPanelProps> = ({
  panelRef,
  showScrollUpButton = false,
  onScrollToLogin,
}) => {
  return (
    <div
      ref={panelRef}
      className="relative z-10 w-full min-h-dvh lg:min-h-screen lg:w-[46%] bg-[var(--theme-hero-bg)] text-[var(--theme-hero-text)] border-t lg:border-t-0 lg:border-r border-[var(--theme-border)] px-6 pt-10 pb-20 sm:p-10 lg:p-14 flex flex-col justify-center order-2 lg:order-1"
    >
      <div className="flex flex-col justify-center max-w-lg mx-auto w-full py-6">
        <div className="text-center flex flex-col items-center">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[var(--theme-hero-text)] leading-snug tracking-tight">
            Yerel İşletmelerin Dijital Varlıklarını Analiz Edin ve Satış Süreçlerini Yönetin
          </h2>
          <p className="mt-4 text-sm text-[var(--theme-hero-text)]/80 leading-relaxed max-w-md">
            Açık kaynaklı harita verileri üzerinden bölgesel tarama gerçekleştirin, işletmelerin web ve iletişim altyapılarını denetleyin ve potansiyel müşterilerinizi tek merkezden takip edin.
          </p>
        </div>

        <div className="mt-10 space-y-0 border-l border-white/25 ml-4 sm:ml-8 max-w-md mx-auto">
          <div className="relative pl-6 pb-7">
            <div className="absolute -left-[7px] top-1 w-3.5 h-3.5 rounded-full bg-[var(--theme-primary)] border border-white/60" />
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--theme-hero-text)]">
              <MapPin size={14} />
              <span>01. Bölgesel Tarama ve Keşif</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--theme-hero-text)]/75 leading-relaxed">
              Overpass API motoru ve 40&apos;tan fazla sektör filtresi ile hedef koordinattaki ticari işletmeleri anlık olarak tespit edin.
            </p>
          </div>

          <div className="relative pl-6 pb-7">
            <div className="absolute -left-[7px] top-1 w-3.5 h-3.5 rounded-full bg-[var(--theme-hero-bg)] border border-white/60" />
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--theme-hero-text)]">
              <Globe size={14} />
              <span>02. Dijital Varlık Röntgeni</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--theme-hero-text)]/75 leading-relaxed">
              HTTP durum kodu, SSL sertifikası, mobil uyumluluk sinyali ve sosyal medya varlıklarını otomatik denetleyerek fırsat puanı hesaplayın.
            </p>
          </div>

          <div className="relative pl-6">
            <div className="absolute -left-[7px] top-1 w-3.5 h-3.5 rounded-full bg-[var(--theme-hero-bg)] border border-white/60" />
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--theme-hero-text)]">
              <Users size={14} />
              <span>03. Müşteri İlişkileri ve Doğrudan İletişim</span>
            </div>
            <p className="mt-1.5 text-xs text-[var(--theme-hero-text)]/75 leading-relaxed">
              İncelenen işletmeleri müşteri aday listesine kaydedin, satış aşamalarını güncelleyin ve doğrudan kurumsal iletişim başlatın.
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onScrollToLogin}
        aria-label="Giriş formuna çık"
        aria-hidden={!showScrollUpButton}
        tabIndex={showScrollUpButton ? 0 : -1}
        className={`lg:hidden absolute bottom-5 right-5 z-20 w-11 h-11 rounded-full bg-[var(--theme-canvas)] hover:bg-[var(--theme-primary)] text-[var(--theme-primary)] hover:text-[var(--theme-on-primary)] border border-[var(--theme-border)] shadow-md flex items-center justify-center transition-all duration-150 active:scale-95 cursor-pointer ${
          showScrollUpButton
            ? 'opacity-100 scale-100 pointer-events-auto'
            : 'opacity-0 scale-90 pointer-events-none'
        }`}
      >
        <ArrowUp size={20} />
      </button>
    </div>
  );
};
