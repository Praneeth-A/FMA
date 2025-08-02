export function formatCurrency(amount: unknown): string {
  const num = Number(amount);
  return '$' + (isNaN(num) ? '0.00' : num.toFixed(2));
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString();
}

export function formatIsoDate(date: Date): string {
  return date.toISOString().split('T')[0];
}
