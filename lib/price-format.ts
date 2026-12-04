export function dollars(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 5,
  }).format(value);
}
export function percentLabel(value: number) {
  return value < 0.1
    ? '<0.1%'
    : value.toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
}
