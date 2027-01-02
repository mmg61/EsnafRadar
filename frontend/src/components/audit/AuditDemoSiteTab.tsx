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

  // Önizleme alanında script/kaynak erişimini katı CSP ile kapat, tıklamaları devre dışı bırak ve yatay taşmayı engelle
  const nonInteractivePreviewHtml = demoSiteHtml
    ? demoSiteHtml
        .replace(
          '<head>',
          '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\';" />'
        )
        .replace(
          '</head>',
          '<style>html, body { overflow-x: hidden !important; -webkit-overflow-scrolling: touch; } *, *::before, *::after { cursor: default !important; user-select: none !important; } a, button, [href], [role="button"] { pointer-events: none !important; }</style></head>'
        )
    : '';

  return (
    <div className="space-y-4">
      <div className="hidden md:flex bg-[var(--theme-canvas)] px-5 py-4 rounded-2xl border border-[var(--theme-border)] items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-[var(--theme-contrast)]">
          {merchantName} — Örnek Site Önizlemesi
        </h3>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-[var(--theme-surface)] p-1 rounded-xl border border-[var(--theme-border)]">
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

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenInNewTab}
              disabled={!demoSiteHtml}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <ExternalLink size={14} className="shrink-0" />
              <span>Tam Ekran</span>
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              disabled={!demoSiteHtml}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <FileDown size={14} className="shrink-0" />
              <span>İndir (.html)</span>
            </button>
          </div>
        </div>
      </div>

      {isGeneratingDemoSite ? (
        <div className="bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 md:p-16 text-center text-[var(--theme-contrast)] animate-pulse text-sm">
          Örnek web sitesi hazırlanıyor...
        </div>
      ) : demoSiteHtml ? (
        <>
          <div className="md:hidden bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-5 space-y-4 text-center">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[var(--theme-contrast)]">
                {merchantName} — Örnek Web Sitesi
              </h3>
              <p className="text-xs text-[var(--theme-contrast)]/75 leading-relaxed">
                Telefon ekranlarında örnek web sitesi tam ekran deneyim için ayrı sekmede açılır.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenInNewTab}
                className="h-11 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <ExternalLink size={15} className="shrink-0" />
                <span>Örnek Siteyi Yeni Sekmede Aç</span>
              </button>

              <button
                type="button"
                onClick={onDownloadHtml}
                className="h-11 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <FileDown size={15} className="shrink-0" />
                <span>HTML Olarak İndir (.html)</span>
              </button>
            </div>
          </div>

          <div className="hidden md:flex bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-4 justify-center overflow-hidden">
            {/* Güvenlik: allow-scripts/forms/popups/top-navigation kapalı ve katı CSP (default-src 'none') aktif; allow-same-origin yalnızca Chromium OOPIF DPR çeyrek ekran ölçekleme hatasını önlemek için eklendi */}
            <iframe
              title={`${merchantName} Örnek Web Sitesi`}
              sandbox="allow-same-origin"
              referrerPolicy="no-referrer"
              srcDoc={nonInteractivePreviewHtml}
              className={`rounded-xl border border-[var(--theme-border)] transition-all duration-200 bg-white ${
                previewDevice === 'mobile'
                  ? 'w-[390px] max-w-[390px] h-[600px]'
                  : 'w-full max-w-none h-[560px]'
              }`}
            />
          </div>
        </>
      ) : (
        <div className="bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 text-center text-[var(--theme-contrast)]/80 text-sm">
          Örnek site önizlemesi yüklenemedi.
        </div>
      )}
    </div>
  );
};
