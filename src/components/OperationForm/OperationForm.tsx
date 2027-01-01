import { clsx } from 'clsx';
import {
  type FormEvent,
  forwardRef,
  useMemo,
  useState
} from 'react';

import { usePlatform } from '../../hooks';
import { Button } from '../Button';
import { Input } from '../Input';
import { Segmented } from '../Segmented';
import { Select, type SelectOption } from '../Select';
import { Textarea } from '../Textarea';
import { Typography } from '../Typography';
import {
  CREATE_PREFIX,
  DEFAULT_SOURCE_VALUE,
  INCOME_DEFAULT_OPTIONS,
  OPERATION_TYPE_ITEMS,
  UNDEFINED_OPTION
} from './constants';
import { formatAmount, validateAmount } from './helpers';
import styles from './OperationForm.module.scss';
import { type OperationFormData, type OperationFormProps, type OperationType } from './types';

const todayIso = (): string => new Date().toISOString().slice(0, 10);

const withCreateOption = (options: SelectOption[], query: string): SelectOption[] => {
  const trimmed = query.trim();

  if (!trimmed) return options;

  const exists = options.some((option) => option.label === trimmed);

  return exists ? options : [...options, { value: `${CREATE_PREFIX}${trimmed}`, label: trimmed, hint: 'Создать', searchText: trimmed }];
};

export const OperationForm = forwardRef<HTMLFormElement, OperationFormProps>((props, forwardedRef) => {
  const {
    className,
    categoryOptions = [],
    balanceOptions: _balanceOptions,
    sourceOptions = [],
    destinationOptions = [],
    onSubmit,
    ...rest
  } = props;

  const platform = usePlatform();

  const [type, setType] = useState<OperationType>('expense');

  // Расход
  const [category, setCategory] = useState(UNDEFINED_OPTION.value);
  const [expenseBalance, setExpenseBalance] = useState('');
  const [expenseSource, setExpenseSource] = useState(DEFAULT_SOURCE_VALUE);
  const [createdSources, setCreatedSources] = useState<SelectOption[]>([]);
  const [sourcesQuery, setSourcesQuery] = useState('');

  // Пополнение
  const [incomeBalance, setIncomeBalance] = useState('');
  const [incomeName, setIncomeName] = useState('income');
  const [destination, setDestination] = useState(DEFAULT_SOURCE_VALUE);
  const [createdDestinations, setCreatedDestinations] = useState<SelectOption[]>([]);
  const [destinationsQuery, setDestinationsQuery] = useState('');

  // Перевод
  const [transferFrom, setTransferFrom] = useState('');
  const [transferTo, setTransferTo] = useState('');

  // Общие
  const [comment, setComment] = useState('');
  const [date, setDate] = useState(todayIso);
  const [touched, setTouched] = useState(false);

  const categorySelectOptions = useMemo(
    () => [UNDEFINED_OPTION, ...categoryOptions],
    [categoryOptions]
  );

  const sources = useMemo(() => [...sourceOptions, ...createdSources], [sourceOptions, createdSources]);
  const destinations = useMemo(
    () => [...destinationOptions, ...createdDestinations],
    [destinationOptions, createdDestinations]
  );

  const sourcesWithCreate = useMemo(() => withCreateOption(sources, sourcesQuery), [sources, sourcesQuery]);
  const destinationsWithCreate = useMemo(
    () => withCreateOption(destinations, destinationsQuery),
    [destinations, destinationsQuery]
  );

  const expenseBalanceError = validateAmount(expenseBalance);
  const incomeBalanceError = validateAmount(incomeBalance);

  const transferFromError = !transferFrom ? 'Выберите источник' : null;
  const transferToError = !transferTo ? 'Выберите, куда переводите' : null;

  const canSubmit = type === 'transfer'
    ? !transferFromError && !transferToError
    : type === 'expense'
      ? !expenseBalanceError
      : !incomeBalanceError;

  const createOption = (label: string): SelectOption => ({
    value: `custom-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
    label
  });

  const handleSourceChange = (value: string, option: SelectOption | null) => {
    if (value.startsWith(CREATE_PREFIX)) {
      const createdLabel = String(option?.label ?? '').trim();

      if (createdLabel) {
        const created = createOption(createdLabel);

        setCreatedSources((prev) => [...prev, created]);
        setExpenseSource(created.value);
        setTransferFrom((prev) => prev || created.value);
      }
      setSourcesQuery('');
      return;
    }
    setExpenseSource(value);
  };

  const handleDestinationChange = (value: string, option: SelectOption | null) => {
    if (value.startsWith(CREATE_PREFIX)) {
      const createdLabel = String(option?.label ?? '').trim();

      if (createdLabel) {
        const created = createOption(createdLabel);

        setCreatedDestinations((prev) => [...prev, created]);
        setDestination(created.value);
        setTransferTo((prev) => prev || created.value);
      }
      setDestinationsQuery('');
      return;
    }
    setDestination(value);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);

    if (!onSubmit) return;

    const base = { comment: comment.trim(), date };

    let data: OperationFormData;

    if (type === 'expense') {
      if (expenseBalanceError) return;
      data = {
        ...base,
        type,
        category,
        balance: expenseBalance,
        source: expenseSource
      };
    } else if (type === 'income') {
      if (incomeBalanceError) return;
      data = {
        ...base,
        type,
        balance: incomeBalance,
        incomeName,
        destination
      };
    } else {
      if (transferFromError || transferToError) return;
      data = {
        ...base,
        type,
        from: transferFrom,
        to: transferTo
      };
    }

    onSubmit(data);
  };

  const amountHint = (raw: string, error: string | null): string => {
    if (error) return raw ? error : 'Введите сумму больше нуля';
    return `Будет списано: ${formatAmount(raw)}`;
  };

  return (
    <form
      ref={forwardedRef}
      className={clsx(styles.OperationForm, platform === 'android' && styles.OperationForm_android, className)}
      noValidate
      {...rest}
      onSubmit={handleSubmit}
    >
      <div className={styles.OperationForm__section}>
        <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
          Вид операции
        </Typography.Label>
        <Segmented items={OPERATION_TYPE_ITEMS} activeItem={type} onClick={(id) => setType(id as OperationType)} />
      </div>

      {type === 'expense' && (
        <>
          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Категория
            </Typography.Label>
            <Select
              options={categorySelectOptions}
              value={category}
              onValueChange={(value) => setCategory(value)}
              name="category"
            />
          </div>

          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Баланс (сумма операции)
            </Typography.Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={expenseBalance}
              onChange={(event) => setExpenseBalance(event.target.value)}
              name="balance"
              hint={touched && expenseBalanceError ? expenseBalanceError : amountHint(expenseBalance, expenseBalanceError)}
            />
          </div>

          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Источник
            </Typography.Label>
            <Select
              options={sourcesWithCreate}
              value={expenseSource}
              onValueChange={handleSourceChange}
              onSearchChange={setSourcesQuery}
              searchable
              emptyText="Ничего не найдено. Введите название и выберите «Создать»"
              name="source"
            />
          </div>
        </>
      )}

      {type === 'income' && (
        <>
          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Баланс (сумма операции)
            </Typography.Label>
            <Input
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={incomeBalance}
              onChange={(event) => setIncomeBalance(event.target.value)}
              name="balance"
              hint={touched && incomeBalanceError ? incomeBalanceError : amountHint(incomeBalance, incomeBalanceError)}
            />
          </div>

          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Название дохода
            </Typography.Label>
            <Select
              options={INCOME_DEFAULT_OPTIONS}
              value={incomeName}
              onValueChange={(value) => setIncomeName(value)}
              name="incomeName"
            />
          </div>

          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Куда пополняем
            </Typography.Label>
            <Select
              options={destinationsWithCreate}
              value={destination}
              onValueChange={handleDestinationChange}
              onSearchChange={setDestinationsQuery}
              searchable
              emptyText="Ничего не найдено. Введите название и выберите «Создать»"
              name="destination"
            />
          </div>
        </>
      )}

      {type === 'transfer' && (
        <>
          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Источник
              <span className={styles.OperationForm__required}> *</span>
            </Typography.Label>
            <Select
              options={sourcesWithCreate}
              value={transferFrom}
              placeholder="Выберите источник"
              onValueChange={(value, option) => {
                if (value.startsWith(CREATE_PREFIX)) {
                  handleSourceChange(value, option);
                  return;
                }
                setTransferFrom(value);
              }}
              onSearchChange={setSourcesQuery}
              searchable
              emptyText="Ничего не найдено. Введите название и выберите «Создать»"
              hint={touched ? transferFromError : undefined}
              name="from"
            />
          </div>

          <div className={styles.OperationForm__field}>
            <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
              Куда переводим
              <span className={styles.OperationForm__required}> *</span>
            </Typography.Label>
            <Select
              options={destinationsWithCreate}
              value={transferTo}
              placeholder="Выберите, куда переводим"
              onValueChange={(value, option) => {
                if (value.startsWith(CREATE_PREFIX)) {
                  handleDestinationChange(value, option);
                  return;
                }
                setTransferTo(value);
              }}
              onSearchChange={setDestinationsQuery}
              searchable
              emptyText="Ничего не найдено. Введите название и выберите «Создать»"
              hint={touched ? transferToError : undefined}
              name="to"
            />
          </div>
        </>
      )}

      <div className={styles.OperationForm__field}>
        <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
          Комментарий
        </Typography.Label>
        <Textarea
          rows={2}
          placeholder="Можно оставить пустым"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          name="comment"
        />
      </div>

      <div className={styles.OperationForm__field}>
        <Typography.Label variant="medium-strong" className={styles.OperationForm__label}>
          Дата
        </Typography.Label>
        <Input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          name="date"
        />
      </div>

      <Button type="submit" size="large" stretched disabled={!canSubmit}>
        Сохранить операцию
      </Button>
    </form>
  );
});

OperationForm.displayName = 'OperationForm';
