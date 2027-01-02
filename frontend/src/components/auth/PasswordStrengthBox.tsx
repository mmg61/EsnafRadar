import React from 'react';
import { Check, Circle } from 'lucide-react';
import { getPasswordScore } from './passwordUtils';
import { useLanguage } from '../../i18n/LanguageContext';

interface PasswordStrengthBoxProps {
  password: string;
}

export const PasswordStrengthBox: React.FC<PasswordStrengthBoxProps> = ({ password }) => {
  const { t } = useLanguage();
  if (!password) return null;
  const score = getPasswordScore(password);

  return (
    <div className="mt-2.5 p-3 bg-[var(--theme-canvas)] rounded-xl border border-[var(--theme-border)] space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--theme-contrast)]/80">{t.passwordStrength.label}</span>
        <span className="font-bold text-[var(--theme-contrast)]">
          {score === 4 ? t.passwordStrength.strong : score >= 2 ? t.passwordStrength.medium : t.passwordStrength.weak}
        </span>
      </div>
      <div className="flex gap-1.5 h-1.5">
        {[1, 2, 3, 4].map(step => (
          <div
            key={step}
            className={`flex-1 rounded-full ${
              score >= step ? 'bg-[var(--theme-primary)]' : 'bg-[var(--theme-muted)]'
            }`}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] pt-1">
        <span className={`flex items-center gap-1 ${password.length >= 8 ? 'text-[var(--theme-contrast)] font-semibold' : 'text-[var(--theme-contrast)]/55'}`}>
          {password.length >= 8 ? <Check size={12} className="shrink-0" /> : <Circle size={8} className="shrink-0" />} {t.passwordStrength.minLen}
        </span>
        <span className={`flex items-center gap-1 ${/[A-Z]/.test(password) ? 'text-[var(--theme-contrast)] font-semibold' : 'text-[var(--theme-contrast)]/55'}`}>
          {/[A-Z]/.test(password) ? <Check size={12} className="shrink-0" /> : <Circle size={8} className="shrink-0" />} {t.passwordStrength.upper}
        </span>
        <span className={`flex items-center gap-1 ${/[a-z]/.test(password) ? 'text-[var(--theme-contrast)] font-semibold' : 'text-[var(--theme-contrast)]/55'}`}>
          {/[a-z]/.test(password) ? <Check size={12} className="shrink-0" /> : <Circle size={8} className="shrink-0" />} {t.passwordStrength.lower}
        </span>
        <span className={`flex items-center gap-1 ${/\d/.test(password) ? 'text-[var(--theme-contrast)] font-semibold' : 'text-[var(--theme-contrast)]/55'}`}>
          {/\d/.test(password) ? <Check size={12} className="shrink-0" /> : <Circle size={8} className="shrink-0" />} {t.passwordStrength.digit}
        </span>
      </div>
    </div>
  );
};
