/**
 * Returns dynamic CSS classes for risk badges and indicators based on risk level
 */
export function getRiskBadgeClass(level?: string): string {
  const normalized = level?.toLowerCase() || '';

  if (normalized.includes('high') || normalized.includes('danger')) {
    return 'bg-market-danger/10 text-market-danger border border-market-danger/30';
  }
  if (normalized.includes('medium') || normalized.includes('warning')) {
    return 'bg-market-warning/10 text-market-warning border border-market-warning/30';
  }
  if (normalized.includes('low') || normalized.includes('protective')) {
    return 'bg-market-success/10 text-market-success border border-market-success/30';
  }
  // Use a neutral color for all other cases.
  return 'bg-brand-surface-raised text-brand-secondary border border-brand-border';
}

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

/**
 * Checks if a change string represents a positive trend (starts with '+')
 */
export function isPositiveChange(change?: string): boolean {
  if (!change) return false;
  return change.startsWith('+');
}

/**
 * Returns the appropriate text color class based on the trend sign (+/-)
 */
export function getTrendColorClass(change?: string, isPositive?: boolean): string {
  const positive = isPositive ?? isPositiveChange(change);
  return positive ? 'text-market-success' : 'text-market-danger';
}

/**
 * Returns dynamic CSS classes for action status badges
 */
export function getActionStatusClass(status?: string): string {
  const normalized = status?.toLowerCase() || '';

  if (normalized === 'pending') {
    return 'bg-market-warning/10 text-market-warning border border-market-warning/30';
  }
  if (normalized === 'applied') {
    return 'bg-market-success/10 text-market-success border border-market-success/30';
  }
  if (normalized === 'in review') {
    return 'bg-brand-accent-soft text-brand-accent border border-brand-accent/30';
  }
  return 'bg-brand-surface-raised text-brand-secondary border border-brand-border';
}

/**
 * Generates an SVG polyline points string for line charts based on data array
 */
export function generateLinePath(data?: number[]): string {
  if (!data || data.length === 0) return '';
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 200;
  const height = 40;

  return data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');
}

/**
 * Calculates stroke-dashoffset for circular risk score gauge
 */
export function calculateCircleOffset(scoreValue: string): number {
  const numericVal = parseInt(scoreValue, 10) || 50;
  const circumference = 2 * Math.PI * 15; // r = 15
  return circumference - (numericVal / 100) * circumference;
}

/**
 * Calculates cumulative stroke-dashoffset for SVG donut/allocation slices
 */
export function getCumulativeOffset(items: Array<{ percentage: number }>, index: number): number {
  let offset = 0;
  for (let i = 0; i < index; i++) {
    offset += items[i].percentage;
  }
  return -offset;
}

/**
 * Returns a consistent dynamic color class for portfolio badge codes based on a string hash
 */
export function getPortfolioBadgeColor(code?: string): string {
  if (!code) return 'text-brand-accent';
  const upper = code.toUpperCase();

  const colorPalette = [
    'text-brand-accent',
    'text-data-violet',
    'text-market-info',
    'text-data-orange',
    'text-market-success',
    'text-market-danger',
    'text-data-amber',
    'text-data-cyan',
  ];

  let hash = 0;
  for (let i = 0; i < upper.length; i++) {
    hash = upper.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colorPalette[Math.abs(hash) % colorPalette.length];
}
