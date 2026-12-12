/**
 * Risk styling helpers. Badges, tiles and meters use the tone system in
 * components/kpi/kpiTone.ts (UiBadge, AssetAvatar, MeterBar); only the alert dot remains here.
 */

/**
 * Returns dynamic dot color for alerts or status indicators
 */
export function getRiskDotClass(severity?: string): string {
  const normalized = severity?.toLowerCase() || '';

  if (normalized === 'high') {
    return 'bg-market-danger';
  }
  if (normalized === 'medium') {
    return 'bg-market-warning';
  }
  return 'bg-market-success';
}
