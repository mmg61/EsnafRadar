import React, { useState } from 'react';
import {
  Globe,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  MessageSquare,
  Mail,
  ExternalLink,
  Phone,
  ArrowRight,
  LayoutTemplate,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import type { AuditResult } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { translateAuditTextItem, translateCmsPlatform } from '../../i18n/translations';
import { formatWhatsAppNumber } from './phoneUtils';

interface AuditOverviewTabProps {
  auditResult: AuditResult;
  effectiveWebsite: string | null;
  effectivePhone: string | null;
  effectiveEmail: string | null;
  socialLinks: Record<string, string>;
  recommendedPackage: string;
  copiedItem: string | null;
  onCopyValue: (val: string) => void;
  onSwitchToProposal: () => void;
  onOpenDemoSite: () => void;
}

export const AuditOverviewTab: React.FC<AuditOverviewTabProps> = ({
  auditResult,
  effectiveWebsite,
  effectivePhone,
  effectiveEmail,
  socialLinks,
  recommendedPackage,
  copiedItem,
  onCopyValue,
  onSwitchToProposal,
  onOpenDemoSite
}) => {
  const { language, t } = useLanguage();
  const [showOpportunities, setShowOpportunities] = useState(false);
  const [showTechnicalChecklist, setShowTechnicalChecklist] = useState(false);

  const checkItems = [
    { label: t.audit.chkWebsite, ok: Boolean(auditResult.has_website), okText: t.audit.chkWebsiteOk, failText: t.audit.chkWebsiteFail },
    { label: t.audit.chkSsl, ok: Boolean(auditResult.ssl_valid), okText: t.audit.chkSslOk, failText: t.audit.chkSslFail },
    { label: t.audit.chkMobile, ok: Boolean(auditResult.mobile_ready), okText: t.audit.chkMobileOk, failText: t.audit.chkMobileFail },
    { label: t.audit.chkTitle, ok: Boolean(auditResult.has_title), okText: t.audit.chkTitleOk, failText: t.audit.chkTitleFail },
    { label: t.audit.chkDesc, ok: Boolean(auditResult.has_meta_description), okText: t.audit.chkDescOk, failText: t.audit.chkDescFail },
    { label: t.audit.chkAnalytics, ok: Boolean(auditResult.has_analytics), okText: t.audit.chkAnalyticsOk, failText: t.audit.chkAnalyticsFail },
    { label: t.audit.chkPixel, ok: Boolean(auditResult.has_pixel), okText: t.audit.chkPixelOk, failText: t.audit.chkPixelFail },
    { label: t.audit.chkOg, ok: Boolean(auditResult.has_og_tags), okText: t.audit.chkOgOk, failText: t.audit.chkOgFail },
  ];

  const missingCount = checkItems.filter(c => !c.ok).length;
  const opportunities = (auditResult.opportunities || []).map(opp => translateAuditTextItem(opp, language));
  const hasWebsite = Boolean(effectiveWebsite || auditResult.has_website);
  const translatedPackage = recommendedPackage
    ? translateAuditTextItem(recommendedPackage, language)
    : t.audit.defaultPackage;

  return (
    <div className="space-y-6">
      {/* 1. Ana Özet Kartı */}
      <div className="bg-[var(--theme-canvas)] p-4 sm:p-7 rounded-2xl border border-[var(--theme-border)] flex flex-col md:flex-row items-center gap-5 sm:gap-8">
        <div className="w-full md:w-auto flex flex-col items-center justify-center text-center pb-4 md:pb-0 border-b md:border-b-0 md:border-r border-[var(--theme-border)] md:pr-8 shrink-0 min-w-[180px]">
          <span className="text-xs font-semibold text-[var(--theme-contrast)]/70">
            {t.audit.opportunityScore}
          </span>
          <div className="text-5xl font-black text-[var(--theme-primary)] my-2">
            {auditResult.score}
            <span className="text-xl text-[var(--theme-contrast)]/50 font-semibold">/100</span>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[var(--theme-surface)] text-[var(--theme-contrast)] border border-[var(--theme-border)]">
            {auditResult.score >= 80
              ? t.audit.scoreHigh
              : auditResult.score >= 55
                ? t.audit.scoreMedium
                : t.audit.scoreLow}
          </span>
        </div>

        <div className="w-full flex-1 space-y-4">
          <div>
            <h3 className="text-base font-bold text-[var(--theme-contrast)] mb-1.5">
              {t.audit.summaryTitle}
            </h3>
            <p className="text-[var(--theme-contrast)]/90 text-sm leading-relaxed">
              {auditResult.ai_summary}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pt-3.5 border-t border-[var(--theme-border)]">
            <div className="text-xs text-[var(--theme-contrast)]/75">
              {t.audit.recommendedService}{' '}
              <strong className="text-[var(--theme-contrast)]">
                {translatedPackage}
              </strong>
            </div>

            <button
              type="button"
              onClick={onSwitchToProposal}
              className="w-full sm:w-auto h-11 sm:h-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 sm:py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              <span>{t.audit.goToProposal}</span>
              <ArrowRight size={14} className="shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. İletişim Bilgileri */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[var(--theme-canvas)] p-5 rounded-2xl border border-[var(--theme-border)] flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--theme-contrast)]/70 flex items-center gap-2">
              <Phone size={15} className="text-[var(--theme-primary)]" />
              {t.audit.phone}
            </span>
            {effectivePhone && (
              <button
                type="button"
                onClick={() => onCopyValue(effectivePhone)}
                className="text-xs text-[var(--theme-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                {copiedItem === effectivePhone ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedItem === effectivePhone ? t.audit.copied : t.audit.copy}</span>
              </button>
            )}
          </div>

          {effectivePhone ? (
            <div className="space-y-3">
              <a
                href={`tel:${effectivePhone}`}
                className="block text-base font-bold text-[var(--theme-contrast)] hover:text-[var(--theme-primary)]"
              >
                {effectivePhone}
              </a>
              <a
                href={`https://wa.me/${formatWhatsAppNumber(effectivePhone)}`}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto h-10 sm:h-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-1.5 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-semibold"
              >
                <MessageSquare size={13} />
                <span>{t.audit.openWhatsApp}</span>
              </a>
            </div>
          ) : (
            <p className="text-sm text-[var(--theme-contrast)]/55 py-2">
              {t.audit.noPhone}
            </p>
          )}
        </div>

        <div className="bg-[var(--theme-canvas)] p-5 rounded-2xl border border-[var(--theme-border)] flex flex-col justify-between space-y-3">
          <span className="text-xs font-semibold text-[var(--theme-contrast)]/70 flex items-center gap-2">
            <Globe size={15} className="text-[var(--theme-primary)]" />
            {t.audit.website}
          </span>

          {hasWebsite ? (
            <div className="space-y-2">
              {effectiveWebsite ? (
                <a
                  href={effectiveWebsite.startsWith('http') ? effectiveWebsite : `https://${effectiveWebsite}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--theme-contrast)] hover:text-[var(--theme-primary)] break-all"
                >
                  <span className="line-clamp-1">{effectiveWebsite.replace(/^https?:\/\//, '')}</span>
                  <ExternalLink size={14} className="shrink-0" />
                </a>
              ) : (
                <p className="text-sm font-bold text-[var(--theme-contrast)]">{t.audit.siteActive}</p>
              )}
              <p className="text-xs text-[var(--theme-contrast)]/70">
                {auditResult.cms_platform
                  ? `${t.audit.cmsPrefix} ${translateCmsPlatform(auditResult.cms_platform, language)}`
                  : t.audit.siteActiveDesc}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-bold text-amber-500">
                {t.audit.noWebsiteTitle}
              </p>
              <button
                type="button"
                onClick={onOpenDemoSite}
                className="text-xs font-semibold text-[var(--theme-primary)] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <LayoutTemplate size={13} />
                <span>{t.audit.createDemoSite}</span>
              </button>
            </div>
          )}
        </div>

        <div className="bg-[var(--theme-canvas)] p-5 rounded-2xl border border-[var(--theme-border)] flex flex-col justify-between space-y-3">
          <span className="text-xs font-semibold text-[var(--theme-contrast)]/70 flex items-center gap-2">
            <Mail size={15} className="text-[var(--theme-primary)]" />
            {t.audit.emailAndSocial}
          </span>

          <div className="space-y-2">
            {effectiveEmail ? (
              <div className="flex items-center justify-between gap-2">
                <a
                  href={`mailto:${effectiveEmail}`}
                  className="text-sm font-semibold text-[var(--theme-contrast)] hover:text-[var(--theme-primary)] truncate"
                >
                  {effectiveEmail}
                </a>
                <button
                  type="button"
                  onClick={() => onCopyValue(effectiveEmail)}
                  className="text-xs text-[var(--theme-contrast)]/70 hover:text-[var(--theme-contrast)] cursor-pointer shrink-0"
                >
                  {copiedItem === effectiveEmail ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
            ) : (
              <p className="text-xs text-[var(--theme-contrast)]/55">{t.audit.noEmail}</p>
            )}

            {Object.keys(socialLinks).length > 0 ? (
              <div className="flex flex-wrap gap-2.5 pt-1.5">
                {Object.entries(socialLinks).map(([platform, link]) => (
                  <a
                    key={platform}
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] border border-[var(--theme-border)] text-xs font-medium text-[var(--theme-contrast)] capitalize"
                  >
                    <span>{platform}</span>
                    <ExternalLink size={11} />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[var(--theme-contrast)]/55">{t.audit.noSocial}</p>
            )}
          </div>
        </div>
      </div>

      {/* 3. Ayrı Butonlarla Açılan Detay Bölümleri */}
      <div className="space-y-3.5 pt-1">
        <div className="bg-[var(--theme-canvas)] rounded-2xl border border-[var(--theme-border)] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowOpportunities(!showOpportunities)}
            className="w-full px-4 py-4 sm:px-6 flex items-center justify-between gap-3 text-left hover:bg-[var(--theme-muted)]/30 transition-colors cursor-pointer"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="text-sm font-bold text-[var(--theme-contrast)]">
                {t.audit.gapsTitle}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--theme-surface)] text-[var(--theme-contrast)] border border-[var(--theme-border)] whitespace-nowrap">
                {t.audit.itemsCount(opportunities.length)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--theme-primary)] shrink-0 whitespace-nowrap">
              <span className="sm:hidden">{showOpportunities ? t.audit.hide : t.audit.showShort}</span>
              <span className="hidden sm:inline">{showOpportunities ? t.audit.hide : t.audit.showDetails}</span>
              {showOpportunities ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          </button>

          {showOpportunities && (
            <div className="px-4 pb-4 sm:px-6 sm:pb-6 pt-2 border-t border-[var(--theme-border)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                {opportunities.map((opp, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] text-xs font-medium text-[var(--theme-contrast)] flex items-start gap-2.5"
                  >
                    <CheckCircle2 size={15} className="text-[var(--theme-primary)] shrink-0 mt-0.5" />
                    <span>{opp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {hasWebsite && (
          <div className="bg-[var(--theme-canvas)] rounded-2xl border border-[var(--theme-border)] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowTechnicalChecklist(!showTechnicalChecklist)}
              className="w-full px-4 py-4 sm:px-6 flex items-center justify-between gap-3 text-left hover:bg-[var(--theme-muted)]/30 transition-colors cursor-pointer"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-sm font-bold text-[var(--theme-contrast)]">
                  {t.audit.checklistTitle}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--theme-surface)] text-[var(--theme-contrast)] border border-[var(--theme-border)] whitespace-nowrap">
                  {t.audit.missingOfTotal(missingCount, checkItems.length)}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--theme-primary)] shrink-0 whitespace-nowrap">
                <span className="sm:hidden">{showTechnicalChecklist ? t.audit.hide : t.audit.showShort}</span>
                <span className="hidden sm:inline">{showTechnicalChecklist ? t.audit.hide : t.audit.showDetails}</span>
                {showTechnicalChecklist ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </span>
            </button>

            {showTechnicalChecklist && (
              <div className="px-4 pb-4 sm:px-6 sm:pb-6 pt-3 border-t border-[var(--theme-border)]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {checkItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="px-4 py-3 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] text-xs flex items-center justify-between"
                    >
                      <span className="font-medium text-[var(--theme-contrast)]">{item.label}</span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-bold ${
                          item.ok ? 'text-[var(--theme-primary)]' : 'text-rose-500'
                        }`}
                      >
                        {item.ok ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {item.ok ? item.okText : item.failText}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
