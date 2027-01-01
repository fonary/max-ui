import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';

import { MaxUI } from '../MaxUI';
import { OperationForm } from './OperationForm';
import { type OperationFormData } from './types';

const meta = {
  title: 'Components/OperationForm',
  component: OperationForm
} satisfies Meta<typeof OperationForm>;

export default meta;
type Story = StoryObj<typeof OperationForm>;

const categoryOptions = [
  { value: 'food', label: 'Продукты' },
  { value: 'transport', label: 'Транспорт' },
  { value: 'housing', label: 'Жильё' },
  { value: 'entertainment', label: 'Развлечения' },
  { value: 'health', label: 'Здоровье' }
];

const sourceOptions = [
  { value: 'card-alfa', label: 'Дебетовая Альфа' },
  { value: 'card-tbank', label: 'Т-Банк' },
  { value: 'cash', label: 'Наличные' }
];

const destinationOptions = [
  { value: 'wallet', label: 'Кошелёк' },
  { value: 'sber', label: 'Сбер' },
  { value: 'invest', label: 'Брокерский счёт' }
];

export const Playground: Story = {
  render: () => {
    const [last, setLast] = useState<OperationFormData | null>(null);

    return (
      <MaxUI platform='ios' colorScheme='light'>
        <div style={{ padding: 16, maxWidth: 420 }}>
          <OperationForm
            categoryOptions={categoryOptions}
            sourceOptions={sourceOptions}
            destinationOptions={destinationOptions}
            onSubmit={setLast}
          />
          {last && (
            <pre style={{ marginTop: 16, whiteSpace: 'pre-wrap', fontSize: 12 }}>{JSON.stringify(last, null, 2)}</pre>
          )}
        </div>
      </MaxUI>
    );
  }
};
