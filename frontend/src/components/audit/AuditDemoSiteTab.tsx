import React, { useState } from 'react';
import { ExternalLink, FileDown, Monitor, Smartphone } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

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
  const { t } = useLanguage();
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
      <div className="bg-[var(--theme-canvas)] px-4 py-4 sm:px-5 rounded-2xl border border-[var(--theme-border)] flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <h3 className="text-sm font-bold text-[var(--theme-contrast)]">
          {merchantName} — {t.audit.demoTitleSuffix}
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
              <span>{t.audit.desktop}</span>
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
              <span>{t.audit.mobile}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:flex items-center gap-3 w-full md:w-auto">
            <button
              type="button"
              onClick={onOpenInNewTab}
              disabled={!demoSiteHtml}
              className="h-11 md:h-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 md:py-2 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <ExternalLink size={14} className="shrink-0" />
              <span>{t.audit.fullscreen}</span>
            </button>

            <button
              type="button"
              onClick={onDownloadHtml}
              disabled={!demoSiteHtml}
              className="h-11 md:h-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 md:py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <FileDown size={14} className="shrink-0" />
              <span>{t.audit.downloadHtml}</span>
            </button>
          </div>
        </div>
      </div>

      {isGeneratingDemoSite ? (
        <div className="bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 md:p-16 text-center text-[var(--theme-contrast)] animate-pulse text-sm">
          {t.audit.demoLoading}
        </div>
      ) : demoSiteHtml ? (
        <div className="bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-2 sm:p-4 flex justify-center overflow-hidden">
          {/* Güvenlik: allow-scripts/forms/popups/top-navigation kapalı ve katı CSP (default-src 'none') aktif; allow-same-origin yalnızca Chromium OOPIF DPR çeyrek ekran ölçekleme hatasını önlemek için eklendi */}
          <iframe
            title={`${merchantName} ${t.audit.demoIframeTitleSuffix}`}
            sandbox="allow-same-origin"
            referrerPolicy="no-referrer"
            srcDoc={nonInteractivePreviewHtml}
            className={`rounded-xl border border-[var(--theme-border)] transition-all duration-200 bg-white w-full max-w-[390px] h-[520px] ${
              previewDevice === 'mobile'
                ? 'md:w-[390px] md:max-w-[390px] md:h-[600px]'
                : 'md:w-full md:max-w-none md:h-[560px]'
            }`}
          />
        </div>
      ) : (
        <div className="bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-2xl p-12 text-center text-[var(--theme-contrast)]/80 text-sm">
          {t.audit.demoLoadError}
        </div>
      )}
    </div>
  );
};
