import React, { useState } from 'react';
import {
  API_BASE_URL,
  scanMerchants,
  auditMerchant,
  getUserProfile,
  saveLead,
  getSavedLeads
} from './api';
import { getSavedTheme, applyAndSaveTheme, updateFaviconForTheme, type ThemeId } from './theme';
import type { AuditResult, Merchant } from './types';
import MapRadar from './components/MapRadar';
import { SavedLeadsCRM } from './components/SavedLeadsCRM';
import { UserProfileView } from './components/UserProfileView';
import { AuditModal } from './components/AuditModal';
import { AuthScreen } from './components/AuthScreen';
import { SettingsView } from './components/SettingsView';
import { LanguageSelector } from './components/LanguageSelector';
import { useLanguage } from './i18n/LanguageContext';
import { translateCategoryLabel } from './i18n/translations';
import {
  Radar,
  Search,
  User,
  Compass,
  Users,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Menu,
  X,
  Globe
} from 'lucide-react';

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => getSavedTheme());
  const { language: uiLanguage, setLanguage: setUiLanguage, t } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  React.useEffect(() => {
    applyAndSaveTheme(currentTheme);
  }, [currentTheme]);

  React.useEffect(() => {
    const syncThemeFromDevice = () => {
      const latest = getSavedTheme();
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', latest);
        updateFaviconForTheme(latest);
      }
      setCurrentTheme(prev => (prev === latest ? prev : latest));
    };

    window.addEventListener('storage', syncThemeFromDevice);
    window.addEventListener('pageshow', syncThemeFromDevice);
    window.addEventListener('focus', syncThemeFromDevice);
    return () => {
      window.removeEventListener('storage', syncThemeFromDevice);
      window.removeEventListener('pageshow', syncThemeFromDevice);
      window.removeEventListener('focus', syncThemeFromDevice);
    };
  }, []);

  React.useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleSelectTheme = (theme: ThemeId) => {
    setCurrentTheme(theme);
    applyAndSaveTheme(theme);
  };

  // Tarayıcı sekmesi açık olduğu sürece arka uçla bağlantıyı koru; yerel masaüstü modunda sekme kapanınca sunucuları kapat
  React.useEffect(() => {
    let ws: WebSocket | null = null;
    let pingInterval: ReturnType<typeof setInterval> | null = null;
    let isUnmounting = false;

    const wsBaseUrl = API_BASE_URL.replace(/^http/i, 'ws');

    const sendHeartbeat = () => {
      fetch(`${API_BASE_URL}/api/heartbeat`, { method: 'POST', keepalive: true }).catch(() => {});
    };

    const connectKeepAlive = () => {
      if (isUnmounting) return;
      sendHeartbeat();
      try {
        ws = new WebSocket(`${wsBaseUrl}/api/keepalive`);
        ws.onopen = () => {
          sendHeartbeat();
        };
        ws.onclose = () => {
          if (!isUnmounting) {
            setTimeout(connectKeepAlive, 1500);
          }
        };
        } catch {
    // Baglanti hatasinda sessizce devam et
  }
    };

    connectKeepAlive();
    pingInterval = setInterval(() => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send('ping');
      } else {
        sendHeartbeat();
      }
    }, 5000);

    const handlePageHide = () => {
      isUnmounting = true;
      if (ws) {
        try {
          ws.close();
          } catch {
    // Baglanti hatasinda sessizce devam et
  }
      }
      if (navigator.sendBeacon) {
        navigator.sendBeacon(`${API_BASE_URL}/api/tab-closed`);
      }
    };

    window.addEventListener('pagehide', handlePageHide);
    return () => {
      isUnmounting = true;
      window.removeEventListener('pagehide', handlePageHide);
      if (pingInterval) clearInterval(pingInterval);
      if (ws) {
        try {
          ws.close();
          } catch {
    // Baglanti hatasinda sessizce devam et
  }
      }
    };
  }, []);

  // Radar state (Son kalınan konumu ve yarıçapı hatırla)
  const [isScanning, setIsScanning] = useState(false);
  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [center, setCenter] = useState<[number, number]>(() => {
    try {
      const raw = localStorage.getItem('esnafradar_last_location');
      if (raw) {
        const parsed = JSON.parse(raw) as { lat?: unknown; lon?: unknown };
        if (
          typeof parsed.lat === 'number' &&
          typeof parsed.lon === 'number' &&
          Number.isFinite(parsed.lat) &&
          Number.isFinite(parsed.lon) &&
          parsed.lat >= -90 &&
          parsed.lat <= 90 &&
          parsed.lon >= -180 &&
          parsed.lon <= 180
        ) {
          return [parsed.lat, parsed.lon];
        }
      }
    } catch {
      // Gecersiz kayitta varsayilan konumu kullan
    }
    return [40.990, 29.025];
  });
  const [radius, setRadius] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('esnafradar_last_location');
      if (raw) {
        const parsed = JSON.parse(raw) as { radius?: unknown };
        if (
          typeof parsed.radius === 'number' &&
          Number.isFinite(parsed.radius) &&
          parsed.radius >= 100 &&
          parsed.radius <= 2500
        ) {
          return parsed.radius;
        }
      }
    } catch {
      // Varsayilan yaricapi kullan
    }
    return 500;
  });

  React.useEffect(() => {
    try {
      localStorage.setItem(
        'esnafradar_last_location',
        JSON.stringify({ lat: center[0], lon: center[1], radius })
      );
    } catch {
      // Depolama doluysa sessizce gec
    }
  }, [center, radius]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterOnlyNoWebsite, setFilterOnlyNoWebsite] = useState<boolean>(false);
  const [filterOnlyWithPhone, setFilterOnlyWithPhone] = useState<boolean>(false);
  const [hideCorporateChains, setHideCorporateChains] = useState<boolean>(false);
  const [visibleRows, setVisibleRows] = useState<number>(3);
  const [gridCols, setGridCols] = useState<number>(() => {
    if (typeof window === 'undefined') return 5;
    if (window.innerWidth >= 1024) return 5;
    if (window.innerWidth >= 768) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  });

  React.useEffect(() => {
    const updateCols = () => {
      if (window.innerWidth >= 1024) {
        setGridCols(5);
        setIsMobileMenuOpen(false);
      } else if (window.innerWidth >= 768) {
        setGridCols(3);
      } else if (window.innerWidth >= 640) {
        setGridCols(2);
      } else {
        setGridCols(1);
      }
    };
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  // Toast bildirim state
  const [appToast, setAppToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const showAppToast = (type: 'success' | 'error', message: string) => {
    setAppToast({ type, message });
    setTimeout(() => setAppToast(null), 3500);
  };

  // Tab & CRM state
  const [activeTab, setActiveTab] = useState<'radar' | 'crm' | 'profile' | 'settings'>('radar');
  const [isSavingLead, setIsSavingLead] = useState(false);
  const [saveLeadSuccess, setSaveLeadSuccess] = useState(false);
  const [savedLeadCount, setSavedLeadCount] = useState(0);
  const [dueReminderCount, setDueReminderCount] = useState(0);
  const notifiedLeadIdsRef = React.useRef<Set<number>>(new Set());

  const checkDueReminders = React.useCallback(async (activeToken: string) => {
    try {
      const leads = await getSavedLeads(activeToken);
      setSavedLeadCount(leads.length);
      const now = Date.now();
      const due = leads.filter(
        l => l.reminder_at && !l.reminder_completed && new Date(l.reminder_at).getTime() <= now
      );
      setDueReminderCount(due.length);
      for (const item of due) {
        if (!notifiedLeadIdsRef.current.has(item.id)) {
          notifiedLeadIdsRef.current.add(item.id);
          const msg = t.radar.reminderDueMsg(
            item.merchant?.name || t.radar.reminderFallbackName,
            item.reminder_note || t.radar.reminderFallbackNote
          );
          showAppToast('success', msg);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(t.radar.notificationTitle, { body: msg });
              } catch {
    // Baglanti hatasinda sessizce devam et
  }
          }
        }
      }
      } catch {
    // Baglanti hatasinda sessizce devam et
  }
  }, [t]);

  React.useEffect(() => {
    if (!token) return;
    const initialTimer = setTimeout(() => {
      void checkDueReminders(token);
    }, 0);
    const interval = setInterval(() => {
      void checkDueReminders(token);
    }, 45000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [token, checkDueReminders]);

  // Audit state
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);

  // Açılışta oturum (JWT token) doğrulama ve kayıtlı müşteri sayısını yükleme
  React.useEffect(() => {
    if (!token) return;
    getUserProfile(token)
      .then(profile => {
        if (typeof profile.saved_leads_count === 'number') {
          setSavedLeadCount(profile.saved_leads_count);
        }
      })
      .catch(() => {
        setToken(null);
        localStorage.removeItem('token');
        setMerchants([]);
        setAuditResult(null);
        setActiveTab('radar');
        setSessionError(t.radar.toastSessionExpired);
      });
  }, [token, t]);

  const handleAudit = async (merchant: Merchant, forceRefresh: boolean = false) => {
    if (!token) return;
    setIsAuditing(true);
    setAuditResult(null);
    setSaveLeadSuccess(false);
    try {
      const result = await auditMerchant(
        merchant.osm_id,
        merchant.name,
        merchant.website || null,
        token,
        merchant.category_label || merchant.category || undefined,
        forceRefresh,
        merchant.phone || null
      );
      const verifiedWebsite =
        result.discovered_website || (result.has_website ? merchant.website : undefined);
      const enrichedMerchant: Merchant = {
        ...merchant,
        website: verifiedWebsite,
        website_source: result.website_source || merchant.website_source,
        phone:
          merchant.phone ||
          result.scraped_whatsapp ||
          (result.scraped_phones && result.scraped_phones.length > 0 ? result.scraped_phones[0] : undefined),
        email:
          merchant.email ||
          (result.scraped_emails && result.scraped_emails.length > 0 ? result.scraped_emails[0] : undefined),
        instagram:
          merchant.instagram ||
          (result.social_links && result.social_links.instagram ? result.social_links.instagram : undefined)
      };
      setMerchants(prev =>
        prev.map(m => (m.osm_id === merchant.osm_id ? enrichedMerchant : m))
      );
      setAuditResult({ ...result, merchantName: merchant.name, merchant: enrichedMerchant });
    } catch (err: unknown) {
      showAppToast('error', err instanceof Error ? err.message : t.radar.toastAuditError);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleSaveLead = async () => {
    if (!token || !auditResult || !auditResult.merchant) return;
    setIsSavingLead(true);
    try {
      await saveLead(
        {
          osm_id: auditResult.merchant.osm_id,
          name: auditResult.merchant.name,
          latitude: auditResult.merchant.latitude || center[0],
          longitude: auditResult.merchant.longitude || center[1],
          category: auditResult.merchant.category,
          phone:
            auditResult.merchant.phone ||
            (auditResult.scraped_phones && auditResult.scraped_phones.length > 0 ? auditResult.scraped_phones[0] : undefined),
          email:
            auditResult.merchant.email ||
            (auditResult.scraped_emails && auditResult.scraped_emails.length > 0 ? auditResult.scraped_emails[0] : undefined),
          website: auditResult.merchant.website || auditResult.discovered_website,
          address: auditResult.merchant.address,
          opportunity_score: auditResult.score,
          audit_data: auditResult
        },
        token
      );
      setSaveLeadSuccess(true);
      const profile = await getUserProfile(token).catch(() => null);
      if (profile && typeof profile.saved_leads_count === 'number') {
        setSavedLeadCount(profile.saved_leads_count);
      } else {
        setSavedLeadCount(prev => prev + 1);
      }
      showAppToast('success', t.radar.toastLeadSaved(auditResult.merchant.name));
      setTimeout(() => setSaveLeadSuccess(false), 3000);
    } catch (err: unknown) {
      showAppToast('error', err instanceof Error ? err.message : t.radar.toastLeadSaveError);
    } finally {
      setIsSavingLead(false);
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        position => {
          setCenter([
            parseFloat(position.coords.latitude.toFixed(6)),
            parseFloat(position.coords.longitude.toFixed(6))
          ]);
          showAppToast('success', t.radar.toastLocationApplied);
        },
        () => {
          showAppToast('error', t.radar.toastLocationError);
        }
      );
    } else {
      showAppToast('error', t.radar.toastLocationUnsupported);
    }
  };

  const handleLogout = () => {
    setIsMobileMenuOpen(false);
    setToken(null);
    localStorage.removeItem('token');
    setMerchants([]);
    setAuditResult(null);
    setActiveTab('radar');
    setSessionError(null);
  };

  const handleScan = async (customCenter?: [number, number], customRadius?: number, customCat?: string) => {
    if (!token) return;
    const targetLat = customCenter ? customCenter[0] : center[0];
    const targetLon = customCenter ? customCenter[1] : center[1];
    const targetRadius = customRadius ?? radius;
    const targetCategory = customCat ?? selectedCategory;

    setIsScanning(true);
    setMerchants([]);
    setVisibleRows(3);
    try {
      const results = await scanMerchants(targetLat, targetLon, targetRadius, token, targetCategory);
      setMerchants(results);
      showAppToast('success', t.radar.toastScanSuccess(results.length));
    } catch (err: unknown) {
      showAppToast('error', err instanceof Error ? err.message : t.radar.toastScanError);
    } finally {
      setIsScanning(false);
    }
  };

  const filteredMerchants = merchants.filter(m => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      m.name.toLowerCase().includes(q) ||
      (m.category_label && m.category_label.toLowerCase().includes(q)) ||
      (m.category && m.category.toLowerCase().includes(q));
    const matchesNoWeb = !filterOnlyNoWebsite || !m.website;
    const matchesPhone = !filterOnlyWithPhone || Boolean(m.phone);
    const matchesChain = !hideCorporateChains || !m.is_corporate_chain;
    return matchesSearch && matchesNoWeb && matchesPhone && matchesChain;
  });

  const stepMerchantsCount = gridCols * 3;
  const visibleLimit = gridCols * visibleRows;
  const visibleMerchants = filteredMerchants.slice(0, visibleLimit);
  const remainingMerchantsCount = Math.max(0, filteredMerchants.length - visibleLimit);

  if (!token) {
    return (
      <AuthScreen
        initialError={sessionError}
        currentTheme={currentTheme}
        language={uiLanguage}
        onLanguageChange={setUiLanguage}
        onAuthSuccess={accessToken => {
          setToken(accessToken);
          localStorage.setItem('token', accessToken);
          setSessionError(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--theme-canvas)] text-[var(--theme-contrast)] relative">
      {/* Uygulama Bildirim Çubuğu (Toast) */}
      {appToast && (
        <div
          className={`fixed bottom-6 right-6 z-[9998] flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-semibold shadow-lg ${
            appToast.type === 'success'
              ? 'bg-[var(--theme-surface)] border-[var(--theme-border)] text-[var(--theme-contrast)]'
              : 'bg-rose-500/15 border-rose-500/30 text-rose-500'
          }`}
        >
          {appToast.type === 'success' ? (
            <CheckCircle2 size={16} className="text-[var(--theme-primary)] shrink-0" />
          ) : (
            <AlertCircle size={16} className="text-rose-500 shrink-0" />
          )}
          <span>{appToast.message}</span>
        </div>
      )}

      {/* İnceleme Yükleniyor Modal */}
      {isAuditing && (
        <div className="fixed inset-0 bg-black/50 z-[9999] flex items-center justify-center">
          <div className="bg-[var(--theme-canvas)] p-8 rounded-2xl border border-[var(--theme-border)] flex flex-col items-center max-w-md text-center shadow-xl">
            <Radar size={48} className="text-[var(--theme-primary)] animate-spin mb-4" />
            <h2 className="text-xl font-bold text-[var(--theme-contrast)]">{t.radar.auditingTitle}</h2>
            <p className="text-[var(--theme-contrast)]/75 mt-2 text-sm">
              {t.radar.auditingDesc}
            </p>
          </div>
        </div>
      )}

      {/* Gelişmiş Dijital Röntgen Sonuç Modalı */}
      {auditResult && (
        <AuditModal
          key={auditResult.merchant?.osm_id || auditResult.merchantName || 'audit-modal'}
          auditResult={auditResult}
          token={token}
          isSavingLead={isSavingLead}
          saveLeadSuccess={saveLeadSuccess}
          onClose={() => setAuditResult(null)}
          onSaveLead={handleSaveLead}
          onReAudit={() => auditResult.merchant && handleAudit(auditResult.merchant, true)}
          onAuditResultUpdate={updated => setAuditResult(updated)}
        />
      )}

      <header className="border-b border-[var(--theme-border)] bg-[var(--theme-surface)] sticky top-0 z-[1100]">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 xl:gap-5 min-w-0">
            <div className="flex items-center gap-2.5 text-[var(--theme-primary)] shrink-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center">
                <Radar size={18} />
              </div>
              <span className="text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">EsnafRadar</span>
            </div>

            {/* Masaüstü Navigasyon Sekmeleri */}
            <nav className="hidden lg:flex items-center h-[42px] gap-1 xl:gap-1.5 bg-[var(--theme-canvas)] p-1 rounded-xl border border-[var(--theme-border)]">
              <button
                type="button"
                onClick={() => setActiveTab('radar')}
                className={`flex items-center h-8 gap-2 lg:px-2.5 xl:px-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'radar'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-surface)]'
                }`}
              >
                <Compass size={16} className="shrink-0" />
                <span>{t.nav.mapRadar}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('crm')}
                className={`flex items-center h-8 gap-2 lg:px-2.5 xl:px-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'crm'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-surface)]'
                }`}
              >
                <Users size={16} className="shrink-0" />
                <span>{t.nav.savedLeads}</span>
                {dueReminderCount > 0 && (
                  <span
                    title={t.nav.dueReminderTitle(dueReminderCount)}
                    className="inline-flex items-center gap-1 bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full font-bold"
                  >
                    <Bell size={11} />
                    {dueReminderCount}
                  </span>
                )}
                {savedLeadCount > 0 && (
                  <span className="bg-[var(--theme-muted)] text-[var(--theme-contrast)] text-xs px-2 py-0.5 rounded-full font-bold border border-[var(--theme-border)]">
                    {savedLeadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`flex items-center h-8 gap-2 lg:px-2.5 xl:px-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-surface)]'
                }`}
              >
                <User size={16} className="shrink-0" />
                <span>{t.nav.profile}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`flex items-center h-8 gap-2 lg:px-2.5 xl:px-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-surface)]'
                }`}
              >
                <Settings size={16} className="shrink-0" />
                <span>{t.nav.settings}</span>
              </button>
              <span className="w-px h-5 bg-[var(--theme-border)] mx-0.5 shrink-0" aria-hidden="true" />
              <LanguageSelector
                language={uiLanguage}
                onChange={setUiLanguage}
                variant="nav"
              />
            </nav>
          </div>

          {/* Masaüstü Çıkış Butonu */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              className="group flex items-center h-[42px] gap-2 px-3.5 xl:px-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-canvas)] text-[var(--theme-contrast)]/80 hover:bg-[var(--theme-muted)] hover:text-[var(--theme-contrast)] transition-colors cursor-pointer font-semibold text-sm whitespace-nowrap shrink-0"
            >
              <LogOut size={16} className="transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
              <span>{t.nav.signOut}</span>
            </button>
          </div>

          {/* Mobil Üst Kontroller */}
          <div className="flex lg:hidden items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(prev => !prev)}
              aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={isMobileMenuOpen}
              className="relative w-10 h-10 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-canvas)] text-[var(--theme-contrast)] hover:bg-[var(--theme-muted)]/60 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <span className="relative w-5 h-5" aria-hidden="true">
                <Menu
                  size={20}
                  className={`absolute inset-0 transition-all duration-200 ease-out ${
                    isMobileMenuOpen ? 'opacity-0 rotate-90 scale-75' : 'opacity-100 rotate-0 scale-100'
                  }`}
                />
                <X
                  size={20}
                  className={`absolute inset-0 transition-all duration-200 ease-out ${
                    isMobileMenuOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-75'
                  }`}
                />
              </span>
              {dueReminderCount > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 transition-opacity duration-200 ${
                    isMobileMenuOpen ? 'opacity-0' : 'opacity-100'
                  }`}
                />
              )}
            </button>
          </div>
        </div>

        {/* Mobil Açılır Menü Çekmecesi */}
        <div
          className={`fixed inset-0 top-16 bg-black/45 backdrop-blur-[2px] z-[1050] lg:hidden transition-opacity duration-300 ease-out ${
            isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
        <div
          aria-hidden={!isMobileMenuOpen}
          className={`absolute inset-x-0 top-full z-[1100] lg:hidden grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out ${
            isMobileMenuOpen
              ? 'grid-rows-[1fr] opacity-100 visible pointer-events-auto'
              : 'grid-rows-[0fr] opacity-0 invisible pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <nav
              aria-label={t.nav.mobileNavAria}
              className={`border-t border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-3.5 shadow-2xl space-y-1.5 transition-transform duration-300 ease-out ${
                isMobileMenuOpen ? 'translate-y-0' : '-translate-y-2'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setActiveTab('radar');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full h-11 flex items-center justify-between gap-2 px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'radar'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-canvas)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Compass size={17} className="shrink-0" />
                  <span>{t.nav.mapRadar}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('crm');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full h-11 flex items-center justify-between gap-2 px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'crm'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-canvas)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Users size={17} className="shrink-0" />
                  <span>{t.nav.savedLeads}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  {dueReminderCount > 0 && (
                    <span className="inline-flex items-center gap-1 bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                      <Bell size={11} />
                      {dueReminderCount}
                    </span>
                  )}
                  {savedLeadCount > 0 && (
                    <span className="bg-[var(--theme-muted)] text-[var(--theme-contrast)] text-xs px-2 py-0.5 rounded-full font-bold border border-[var(--theme-border)]">
                      {savedLeadCount}
                    </span>
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('profile');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full h-11 flex items-center justify-between gap-2 px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'profile'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-canvas)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <User size={17} className="shrink-0" />
                  <span>{t.nav.profile}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('settings');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full h-11 flex items-center justify-between gap-2 px-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'settings'
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'text-[var(--theme-contrast)] hover:bg-[var(--theme-canvas)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Settings size={17} className="shrink-0" />
                  <span>{t.nav.settings}</span>
                </span>
              </button>

              {/* Mobil Dil Seçimi Satırı */}
              <div className="pt-2.5 mt-1 border-t border-[var(--theme-border)] flex items-center justify-between gap-3 px-1">
                <span className="flex items-center gap-2 text-xs font-semibold text-[var(--theme-contrast)]/80">
                  <Globe size={15} className="text-[var(--theme-primary)] shrink-0" />
                  <span>{t.langSelector.mobileLabel}</span>
                </span>
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--theme-canvas)] border border-[var(--theme-border)]">
                  <button
                    type="button"
                    onClick={() => setUiLanguage('tr')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      uiLanguage === 'tr'
                        ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                        : 'text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)]'
                    }`}
                  >
                    Türkçe (TR)
                  </button>
                  <button
                    type="button"
                    onClick={() => setUiLanguage('en')}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      uiLanguage === 'en'
                        ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                        : 'text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)]'
                    }`}
                  >
                    English (EN)
                  </button>
                </div>
              </div>

              {/* Mobil Çıkış Yap Butonu */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full h-11 flex items-center justify-center gap-2 px-4 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-canvas)] text-[var(--theme-contrast)] hover:bg-[var(--theme-muted)] transition-colors cursor-pointer font-semibold text-sm"
                >
                  <LogOut size={16} className="shrink-0" />
                  <span>{t.nav.signOut}</span>
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeTab === 'settings' ? (
          <SettingsView currentTheme={currentTheme} onApplyTheme={handleSelectTheme} />
        ) : activeTab === 'profile' ? (
          <UserProfileView
            token={token}
            onAccountDeleted={() => {
              handleLogout();
              setSessionError(t.radar.toastAccountDeleted);
            }}
          />
        ) : activeTab === 'crm' ? (
          <SavedLeadsCRM
            token={token}
            onLeadCountChange={setSavedLeadCount}
            onInspectMerchant={merchant => handleAudit(merchant)}
            onRemindersUpdated={() => checkDueReminders(token)}
          />
        ) : (
          <div className="space-y-6">
            {/* Üst Satır: Radar Kontrolü (Dar) ve Harita (Geniş) - Eşit Yükseklik */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
              <div className="lg:col-span-1 flex">
                <div className="w-full lg:min-h-[480px] bg-[var(--theme-surface)] p-5 rounded-xl border border-[var(--theme-border)] flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-[var(--theme-contrast)] flex items-center gap-2">
                        <Compass size={18} className="text-[var(--theme-primary)]" />
                        <span>{t.radar.title}</span>
                      </h2>
                      <button
                        onClick={handleGetLocation}
                        className="inline-flex items-center gap-1.5 text-xs bg-[var(--theme-canvas)] hover:bg-[var(--theme-muted)] px-3 py-1.5 rounded-lg text-[var(--theme-contrast)] border border-[var(--theme-border)] font-semibold transition-colors cursor-pointer"
                      >
                        <MapPin size={13} />
                        <span>{t.radar.locate}</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[var(--theme-contrast)] mb-1.5">
                        {t.radar.targetIndustry}
                      </label>
                      <select
                        value={selectedCategory}
                        onChange={e => setSelectedCategory(e.target.value)}
                        className="w-full bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-lg px-3 py-2.5 text-xs text-[var(--theme-contrast)] font-medium focus:outline-none focus:border-[var(--theme-primary)] cursor-pointer"
                      >
                        <option value="all">{t.radar.catAll}</option>
                        <option value="food">{t.radar.catFood}</option>
                        <option value="beauty">{t.radar.catBeauty}</option>
                        <option value="auto">{t.radar.catAuto}</option>
                        <option value="retail">{t.radar.catRetail}</option>
                        <option value="health">{t.radar.catHealth}</option>
                        <option value="services">{t.radar.catServices}</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[var(--theme-contrast)] mb-1.5">{t.radar.latitude}</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={center[0]}
                          onChange={e => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) setCenter([val, center[1]]);
                          }}
                          className="w-full bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-lg px-3 py-2 text-xs text-[var(--theme-contrast)] focus:outline-none focus:border-[var(--theme-primary)]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[var(--theme-contrast)] mb-1.5">{t.radar.longitude}</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={center[1]}
                          onChange={e => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) setCenter([center[0], val]);
                          }}
                          className="w-full bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-lg px-3 py-2 text-xs text-[var(--theme-contrast)] focus:outline-none focus:border-[var(--theme-primary)]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-[var(--theme-contrast)] mb-1.5">
                        <span className="font-semibold">{t.radar.radius}</span>
                        <span className="text-[var(--theme-primary)] font-bold">{t.radar.radiusValue(radius)}</span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="2500"
                        step="100"
                        value={radius}
                        onChange={e => setRadius(parseInt(e.target.value))}
                        className="w-full accent-[var(--theme-primary)] cursor-pointer"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => handleScan()}
                    disabled={isScanning || isAuditing}
                    className="w-full flex items-center justify-center gap-2 bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] font-semibold h-11 rounded-xl border border-[var(--theme-border)] transition-colors disabled:opacity-50 text-sm cursor-pointer"
                  >
                    {isScanning ? (
                      <span className="animate-pulse">{t.radar.scanning}</span>
                    ) : (
                      <>
                        <Search size={16} />
                        <span>{t.radar.startScan}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-3 flex">
                <MapRadar
                  center={center}
                  radius={radius}
                  merchants={filteredMerchants}
                  isScanning={isScanning}
                  onAudit={m => handleAudit(m)}
                  onCenterChange={setCenter}
                />
              </div>
            </div>

            {/* Alt Satır: Bulunan İşletmeler (Tam Genişlik & Basit Kutu Görünümü) */}
            <div className="bg-[var(--theme-surface)] p-6 rounded-xl border border-[var(--theme-border)] space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-[var(--theme-contrast)]">
                    {t.radar.discoveredTitle}
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[var(--theme-canvas)] text-[var(--theme-contrast)]/80 border border-[var(--theme-border)]">
                    {filteredMerchants.length}
                    {filteredMerchants.length !== merchants.length ? ` / ${merchants.length}` : ''}
                  </span>
                </div>

                {merchants.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search size={14} className="absolute left-3 top-2.5 text-[var(--theme-contrast)]/60" />
                      <input
                        type="text"
                        placeholder={t.radar.searchPlaceholder}
                        value={searchQuery}
                        onChange={e => {
                          setSearchQuery(e.target.value);
                          setVisibleRows(3);
                        }}
                        className="w-full bg-[var(--theme-canvas)] border border-[var(--theme-border)] rounded-lg pl-8 pr-3 py-1.5 text-xs text-[var(--theme-contrast)] placeholder-[var(--theme-contrast)]/45 focus:outline-none focus:border-[var(--theme-primary)]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFilterOnlyNoWebsite(v => !v);
                        setVisibleRows(3);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        filterOnlyNoWebsite
                          ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] border-[var(--theme-border)]'
                          : 'bg-[var(--theme-canvas)] text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)] border-[var(--theme-border)]'
                      }`}
                    >
                      {t.radar.filterNoWebsite}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFilterOnlyWithPhone(v => !v);
                        setVisibleRows(3);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        filterOnlyWithPhone
                          ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] border-[var(--theme-border)]'
                          : 'bg-[var(--theme-canvas)] text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)] border-[var(--theme-border)]'
                      }`}
                    >
                      {t.radar.filterHasPhone}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setHideCorporateChains(v => !v);
                        setVisibleRows(3);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        hideCorporateChains
                          ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] border-[var(--theme-border)]'
                          : 'bg-[var(--theme-canvas)] text-[var(--theme-contrast)]/80 hover:text-[var(--theme-contrast)] border-[var(--theme-border)]'
                      }`}
                    >
                      {t.radar.filterHideChains}
                    </button>
                  </div>
                )}
              </div>

              {merchants.length === 0 ? (
                <div className="py-10 text-center bg-[var(--theme-canvas)] rounded-xl border border-[var(--theme-border)]">
                  <p className="text-[var(--theme-contrast)]/70 text-xs">
                    {t.radar.emptyPrompt}
                  </p>
                </div>
              ) : filteredMerchants.length === 0 ? (
                <div className="py-10 text-center bg-[var(--theme-canvas)] rounded-xl border border-[var(--theme-border)]">
                  <p className="text-[var(--theme-contrast)]/70 text-xs">
                    {t.radar.emptyFiltered}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    {visibleMerchants.map(m => (
                      <button
                        key={m.osm_id}
                        type="button"
                        onClick={() => handleAudit(m)}
                        className="group text-left p-3.5 bg-[var(--theme-canvas)] rounded-xl border border-[var(--theme-border)] hover:bg-[var(--theme-muted)]/60 transition-colors cursor-pointer flex flex-col justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h3 className="font-semibold text-sm truncate text-[var(--theme-contrast)]">
                            {m.name}
                          </h3>
                          <p className="text-xs text-[var(--theme-contrast)]/65 mt-0.5 truncate">
                            {translateCategoryLabel(m.category, m.category_label, uiLanguage)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-[var(--theme-contrast)]/70">
                          <span>
                            {m.website ? t.radar.hasWeb : t.radar.noWeb} • {m.phone ? t.radar.hasPhone : t.radar.noPhone}
                          </span>
                          <ChevronRight
                            size={14}
                            className="text-[var(--theme-contrast)]/50 group-hover:text-[var(--theme-contrast)] group-hover:translate-x-0.5 transition-all shrink-0"
                          />
                        </div>
                      </button>
                    ))}
                  </div>

                  {filteredMerchants.length > stepMerchantsCount && (
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      {remainingMerchantsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setVisibleRows(r => r + 3)}
                          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--theme-canvas)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)]/85 hover:text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <span>
                            {t.radar.showMore(remainingMerchantsCount)}
                          </span>
                          <ChevronDown size={15} />
                        </button>
                      )}

                      {visibleRows > 3 && (
                        <button
                          type="button"
                          onClick={() => setVisibleRows(3)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--theme-canvas)] hover:bg-[var(--theme-muted)] text-[var(--theme-contrast)]/70 hover:text-[var(--theme-contrast)] border border-[var(--theme-border)] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <span>{t.radar.showLess}</span>
                          <ChevronUp size={15} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
