import { createGlobalStyle } from 'styled-components';

export const GlobalStyles = createGlobalStyle`
  :root {
    --bg-primary: ${({ theme }) => theme.colors.bgPrimary};
    --bg-secondary: ${({ theme }) => theme.colors.bgSecondary};
    --bg-elevated: ${({ theme }) => theme.colors.bgElevated};
    --bg-glass: ${({ theme }) => theme.colors.bgGlass};
    --border-color: ${({ theme }) => theme.colors.border};
    --border-strong: ${({ theme }) => theme.colors.borderStrong};
    --text-primary: ${({ theme }) => theme.colors.textPrimary};
    --text-secondary: ${({ theme }) => theme.colors.textSecondary};
    --text-muted: ${({ theme }) => theme.colors.textMuted};
    --accent-blue: ${({ theme }) => theme.colors.accentBlue};
    --accent-electric: ${({ theme }) => theme.colors.accentElectric};
    --accent-purple: ${({ theme }) => theme.colors.accentPurple};
    --accent-amber: ${({ theme }) => theme.colors.accentAmber};
  }

  body {
    background: ${({ theme }) =>
      theme.mode === 'dark'
        ? 'radial-gradient(circle at 15% 10%, #17255a 0%, #09102d 42%, #050a1e 100%)'
        : 'radial-gradient(circle at 15% 10%, #ffffff 0%, #e4eeff 48%, #d2e3ff 100%)'};
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  a {
    color: inherit;
  }

  button,
  input,
  select {
    font-family: inherit;
  }

  :focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accentBlue};
    outline-offset: 2px;
  }
`;
