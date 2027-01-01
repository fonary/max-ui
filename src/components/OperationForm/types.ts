import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectOption } from '../Select';

export type OperationType = 'expense' | 'income' | 'transfer';

/** Категория может быть передана строкой или объектом (например, с эмодзи в `before`) */
export type CategoryOption = string | (Omit<SelectOption, 'label'> & { label: ReactNode });

export type SourceOption = string | Omit<SelectOption, 'label'> & { label: string };

export interface OperationFormBaseData {
  /** Комментарий, может быть пустым */
  comment: string
  /** ISO-дата (yyyy-mm-dd), по умолчанию текущий день */
  date: string
}

export interface ExpenseFormData extends OperationFormBaseData {
  type: 'expense'
  category: string
  balance: string
  source: string
}

export interface IncomeFormData extends OperationFormBaseData {
  type: 'income'
  balance: string
  incomeName: string
  destination: string
}

export interface TransferFormData extends OperationFormBaseData {
  type: 'transfer'
  from: string
  to: string
}

export type OperationFormData = ExpenseFormData | IncomeFormData | TransferFormData;

export interface OperationFormProps extends Omit<ComponentPropsWithoutRef<'form'>, 'onSubmit'> {
  /** Справочник категорий для поля «Категория» (расход) */
  categoryOptions?: SelectOption[]
  /** Справочник балансов (зарезервировано на будущее) */
  balanceOptions?: SelectOption[]
  /** Справочник источников (расход, перевод) */
  sourceOptions?: SelectOption[]
  /** Справочник направлений пополнения / получателей перевода */
  destinationOptions?: SelectOption[]
  /** Вызывается только при валидном состоянии формы */
  onSubmit?: (data: OperationFormData) => void
}
