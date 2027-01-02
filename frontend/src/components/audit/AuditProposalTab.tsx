import React, { useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  KeyRound,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  UserCheck
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AuditProposalTabProps {
  tone: string;
  onToneChange: (val: string) => void;
  focusService: string;
  onFocusServiceChange: (val: string) => void;
  senderName: string;
  onSenderNameChange: (val: string) => void;
  agencyName: string;
  onAgencyNameChange: (val: string) => void;
  senderEmail?: string | null;
  aiConfigured: boolean;
  apiKeyInput: string;
  onApiKeyInputChange: (val: string) => void;
  isSavingApiKey: boolean;
  onSaveApiKey: (e: React.FormEvent) => void;
  isGeneratingPitch: boolean;
  onGenerateAiPitch: () => void;
  proposalMessage: string;
  onProposalMessageChange: (val: string) => void;
  copied: boolean;
  onCopyPitch: () => void;
}

export const AuditProposalTab: React.FC<AuditProposalTabProps> = ({
  tone,
  onToneChange,
  focusService,
  onFocusServiceChange,
  senderName,
  onSenderNameChange,
  agencyName,
  onAgencyNameChange,
  senderEmail,
  aiConfigured,
  apiKeyInput,
  onApiKeyInputChange,
  isSavingApiKey,
  onSaveApiKey,
  isGeneratingPitch,
  onGenerateAiPitch,
  proposalMessage,
  onProposalMessageChange,
  copied,
  onCopyPitch
}) => {
  const { t } = useLanguage();
  const [showMessageSettings, setShowMessageSettings] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);

  return (
    <div className="space-y-5">
      {/* Tekil Teklif Mesajı Kutusu */}
      <div className="bg-[var(--theme-canvas)] p-4 sm:p-6 rounded-2xl border border-[var(--theme-border)] space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--theme-contrast)]/80 mb-2">
            {t.audit.proposalLabel}
          </label>

          <textarea
            rows={8}
            value={proposalMessage}
            onChange={e => onProposalMessageChange(e.target.value)}
            className="w-full text-sm text-[var(--theme-contrast)] font-sans leading-relaxed bg-[var(--theme-surface)] p-4 rounded-xl border border-[var(--theme-border)] focus:outline-none focus:border-[var(--theme-primary)] resize-y"
          />
        </div>

        {/* Metnin Altında: Mesaj Ayarları ve Kopyala Butonu */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowMessageSettings(v => !v)}
            className="w-full sm:w-auto h-11 sm:h-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-xs font-semibold text-[var(--theme-contrast)] border border-[var(--theme-border)] whitespace-nowrap transition-colors cursor-pointer"
          >
            <SlidersHorizontal size={14} className="text-[var(--theme-primary)] shrink-0" />
            <span>{t.audit.messageSettings}</span>
            {showMessageSettings ? <ChevronUp size={14} className="shrink-0" /> : <ChevronDown size={14} className="shrink-0" />}
          </button>

          <button
            type="button"
            onClick={onCopyPitch}
            className="w-full sm:w-auto h-11 sm:h-auto inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
          >
            {copied ? <Check size={15} className="shrink-0" /> : <Copy size={15} className="shrink-0" />}
            <span>{copied ? t.audit.copied : t.audit.copyMessage}</span>
          </button>
        </div>
      </div>

      {/* Açılır Mesaj Ayarları ve Gönderen Bilgileri */}
      {showMessageSettings && (
        <div className="bg-[var(--theme-canvas)] p-4 sm:p-6 rounded-2xl border border-[var(--theme-border)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--theme-border)]">
            <span className="text-sm font-bold text-[var(--theme-contrast)]">
              {t.audit.messageSettings}
            </span>
            <button
              type="button"
              onClick={() => setShowApiKeyModal(!showApiKeyModal)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)] text-xs font-medium text-[var(--theme-contrast)] border border-[var(--theme-border)] cursor-pointer"
            >
              <KeyRound size={13} />
              <span>{aiConfigured ? t.audit.geminiConfigured : t.audit.geminiKey}</span>
              {showApiKeyModal ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>

          {showApiKeyModal && (
            <form
              onSubmit={e => {
                onSaveApiKey(e);
                setShowApiKeyModal(false);
              }}
              className="p-4 bg-[var(--theme-surface)] rounded-xl border border-[var(--theme-border)] space-y-2.5 text-xs"
            >
              <div className="font-semibold text-[var(--theme-contrast)]">
                {t.audit.geminiKeyHeading}
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={e => onApiKeyInputChange(e.target.value)}
                  placeholder={t.audit.geminiKeyPlaceholder}
                  className="flex-1 bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2 text-sm text-[var(--theme-contrast)] focus:outline-none focus:border-[var(--theme-primary)]"
                />
                <button
                  type="submit"
                  disabled={isSavingApiKey}
                  className="h-11 sm:h-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] font-semibold cursor-pointer disabled:opacity-50"
                >
                  {isSavingApiKey ? t.audit.saving : t.audit.save}
                </button>
              </div>
            </form>
          )}

          {/* Gönderen Bilgileri (Kullanıcının Kayıt Bilgileriyle Otomatik Dolu) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[var(--theme-contrast)] flex items-center gap-1.5">
                <UserCheck size={14} className="text-[var(--theme-primary)]" />
                <span>{t.audit.senderDetails}</span>
              </span>
              {senderEmail && (
                <span className="text-[11px] text-[var(--theme-contrast)]/65">
                  {t.audit.accountPrefix} {senderEmail}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--theme-contrast)]/80 mb-1">
                  {t.audit.senderName}
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={e => onSenderNameChange(e.target.value)}
                  placeholder={t.audit.senderName}
                  className="w-full bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2 text-sm text-[var(--theme-contrast)] focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--theme-contrast)]/80 mb-1">
                  {t.audit.senderCompany}
                </label>
                <input
                  type="text"
                  value={agencyName}
                  onChange={e => onAgencyNameChange(e.target.value)}
                  placeholder={t.audit.senderCompany}
                  className="w-full bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2 text-sm text-[var(--theme-contrast)] focus:outline-none focus:border-[var(--theme-primary)]"
                />
              </div>
            </div>
          </div>

          {/* Üslup ve Hizmet Ayarları */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--theme-border)]">
            <div>
              <label className="block text-xs font-semibold text-[var(--theme-contrast)] mb-1.5">
                {t.audit.toneLabel}
              </label>
              <select
                value={tone}
                onChange={e => onToneChange(e.target.value)}
                className="w-full bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--theme-contrast)] focus:outline-none cursor-pointer"
              >
                <option value="kurumsal">{t.audit.toneProfessional}</option>
                <option value="samimi">{t.audit.toneFriendly}</option>
                <option value="ikna_edici">{t.audit.tonePersuasive}</option>
                <option value="kisa_net">{t.audit.toneConcise}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--theme-contrast)] mb-1.5">
                {t.audit.focusLabel}
              </label>
              <select
                value={focusService}
                onChange={e => onFocusServiceChange(e.target.value)}
                className="w-full bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--theme-contrast)] focus:outline-none cursor-pointer"
              >
                <option value="auto">{t.audit.focusAuto}</option>
                <option value="web_tasarim">{t.audit.focusWeb}</option>
                <option value="yerel_seo">{t.audit.focusSeo}</option>
                <option value="performans_reklam">{t.audit.focusAds}</option>
                <option value="e_ticaret">{t.audit.focusEcommerce}</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onGenerateAiPitch}
              disabled={isGeneratingPitch}
              className="w-full sm:w-auto h-11 sm:h-auto inline-flex items-center justify-center gap-2 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] font-semibold py-2.5 px-6 rounded-xl text-sm transition-colors cursor-pointer disabled:opacity-50"
            >
              <Sparkles size={16} className={isGeneratingPitch ? 'animate-spin' : ''} />
              <span>{isGeneratingPitch ? t.audit.regenerating : t.audit.regenerateMessage}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
