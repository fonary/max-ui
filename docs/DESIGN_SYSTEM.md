# Дизайн-система MAX UI

> Документ составлен на основе исходного кода библиотеки `@maxhub/max-ui` (v0.9.4).
> Все токены, варианты компонентов и конвенции извлечены непосредственно из
> `src/styles/variables`, `src/components`, `src/internal` и `dev.md`.

---

## 1. Архитектура дизайн-системы

MAX UI — это React-библиотека компонентов (React 19+, TypeScript), построенная
вокруг четырёх осей:

| Ось | Значения | Определяется |
| --- | --- | --- |
| **Платформа** | `ios` \| `android` | Авто (`isIos()`) или проп `platform` |
| **Цветовая схема** | `light` \| `dark` | Авто (системная, с подпиской на изменения) или проп `colorScheme` |
| **Токены** | CSS-переменные | Миксины SCSS → классы провайдера `MaxUI` |
| **Компоненты** | Публичные + внутренние | `src/components`, `src/internal` |

Ключевые принципы:

1. **Всё через CSS-переменные.** Токены экспортируются из Figma плагином
   `variables2css` и подключаются как миксины (`lightPalette`, `darkPalette`,
   `iosSizes`, `androidSizes`, `iosTypography`, `androidTypography`).
2. **Полиморфизм через `asChild`.** Компонент рендерит своего дочерний элемент
   (паттерн Radix `Slot`), сохраняя свои классы и поведение.
3. **Кастомизация через `innerClassNames` и переопределение CSS-переменных** —
   два официальных механизма настройки внешнего вида.
4. **Мимикрия под нативные компоненты:** iOS использует highlight-активацию,
   Android — ripple-эффект; скругления, шрифты и letter-spacing различаются
   по платформе.

### Провайдер

```tsx
import '@maxhub/max-ui/dist/styles.css';
import { MaxUI } from '@maxhub/max-ui';

<MaxUI platform="android" colorScheme="dark" resetBody>
  <App />
</MaxUI>
```

`MaxUI` оборачивает приложение в `<div>` с классами
`MaxUI_colorScheme_{light|dark}` и `MaxUI_platform_{ios|android}`, которые
подмешивают соответствующие наборы токенов, и кладёт конфигурацию в контекст
(`useAppearance()` — хук доступа к `{ colorScheme, platform }`).

---

## 2. Токены (Design Tokens)

### 2.1. Цвета — светлая палитра (`lightPalette`)

#### Background

| Токен | Значение | Назначение |
| --- | --- | --- |
| `--background-surface` | `rgb(237 238 242)` | Фон экрана/поверхности приложения |
| `--background-primary` | `rgb(255 255 255)` | Панели/карточки верхнего уровня |
| `--background-secondary` | `rgb(245 247 250)` | Вторичные фоны (Panel mode="secondary") |
| `--background-tertiary` | `rgb(9 9 9 / 0.05)` | Третичные/затенённые фоны |
| `--background-card` | `rgb(255 255 255)` | Фон карточек |
| `--background-overlay` | `rgb(12 13 14 / 0.32)` | Затемнение под модалками/sheets |
| `--background-overlay-secondary` | `rgb(0 0 0 / 0.6)` | Вторичное затемнение |
| `--background-surface-secondary` | `rgb(240 240 240)` | Альтернативная поверхность |
| `--background-accent-neutral-fade-secondary` | `rgb(9 9 9 / 0.05)` | *(legacy)* нейтральное затенение |

#### Text

| Токен | Значение |
| --- | --- |
| `--text-primary` | `rgb(6 7 8)` |
| `--text-secondary` | `rgb(6 7 8 / 0.68)` |
| `--text-tertiary` | `rgb(6 7 8 / 0.52)` |
| `--text-primary-static` | `rgb(6 7 8)` (не зависит от темы) |
| `--text-primary-inverse` | `rgb(255 255 255)` |
| `--text-primary-inverse-static` | `rgb(255 255 255)` |
| `--text-themed` | `rgb(0 122 255)` (акцентный синий) |
| `--text-positive` | `rgb(26 190 67)` |
| `--text-negative` | `rgb(255 48 60)` |
| `--text-attention` | `rgb(228 96 39)` |

#### Icon

| Токен | Значение |
| --- | --- |
| `--icon-primary` | `rgb(6 7 8 / 0.84)` |
| `--icon-tertiary` | `rgb(6 7 8 / 0.48)` |
| `--icon-mute` | `rgb(6 7 8 / 0.28)` |
| `--icon-quaternary` | `rgb(188 189 190)` *(legacy)* |
| `--icon-primary-static` / `--icon-primary-inverse(-static)` | контрастные варианты |
| `--icon-themed` | `rgb(0 122 255)` |
| `--icon-positive` | `rgb(26 190 67)` |
| `--icon-negative` | `rgb(255 48 60)` |

#### Divider / BottomSheet / Controls / Counter / Promo

| Группа | Токены (light) |
| --- | --- |
| Divider | `--divider-primary: rgb(12 13 14 / 0.16)`, `--divider-secondary: rgb(12 13 14 / 0.06)` |
| BottomSheet | `--bottom-sheet-handle: rgb(6 7 8 / 0.28)` |
| Controls | `--controls-active: rgb(0 122 255)`, `--controls-inactive: rgb(9 9 9 / 0.08)`, `--controls-key: #fff` |
| Button | `--button-primary: rgb(0 122 255)`, `--button-secondary: rgb(233 235 241)`, `--button-primary-contrast: rgb(255 255 255)`, `--button-secondary-contrast: rgb(32 54 110 / 0.1)`, `--button-negative: rgb(255 48 60)`, `--button-ghost: transparent`, `--button-overlay: rgb(12 13 14 / 0.32)` |
| Counter | `--counter-attention: rgb(255 48 60)`, `--counter-mute: rgb(6 7 8 / 0.12)`, `--counter-themed: rgb(0 122 255)`, `--counter-default/-mirage: rgb(23 24 28)`, `--counter-contrast: rgb(255 255 255)`, `--counter-menu: rgb(137 140 140)` |
| Promo | `--promo-text-step-1: rgb(104 19 255)` |

#### Состояния (States)

Каждый интерактивный токен имеет тройку `-hover` / `-pressed` / `-disabled`:

| Пример (light) | hover | pressed | disabled |
| --- | --- | --- | --- |
| button-primary | `rgb(71 159 255)` | `rgb(0 110 229)` | `rgb(0 122 255 / 0.48)` |
| button-secondary | `rgb(238 239 244)` | `rgb(223 227 234)` | `rgb(233 235 241)` |
| button-negative | `rgb(255 75 85)` | `rgb(240 55 65)` | `rgb(247 96 105 / 0.48)` |
| button-ghost | `rgb(13 13 13 / 0.04)` | `rgb(13 13 13 / 0.08)` | — |
| button-overlay | `rgb(12 13 14 / 0.48)` | `rgb(12 13 14 / 0.56)` | `rgb(12 13 14 / 0.2)` |

Плюс состояния текста/иконок/контролов: `--states-text-*-disabled`,
`--states-icon-primary-disabled`, `--states-controls-active-disabled`,
`--states-background-hovered-transparent`, `--states-background-pressed-transparent` и т.д.

#### Градиенты загрузки (Spinner)

Набор `--gradients-loading-icon-{variant}-filled/transparent` для каждого
варианта (primary, contrast, negative, themed, neutral-themed + static-версии).

### 2.2. Тёмная палитра (`darkPalette`) — ключевые отличия

| Токен | Dark |
| --- | --- |
| `--background-surface` | `rgb(15 15 18)` |
| `--background-primary` | `rgb(23 24 28)` |
| `--background-secondary` / `--background-card` | `rgb(37 38 45)` |
| `--text-primary` | `rgb(255 255 255)` |
| `--button-secondary` | `rgb(67 68 85)` |
| `--button-negative` | `rgb(206 66 87)` |
| `--divider-primary` | `rgb(255 255 255 / 0.12)` |
| `--promo-text-step-1` | `rgb(164 115 255)` |

Акцентный синий `rgb(0 122 255)` един для обеих тем (iOS-системный blue).

### 2.3. Общие токены (`commonVariables`)

| Токен | Значение |
| --- | --- |
| `--font` | `system-ui, -apple-system, BlinkMacSystemFont, "Roboto", "Apple Color Emoji", "Helvetica Neue", sans-serif` |
| `--border-radius-circle` | `999px` |
| `--gradient-red` | `linear-gradient(153deg, #FF48B6 0.77%, #FF8A35 93.03%)` |
| `--gradient-orange` | `linear-gradient(155deg, #FFC93D 6.6%, #FF832A 84.12%)` |
| `--gradient-green` | `linear-gradient(158deg, #14E1D5 6.15%, #03C722 85.68%)` |
| `--gradient-blue` | `linear-gradient(157deg, #08D7F3 6.38%, #5398FF 85%)` |
| `--gradient-purple` | `linear-gradient(155deg, #BF97FF 6.6%, #526EFF 84.12%)` |

Градиенты используются, например, в `Avatar.Text` (`AvatarTextGradient`).

### 2.4. Размеры и отступы (`iosSizes` / `androidSizes`)

Наборы почти идентичны; отличаются ширины платформы:

| Токен | iOS | Android |
| --- | --- | --- |
| `--size-base-platform-width-compact` | `360px` | `375px` |
| `--size-base-platform-width-normal` | `412px` | `393px` |

Скругления (общие):

| Токен | Значение | Применение |
| --- | --- | --- |
| `--size-border-radius-button-xsmall/small/medium/large` | `8 / 12 / 16 / 20px` | Кнопки по размерам |
| `--size-border-radius-action-small/medium/large` | `10 / 12 / 16px` | Ячейки, действия |
| `--size-border-radius-semantic-border-radius` | `10px` | Базовый семантический |
| `…-paper` | `12px` | Листы |
| `…-floating` | `14px` | Плавающие элементы (tooltip, sheets) |
| `…-card` | `16px` | Карточки |
| `…-promo` | `20px` | Промо-блоки |
| `…-rounded` | `48px` | Pill-формы |

Спейсинг-шкала (общая):

| Токен | Значение |
| --- | --- |
| `--spacing-size2xs` | 2px |
| `--spacing-size-xs` | 4px |
| `--spacing-size-s` | 6px |
| `--spacing-size-m` | 8px |
| `--spacing-size-l` | 10px |
| `--spacing-size-xl` | 12px |
| `--spacing-size2xl` | 16px |
| `--spacing-size3xl` | 20px |
| `--spacing-size4xl` | 24px |
| `--size-padding-base-padding-vertical/horizontal` | 12px / 16px |

### 2.5. Типографика

Базовые размеры (canonical, едины для платформ):

| Стиль | Font-size | Line-height | Weight |
| --- | --- | --- | --- |
| Hero | 28px (1.75rem) | 32px | 600 |
| Header | 24px | 28px | 600 |
| Subheader | 20px | 24px | 600 |
| Title | 17px | 24px | 600 |
| Body | 16px | 20px | 400 / strong 500 |
| Detail | 15px | 20px | 400 / strong 500 |
| Description | 13px | 16px | 400 / strong 500 |
| Label | 12px | 16px | 400 / strong 500 |
| Tag | 11px | 16px | 400 / strong 500 |
| Note | 10px | 12px | 400 / strong 500 |
| Action L/M/S/XS | 17 / 16 / 14 / 13px | 20 / 20 / 20 / 16px | 500 |
| Cell label strong small caps | 12px | 16px | 500, ls 0.5px |

Токены: `--font-size-{стиль}`, `--line-height-{стиль}`, `--font-weight-{стиль}[-strong]`,
`--letter-spacing-{стиль}`.

Шрифтовые семьи по платформам:

| Платформа | `--family-base` / `--family-headers` |
| --- | --- |
| iOS | `-apple-system, system-ui, "Helvetica Neue", Roboto, sans-serif` (+ отрицательные letter-spacing у крупных стилей) |
| Android | `Roboto, sans-serif` (+ положительные letter-spacing по Material) |

---

## 3. Библиотека компонентов

### 3.1. Публичные компоненты (`src/components`)

| Компонент | Варианты / ключевые пропсы |
| --- | --- |
| **Button** | `size: xsmall\|small\|medium\|large`, `variant: primary\|secondary\|ghost\|primary-contrast\|secondary-contrast\|overlay\|destructive`, `stretched`, `loading`, `iconBefore/iconAfter`, `indicator`, `asChild`, `innerClassNames: iconBefore\|iconAfter\|indicator\|content\|spinnerContainer\|spinner` |
| **IconButton** | `variant: IconButtonVariant (= ButtonVariant)`, `size: xsmall\|small\|medium\|large`, `loading` |
| **Typography** | `Display`, `Title` (`large-strong\|medium\|medium-strong\|small\|small-strong\|custom`), `Headline` (`large-strong\|medium\|small\|custom`), `Body` / `Text` (`large\|large-strong\|…\|small-strong\|custom`, `color: primary\|secondary\|tertiary\|inherit`), `Label`, `Action` (`large\|medium\|small\|xsmall\|custom`) |
| **Avatar** | `Avatar.Container` (`size: 16–96 числом`, `form: circle\|squircle`), `Avatar.Image`, `Avatar.Text` (`gradient: red\|orange\|green\|blue\|purple\|custom`), онлайн-статус (`xs\|s\|m\|l`) |
| **Panel** (internal→public) | `mode: primary\|secondary`, центрирование `centeredX/centeredY` |
| **Grid / Flex / Container** | Layout-примитивы: `gap`, `cols`; `direction`, `align`, `justify`, `wrap`, `display` |
| **CellList** | `mode: full-width\|island` |
| **CellSimple** | `height: compact\|normal`, `surface: default\|island`, `subtitleMode: secondary\|tertiary` |
| **CellAction** | `mode: primary\|secondary\|themed\|destructive\|custom`, `height: compact\|normal`, `surface: default\|island` |
| **CellHeader** | `titleStyle: caps\|normal` |
| **CellInput** | `height: compact\|normal`, `surface: default\|island` |
| **Input** | `size: large\|medium`, `mode: default\|contrast`, clearable, счётчик символов |
| **Textarea** | `mode: primary\|secondary` |
| **Select** | `size: large\|medium`, `mode: default\|contrast`, `dropdownWidth: trigger\|auto` |
| **Checkbox / Radio / Switch** | Форм-контролы на базе `--controls-active/inactive` |
| **Segmented** | Сегментированный контрол (`items`, `activeItem`) |
| **Tabs** | Табы с индикатором и кнопкой закрытия (`list\|item\|indicator\|closeButton`) |
| **Counter** | `variant: primary\|primary-contrast\|attention\|attention-contrast\|promo\|static\|static-contrast\|default\|mute\|menu` |
| **StatusBadge** | Статус-бейдж (на базе Typography variant `medium-strong`) |
| **Spinner** | `size: 20\|24\|number`, `appearance: primary\|themed\|neutral-themed\|primary-static\|contrast\|contrast-static\|negative` |
| **Steps** | Индикатор шагов (промо-градиент `--promo-text-step-1`) |
| **Snackbar** | `placement: top-left\|top-center\|top-right\|bottom-*`, очередь (`useSnackbar`) |
| **BottomSheet** | Выезжающая шторка с ручкой (`--bottom-sheet-handle`) |
| **ContextMenu** | `mode: auto\|desktop\|mobile`, `openOn: click\|hover`, item `mode: default\|destructive` |
| **Tooltip** | `label`, `text`, триггер на `IconButton variant="ghost"` |
| **MaxUI** | Провайдер темы/платформы |

### 3.2. Внутренние примитивы (`src/internal`)

`Container`, `Flex`, `Grid`, `Panel`, `Ripple` (Android-активация),
`Tappable`, `SvgButton`, `EllipsisText`, `ClearableInput` — строительные блоки
публичных компонентов (также экспортируются из пакета).

### 3.3. Хуки и помощники

- Хуки: `usePlatform`, `useColorScheme`, `useSystemColorScheme`,
  `useAppearance`, `useSnackbar`, `useDrag`, `useButtonLikeProps`,
  `useCallbackRef`, `useImageLoadingStatus`, `mergeRefs`.
- Хелперы: `getSubtree`, `hasReactNode`, `isIos`, `dispatchChangeNativeEvent`,
  `getCssSizeValue`, `noop`.
- Иконки: SVG-иконки 16/20/24 (`Icon16Check`, `Icon16Chevron`, `Icon16CloseIos`,
  `Icon16Info`, `Icon16SearchOutline`, `Icon20CloseAndroid`, …) через `@svgr`.

---

## 4. Паттерны API

### 4.1. `asChild` (полиморфизм)

```tsx
<Button asChild>
  <a href="/profile">Я — ссылка со стилями кнопки</a>
</Button>
// → <a class="…btn classes…" href="/profile">…</a>
```

Конфликт пропов: `className`, `style` и `on*`-обработчики объединяются;
для остальных пропов приоритет у родителя.

### 4.2. `innerClassNames`

```tsx
<Button iconBefore={<Icon />} innerClassNames={{ iconBefore: 'my-icon' }}>
  Текст
</Button>
```

### 4.3. Нейминг CSS-переменных компонентов

Формат: `--MaxUi-Скоуп__Элемент_Свойство`

- `--MaxUi-Button_foreground` — переменная компонента Button;
- `--MaxUi-Button__iconBefore_background` — переменная внутреннего элемента;
- `--MaxUi-external-*` — проброс значений в дочерние элементы
  (например, фон `Counter` внутри `Button`).

Переопределение безопасно как для отдельного компонента, так и для темы целиком.

### 4.4. Структура папки компонента

```
Component/
├── Component.tsx          // forwardRef + displayName
├── Component.module.scss  // минимальная специфичность селекторов
├── index.ts               // экспорт компонента и типов
├── helpers.ts             // приватные хелперы
└── parts/                 // внутренние саб-компоненты
```

Чек-лист компонента ДС (из `dev.md`): поддержка `asChild`, `innerClassNames`,
`displayName`, `forwardRef`, экспорт типов, соответствие пропов Figma-ДС, README,
минимальная специфичность CSS.

---

## 5. Темизация и платформенное поведение

| Аспект | iOS | Android |
| --- | --- | --- |
| Активация | highlight (`activeMode_highlight`) | ripple (`activeMode_ripple`) |
| Шрифт | San Francisco (`-apple-system`) | Roboto |
| Letter-spacing | адаптивный (отрицательный у крупных) | Material-нормы |
| Ширина брейкпоинтов | 360 / 412 px | 375 / 393 px |

Определение темы: система → `prefers-color-scheme` (через
`useSystemColorScheme` с подпиской), пока не задан явный `colorScheme`.

---

## 6. Быстрый старт

```tsx
import '@maxhub/max-ui/dist/styles.css';
import { MaxUI, Panel, Grid, Button, Typography } from '@maxhub/max-ui';

const App = () => (
  <MaxUI>
    <Panel mode="secondary">
      <Grid gap={12} cols={1}>
        <Typography.Title>Иван Иванов</Typography.Title>
        <Button size="medium" variant="primary" stretched>
          Действие
        </Button>
      </Grid>
    </Panel>
  </MaxUI>
);
```

---

## 7. Ссылки

- Документация компонентов: <https://dev.max.ru/ui>
- Storybook: <https://max-messenger.github.io/max-ui>
- Figma-файл дизайн-системы: `MAXUI-Figma.fig` (в корне репозитория)
- NPM: `@maxhub/max-ui`
