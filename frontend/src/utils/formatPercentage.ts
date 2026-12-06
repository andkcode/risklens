const percentageFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatPercentage(value: number): string {
  return percentageFormatter.format(value);
}
