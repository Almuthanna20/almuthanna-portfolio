import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ThemeTokens } from '../types';
import { ORIGINAL_DARK_TOKENS } from '../config/defaults';

interface ThemeContextValue {
  tokens: ThemeTokens;
  applyTokens: (tokens: ThemeTokens) => void;
  resetToOriginal: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const TOKEN_CSS_MAP: Record<keyof ThemeTokens, string> = {
  colorPrimary: '--color-primary',
  colorPrimaryDark: '--color-primary-dark',
  colorPrimaryShadow: '--color-primary-shadow',
  colorSecondary: '--color-secondary',
  colorAccent: '--color-accent',
  colorBackground: '--color-background',
  colorSurface: '--color-surface',
  colorCardFeatured: '--color-card-featured',
  colorCardHighlight: '--color-card-highlight',
  colorCardArchive: '--color-card-archive',
  colorText: '--color-text',
  colorTextDark: '--color-text-dark',
  colorMuted: '--color-muted',
  colorFooterMuted: '--color-footer-muted',
  colorBorder: '--color-border',
  colorButton: '--color-button',
  colorButtonText: '--color-button-text',
  colorButtonHover: '--color-button-hover',
  colorNavigation: '--color-navigation',
  colorFooter: '--color-footer',
  colorRatingStar: '--color-rating-star'
};

function syncTokensToDom(tokens: ThemeTokens) {
  const root = document.documentElement;
  (Object.keys(TOKEN_CSS_MAP) as Array<keyof ThemeTokens>).forEach((key) => {
    root.style.setProperty(TOKEN_CSS_MAP[key], tokens[key]);
  });
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tokens, setTokens] = useState<ThemeTokens>(ORIGINAL_DARK_TOKENS);

  useEffect(() => {
    syncTokensToDom(tokens);
  }, [tokens]);

  const applyTokens = useCallback((next: ThemeTokens) => {
    setTokens(next);
  }, []);

  const resetToOriginal = useCallback(() => {
    setTokens(ORIGINAL_DARK_TOKENS);
  }, []);

  return (
    <ThemeContext.Provider value={{ tokens, applyTokens, resetToOriginal }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
