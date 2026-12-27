import React, { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';

export type UiLanguage = 'tr' | 'en';

interface LanguageOption {
  id: UiLanguage;
  code: string;
  label: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'tr', code: 'TR', label: 'Türkçe' },
  { id: 'en', code: 'EN', label: 'English' },
];

interface LanguageSelectorProps {
  language: UiLanguage;
  onChange: (lang: UiLanguage) => void;
  variant?: 'nav' | 'standalone' | 'compact';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  language,
  onChange,
  variant = 'standalone',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    LANGUAGE_OPTIONS.find(opt => opt.id === language) || LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      {variant === 'nav' ? (
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label="Dil seçimi"
          className={`flex items-center h-8 gap-1.5 lg:px-2.5 xl:px-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            isOpen
              ? 'bg-[var(--theme-surface)] text-[var(--theme-contrast)]'
              : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-surface)]'
          }`}
        >
          <Globe size={15} className="text-[var(--theme-primary)] shrink-0" />
          <span className="hidden xl:inline">{current.label}</span>
          <span className="xl:hidden">{current.code}</span>
          <ChevronDown
            size={14}
            className={`text-[var(--theme-contrast)]/65 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      ) : variant === 'compact' ? (
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label="Dil seçimi"
          className="flex items-center h-10 gap-1.5 px-2.5 rounded-xl bg-[var(--theme-canvas)] hover:bg-[var(--theme-muted)]/60 border border-[var(--theme-border)] text-xs font-bold text-[var(--theme-contrast)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <Globe size={15} className="text-[var(--theme-primary)] shrink-0" />
          <span>{current.code}</span>
          <ChevronDown
            size={13}
            className={`text-[var(--theme-contrast)]/65 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-label="Dil seçimi"
          className="flex items-center h-9 gap-2 px-3 rounded-xl bg-[var(--theme-surface)] hover:bg-[var(--theme-muted)]/60 border border-[var(--theme-border)] text-xs font-semibold text-[var(--theme-contrast)] shadow-sm transition-colors cursor-pointer"
        >
          <Globe size={14} className="text-[var(--theme-primary)] shrink-0" />
          <span>{current.label}</span>
          <span className="px-1.5 py-0.5 rounded-md bg-[var(--theme-canvas)] border border-[var(--theme-border)] text-[10px] font-bold text-[var(--theme-primary)]">
            {current.code}
          </span>
          <ChevronDown
            size={13}
            className={`text-[var(--theme-contrast)]/65 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      )}

      {isOpen && (
        <div
          role="listbox"
          aria-label="Diller"
          className="absolute right-0 top-[calc(100%+8px)] w-44 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl p-1.5 shadow-xl z-[70] space-y-1"
        >
          {LANGUAGE_OPTIONS.map(opt => {
            const isActive = opt.id === language;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => {
                  onChange(opt.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-canvas)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center w-6 h-5 rounded text-[10px] font-bold border ${
                      isActive
                        ? 'bg-white/15 border-white/25 text-[var(--theme-on-primary)]'
                        : 'bg-[var(--theme-canvas)] border-[var(--theme-border)] text-[var(--theme-contrast)]/80'
                    }`}
                  >
                    {opt.code}
                  </span>
                  <span>{opt.label}</span>
                </div>
                {isActive && <Check size={14} className="shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
