import { type SegmentedItem } from '../Segmented';
import { type SelectOption } from '../Select';

export const UNDEFINED_OPTION: SelectOption = { value: 'undefined', label: 'Не определена' };

export const DEFAULT_SOURCE_VALUE = 'undefined';

export const CREATE_PREFIX = '__create__:';

export const OPERATION_TYPE_ITEMS: SegmentedItem[] = [
  { id: 'expense', title: 'Расход' },
  { id: 'income', title: 'Пополнение' },
  { id: 'transfer', title: 'Перевод' }
];

export const INCOME_DEFAULT_OPTIONS: SelectOption[] = [
  { value: 'income', label: 'Пополнение' },
  { value: 'salary', label: 'Зарплата' },
  { value: 'gift', label: 'Подарок' },
  { value: 'cashback', label: 'Кэшбэк' },
  { value: 'other', label: 'Другое' }
];
