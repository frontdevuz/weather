import styled from 'styled-components';

export const GlassCard = styled.section`
  min-width: 0;
  max-width: 100%;
  background: ${({ theme }) => theme.colors.bgGlass};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: var(--radius-lg);
  padding: ${({ $padding }) => $padding || '1.35rem'};
  box-shadow: ${({ theme }) => theme.shadows.card};
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  transition: border-color 0.2s ease, transform 0.2s ease, background-color 0.2s ease;

  &:hover {
    border-color: ${({ $interactive, theme }) =>
      $interactive ? theme.colors.borderStrong : theme.colors.border};
  }

  @media (max-width: 640px) {
    padding: ${({ $padding }) => $padding || '0.95rem'};
    border-radius: var(--radius-md);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

export const SectionTitle = styled.h2`
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: -0.015em;
  display: flex;
  align-items: center;
  gap: 0.55rem;
  color: ${({ theme }) => theme.colors.textPrimary};
`;

export const SectionSubtitle = styled.p`
  margin: 0.2rem 0 0;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const PillButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: ${({ $size }) => ($size === 'sm' ? '0.42rem 0.78rem' : '0.6rem 1.05rem')};
  border-radius: 999px;
  font-size: ${({ $size }) => ($size === 'sm' ? '0.8rem' : '0.875rem')};
  font-weight: 600;
  cursor: pointer;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.accentBlue : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active
      ? 'linear-gradient(135deg, rgba(56, 189, 248, 0.26), rgba(168, 85, 247, 0.24))'
      : theme.colors.bgElevated};
  color: ${({ theme }) => theme.colors.textPrimary};
  transition: all 0.18s ease;

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.accentBlue};
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    min-height: ${({ $size }) => ($size === 'sm' ? '34px' : '40px')};
  }
`;

export const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.24rem 0.62rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  background: ${({ $tone }) => {
    if ($tone === 'warn') return 'rgba(245, 158, 11, 0.18)';
    if ($tone === 'danger') return 'rgba(239, 68, 68, 0.2)';
    if ($tone === 'success') return 'rgba(34, 197, 94, 0.18)';
    if ($tone === 'purple') return 'rgba(168, 85, 247, 0.2)';
    return 'rgba(56, 189, 248, 0.16)';
  }};
  color: ${({ $tone, theme }) => {
    if ($tone === 'warn') return '#fbbf24';
    if ($tone === 'danger') return '#f87171';
    if ($tone === 'success') return '#4ade80';
    if ($tone === 'purple') return '#c084fc';
    return theme.colors.accentBlue;
  }};
  border: 1px solid rgba(255, 255, 255, 0.08);
`;
