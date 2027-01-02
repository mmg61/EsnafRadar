import React, { useState } from 'react';
import { ExternalLink, FileDown, Monitor, Smartphone } from 'lucide-react';

interface AuditDemoSiteTabProps {
  merchantName: string;
  demoSiteHtml: string;
  isGeneratingDemoSite: boolean;
  onOpenInNewTab: () => void;
  onDownloadHtml: () => void;
}

export const AuditDemoSiteTab: React.FC<AuditDemoSiteTabProps> = ({
  merchantName,
  demoSiteHtml,
  isGeneratingDemoSite,
  onOpenInNewTab,
  onDownloadHtml
}) => {
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Önizleme alanında tüm bağlantı ve buton tıklamalarını devre dışı bırak ve yatay taşmayı engelle
  const nonInteractivePreviewHtml = demoSiteHtml
    ? demoSiteHtml.replace(
        '</head>',
        '<style>html, body { overflow-x: hidden !important; -webkit-overflow-scrolling: touch; } *, *::before, *::after { cursor: default !important; user-select: none !important; } a, button, [href], [role="button"] { pointer-events: none !important; }</style></head>'
      )
    : '';

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 md:block md:space-y-4">
      <div className="shrink-0 md:bg-[var(--theme-canvas)] md:px-5 md:py-4 md:rounded-2xl md:border md:border-[var(--theme-border)] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h3 className="hidden md:block text-sm font-bold text-[var(--theme-contrast)]">
          {merchantName} — Örnek Site Önizlemesi
        </h3>

        <div className="w-full md:w-auto flex flex-col md:flex-row md:flex-wrap items-stretch md:items-center gap-3">
          <div className="hidden md:inline-flex bg-[var(--theme-surface)] p-1 rounded-xl border border-[var(--theme-border)]">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                previewDevice === 'desktop'
                  ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                  : 'text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)]'
              }`}
            >
              <Monitor size={14} className="shrink-0" />
              <span>Bilgisayar</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                previewDevice === 'mobile'
                  ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                  : 'text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)]'
              }`}
            >
              <Smartphone size={14} className="shrink-0" />
              <span>Telefon</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:flex items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenInNewTab}
              disabled={!demoSiteHtml}
              className="h-10 md:h-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <ExternalLink size={14} className="shrink-0" />
              <span>Tam Ekran</span>
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              disabled={!demoSiteHtml}
              className="h-10 md:h-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <FileDown size={14} className="shrink-0" />
              <span>İndir (.html)</span>
            </button>
          </div>
        </div>
      </div>

      {isGeneratingDemoSite ? (
        <div className="flex-1 flex items-center justify-center md:block bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 md:p-16 text-center text-[var(--theme-contrast)] animate-pulse text-sm">
          Örnek web sitesi hazırlanıyor...
        </div>
      ) : demoSiteHtml ? (
        <div className="flex-1 min-h-[400px] w-full max-w-[430px] mx-auto flex flex-col overflow-hidden rounded-xl border border-[var(--theme-border)] bg-white md:flex-none md:min-h-0 md:max-w-none md:flex-row md:justify-center md:bg-[var(--theme-canvas)] md:rounded-2xl md:p-4">
          {/* Güvenlik: sandbox="" ile tüm script, form ve üst pencere erişimi tamamen kapatılmıştır */}
          <iframe
            title={`${merchantName} Örnek Web Sitesi`}
            sandbox=""
            referrerPolicy="no-referrer"
            srcDoc={nonInteractivePreviewHtml}
            className={`flex-1 w-full min-h-[400px] border-0 block bg-white md:flex-none md:min-h-0 md:rounded-xl md:border md:border-[var(--theme-border)] md:transition-all md:duration-200 ${
              previewDevice === 'mobile'
                ? 'md:w-[390px] md:max-w-[390px] md:h-[600px]'
                : 'md:w-full md:max-w-none md:h-[560px]'
            }`}
          />
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center md:block bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 text-center text-[var(--theme-contrast)]/80 text-sm">
          Örnek site önizlemesi yüklenemedi.
        </div>
      )}
    </div>
  );
};
