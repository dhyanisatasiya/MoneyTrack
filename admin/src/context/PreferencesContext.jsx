import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  defaultPreferences,
  PREFERENCES_STORAGE_KEY,
  getStoredPreferences,
  formatDateByPreference,
  translateText,
} from "../utils/preferences";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://moneytrack-1jqk.onrender.com/api"
).replace(/\/$/, "");

const PreferencesContext = createContext({
  preferences: defaultPreferences,
  setPreferences: () => {},
  formatDate: (d) => formatDateByPreference(d, defaultPreferences.dateFormat),
  t: (k) => k,
});

const applyThemeToDom = (theme) => {
  const normalized = theme === "Light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", normalized);
  document.documentElement.setAttribute("data-admin-theme", normalized);
};

export const PreferencesProvider = ({ children }) => {
  const [preferences, setPreferences] = useState(() => {
    const initial = getStoredPreferences();
    applyThemeToDom(initial.theme);
    return initial;
  });

  const updatePreferencesState = useCallback((nextPrefs) => {
    const clean = {
      theme: nextPrefs?.theme || defaultPreferences.theme,
      language: nextPrefs?.language || defaultPreferences.language,
      dateFormat: nextPrefs?.dateFormat || defaultPreferences.dateFormat,
    };
    setPreferences(clean);
    applyThemeToDom(clean.theme);
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(clean));
  }, []);

  const fetchPublicPreferences = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/settings/public`, {
        credentials: "include",
      });
      if (!response.ok) return;
      const data = await response.json();
      if (data?.preferences) {
        updatePreferencesState(data.preferences);
      }
    } catch (error) {
      console.error("Admin preferences sync error:", error);
    }
  }, [updatePreferencesState]);

  useEffect(() => {
    fetchPublicPreferences();

    const handlePreferenceEvent = (event) => {
      if (event?.detail) {
        updatePreferencesState(event.detail);
      }
    };

    window.addEventListener(
      "moneytrack-admin-preferences-updated",
      handlePreferenceEvent
    );

    return () => {
      window.removeEventListener(
        "moneytrack-admin-preferences-updated",
        handlePreferenceEvent
      );
    };
  }, [fetchPublicPreferences, updatePreferencesState]);

  const formatDate = useCallback(
    (dateValue) => formatDateByPreference(dateValue, preferences.dateFormat),
    [preferences.dateFormat]
  );

  const t = useCallback(
    (key) => translateText(key, preferences.language),
    [preferences.language]
  );

  return (
    <PreferencesContext.Provider
      value={{
        preferences,
        setPreferences: updatePreferencesState,
        formatDate,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export const usePreferences = () => useContext(PreferencesContext);
