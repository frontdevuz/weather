import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { I18nextProvider } from 'react-i18next';
import { ThemeProvider } from 'styled-components';
import { PreferencesProvider, usePreferences } from '../context/PreferencesContext.jsx';
import { WeatherProvider } from '../context/WeatherContext.jsx';
import i18n from '../features/internationalization/i18n.js';
import { GlobalStyles } from '../styles/GlobalStyles.js';
import { darkTheme, lightTheme } from '../styles/theme.js';

function ThemedShell({ children }) {
  const { resolvedThemeMode } = usePreferences();
  const theme = resolvedThemeMode === 'light' ? lightTheme : darkTheme;

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <WeatherProvider>{children}</WeatherProvider>
    </ThemeProvider>
  );
}

export function AppProviders({ children, queryClientOverride = null }) {
  const [queryClient] = useState(
    () =>
      queryClientOverride ||
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            staleTime: 8 * 60 * 1000,
            retry: 1,
          },
        },
      })
  );

  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <PreferencesProvider>
          <ThemedShell>{children}</ThemedShell>
        </PreferencesProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}
