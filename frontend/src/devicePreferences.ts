const ONE_YEAR_SECONDS = 31536000;

function readCookieValue(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  try {
    const encodedPrefix = `${encodeURIComponent(name)}=`;
    const parts = document.cookie.split(';');
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.startsWith(encodedPrefix)) {
        return decodeURIComponent(trimmed.slice(encodedPrefix.length));
      }
    }
  } catch {
    // Cookie okuma hatasini sessizce yoksay
  }
  return null;
}

function readLocalStorageValue(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readSessionStorageValue(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeDevicePreference(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage erisimi kapaliysa diger katmanlara devam et
  }

  if (typeof document !== 'undefined') {
    try {
      const secure =
        typeof window !== 'undefined' && window.location?.protocol === 'https:'
          ? '; Secure'
          : '';
      document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; path=/; max-age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure}`;
    } catch {
      // Cookie yazma hatasini sessizce yoksay
    }
  }

  try {
    sessionStorage.setItem(key, value);
  } catch {
    // sessionStorage erisimi kapaliysa sessizce devam et
  }
}

export function readDevicePreference(
  key: string,
  isValid: (val: string) => boolean,
  legacyKeys: string[] = []
): string | null {
  const keysToCheck = [key, ...legacyKeys];
  const primaryLocal = readLocalStorageValue(key);
  let found: string | null = null;

  for (const k of keysToCheck) {
    const val = readLocalStorageValue(k);
    if (val !== null && isValid(val)) {
      found = val;
      break;
    }
  }

  if (found === null) {
    for (const k of keysToCheck) {
      const val = readCookieValue(k);
      if (val !== null && isValid(val)) {
        found = val;
        break;
      }
    }
  }

  if (found === null) {
    for (const k of keysToCheck) {
      const val = readSessionStorageValue(k);
      if (val !== null && isValid(val)) {
        found = val;
        break;
      }
    }
  }

  if (found !== null && primaryLocal !== found) {
    writeDevicePreference(key, found);
  }

  return found;
}

export function requestPersistentDeviceStorage(): void {
  if (
    typeof navigator !== 'undefined' &&
    navigator.storage &&
    typeof navigator.storage.persist === 'function'
  ) {
    void navigator.storage.persist().catch(() => {});
  }
}
