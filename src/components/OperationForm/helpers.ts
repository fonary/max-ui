export const parseAmount = (raw: string): number | null => {
  const normalized = raw.replace(/\s+/g, '').replace(',', '.');

  if (!/^\d*\.?\d*$/.test(normalized) || normalized === '' || normalized === '.') return null;

  const value = Number(normalized);

  return Number.isFinite(value) ? value : null;
};

/** Валидация суммы: не может быть нулевой или отрицательной */
export const validateAmount = (raw: string): string | null => {
  if (!raw.trim()) return 'Введите сумму больше нуля';

  const value = parseAmount(raw);

  if (value === null) return 'Введите корректное число';
  if (value <= 0) return 'Сумма должна быть больше нуля';

  return null;
};

const amountFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

export const formatAmount = (raw: string): string => {
  const value = parseAmount(raw);

  return value === null ? '—' : `${amountFormatter.format(value)} ₽`;
};
