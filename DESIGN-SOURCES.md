# Material 3: соответствие исходникам Google

## Основа и версии

- Клиент: LiquidBounce 0.43.1 / Minecraft 26.3. Основа интерфейса — [оригинальная папка src-theme для этого коммита](https://github.com/CCBlueX/LiquidBounce/tree/43a2a7e8ea6e3ce7a445df907ee12b984e9a4e14/src-theme). Установка, формат и охват темы — [документация LiquidBounce](https://liquidbounce.net/docs/theme-system/overview). LiquidBounce задаёт контракт интеграции, но не значения токенов Material.
- Визуальный эталон: [Google Material 3](https://m3.material.io/), [Google Design о Material 3 Expressive и контексте использования](https://design.google/library/expressive-material-design-google-research), [официальный Figma Design Kit](https://goo.gle/4jBGm9S). Figma — дизайнерский эталон, а не npm-пакет и не загружаемый клиентом шаблон.
- Реально загружен и подключён [Google Material Web 2.5.0](https://github.com/material-components/material-web/releases/tag/v2.5.0), последний стабильный релиз Web-библиотеки на 18.12.2026. Часть Expressive API в этом стабильном пакете находится в `labs` и экспериментальна. Пакет закреплён в `package-lock.json`; [оригинальный архив](https://registry.npmjs.org/@material/web/-/web-2.5.0.tgz) сохранён в `reference/`, SHA-256 `d2974cfab7e8249774c39d9cab22cd24cae9204a74c62b7cb40106c7bac798ed`. Это не переписанные по скриншоту числа. [Старый Material Tokens DSP](https://github.com/material-foundation/material-tokens) архивирован в 2024 году и не используется как актуальный Expressive-пакет. Compose — отдельная реализация для Android, а не зависимость Svelte.

## Привязка к интерфейсу

В `src/main.ts` импортируется `@material/web/labs/gb/styles/m3.css`. Все файлы ниже находятся в [официальном наборе системных стилей](https://github.com/material-components/material-web/tree/v2.5.0/labs/gb/styles). Названия компонентов и размеры сверяются с [компонентами Web](https://github.com/material-components/material-web/tree/v2.5.0/labs/gb/components) и [сгенерированным каталогом токенов](https://github.com/material-components/material-web/tree/v2.5.0/tokens/versions/latest/sass). Это таблица соответствия, а не новая спецификация для игры.

| Область | Источник в пакете | Как применяется и проверяется |
|---|---|---|
| Цвет | `color/md-color-tokens.css` | Выбран тёмный baseline. Surface `#141218`, container `#211F26`, high `#2B2930`, on-surface `#E6E0E9`; primary `#D0BCFF`, on-primary `#381E72`. Для статической схемы взяты именно тёмные значения `light-dark()`; код и PNG-фон окна одинакового цвета. Корень HUD не закрашивает игровой мир. `src/colors.scss` связывает старые имена LiquidBounce с ролями Google. |
| Типографика | `typography/md-typography-tokens.css` | Используются role-based шрифты. На базе 16 CSS px: `body-md` = 14/20, 400; `body-lg` = 16/24, 400; `label-md` = 12/16, 500; `label-lg` = 14/20, 500; `title-md` = 16/24, 500. Локальный Roboto Flex (в т. ч. кириллица) — первый шрифт семейства в пресете. Декларация совместимости `Inter` в исходных контролах указывает на тот же Roboto Flex. |
| Форма | `shape/md-shape-tokens.css` | XS 4, SM 8, MD 12, LG 16, LG increased 20, XL 28, XL increased 32, XXL 48, Full `50cqmin`. Пример: фон HUD-карточек Effects и KeyBinds — `corner-md`; контейнеры панелей ClickGUI — `corner-lg`; кнопки-капсулы — `corner-full`. Радиус слота Minecraft и радиус общего диалога не обязаны совпадать: это разные элементы. |
| Расстояния | `space/md-space-tokens.css`, компонентные `list/list.css` и `button/button.css` | Фактический базовый шаг 8 CSS px; значения `space-50`, `100`, `150`, `200`, `300` дают 4, 8, 12, 16, 24. У варианта списка `list-item` есть собственные токены: 16 px слева и справа, 12 px между группами, высота 56 px. Геометрия игровой сетки, координаты пользовательского HUD и вьюпорт остаются ограничениями хоста; не выдаются за предписание Google. |
| Высота и тени | `elevation/md-elevation-tokens.css` | Уровни `--md-sys-elevation-shadow-0` … `-5`: у плоских поверхностей уровня 0 нет тени; у выпадающих панелей/уведомлений применяются готовые двухслойные тени. Это тени из CSS, а не числовое значение dр, подставленное в `box-shadow`. |
| Иконки | `icon/md-icon.css`; [руководство Google](https://developers.google.com/fonts/docs/material_symbols) | Локальные Material Symbols Outlined; базовый пресет 24 px, optical size 24, weight 400, fill 0, grade 0. Визуальные обозначения игры (предметы, скины), флаги, товарный знак и существующие значки предметных разделов не являются глифами Google. |
| Движение и состояния | `motion/md-motion-tokens-easing.css`, `components/ripple/ripple.css`, `_md-sys-state.scss` | Короткие переходы берут длительность и кривую из пресета. Например, short2 = 100 ms, short4 = 200 ms; стандартная кривая `cubic-bezier(.2,0,0,1)`. На взаимодействиях — официальные состояния hover 8% / pressed 10%; оттенки в CSS остаются ролями, а не собственным брендингом. Это веб-реализация; не заявляется, что любой CSS-переход — нативная Android-пружина. |
| Доступность | `components/focus/focus-ring.css`; [рекомендации Android](https://developer.android.com/guide/topics/ui/accessibility/apps); [Google о reduced motion](https://web.dev/learn/accessibility/motion) | Внешний фокус 3 px, цвет secondary, отступ 2 px. Различать размер изображения, размер попадания и режим ввода: для touch рекомендовано 48×48 dp, для точной мыши документация допускает меньше. Проверяются пары цветов текста (4.5:1 для обычного текста; для крупного допустимо 3:1). Сокращение движения следует системной настройке. |

## Воспроизводимая проверка

```
npm ci
npm run tokens:check          # Сравнивает записанный CSS с официальными источниками
npm run theme:audit           # Проверяет имена токенов и основные контрастные пары
node scripts/theme-audit.mjs --details  # Выводит, в каких файлах реально применена каждая роль
npm run check
npm run build
```

Скрипт проверяет ссылки на `--md-sys-*` и `--md-ref-*`; проверка не заменяет просмотр экранов и не заявляет, что Google задаёт размеры Minecraft. Непосредственно в клиент не загружаются скрипты аудита или эта документация. Обязательные лицензионные тексты — в `public/licenses/`. Google Material Web и Material Symbols — Apache 2.0; [Roboto Flex из Google Fonts](https://github.com/google/fonts/tree/main/ofl/robotoflex) — SIL OFL 1.1. Исходная реализация темы LiquidBounce — GPL, исходный пакет прилагается к рабочей сборке. Google не является автором или издателем темы клиента.

## Язык

Интерфейс темы — English (`lang="en"`). Для встроенных модулей использованы исходные описания из [английского словаря этой версии LiquidBounce](https://github.com/CCBlueX/LiquidBounce/blob/43a2a7e8ea6e3ce7a445df907ee12b984e9a4e14/src/main/resources/resources/liquidbounce/lang/en_us.json): текст не переводился и не перефразировался. Отдельный модуль сопоставления служит только для вывода подсказки; он не изменяет идентификаторы, команды, состояние модулей или язык клиента. Неизвестные дополнения, сообщения сервера, имена миров и игроков, подписи клавиш ОС и названия предметов/эффектов Minecraft отображают пришедшие от хоста данные как есть. В [контракте этих данных](https://github.com/CCBlueX/LiquidBounce/blob/43a2a7e8ea6e3ce7a445df907ee12b984e9a4e14/src-theme/src/integration/types.ts) уже присутствуют локализованные `StatusEffect.localizedName`, `PrintableKey.localized`, `ItemStack.displayName`; они не являются английскими надписями, сочинёнными темой.


## Material 3 Single Window 1.1.0

Вариант компоновки одного изменяемого по размеру окна: [Android Developers — Navigation drawer](https://developer.android.com/develop/ui/compose/components/drawer), [Material 3 — Navigation drawer](https://m3.material.io/components/navigation-drawer/specs), [Android Developers — Canonical layouts](https://developer.android.com/develop/ui/views/layout/canonical-layouts). Цвет, форма, состояния, размер строк, типографика, элементы поиска и motion взяты из того же официального пакета Material Web 2.5.0. В отличие от мобильных примеров ширина контейнера и навигации адаптирована под окно Minecraft, а не перенесена буквально; угловой resize — поведение окна, не отдельный компонент Material. Tinted использовался только как пример организации интерфейса. Штатные переключатели, настройки, поиск, Locate и HUD Editor сохраняются.

Движение: [Material 3 — Motion](https://m3.material.io/styles/motion/overview/how-it-works) и токены `md.sys.motion` из Google Material Web. Выбор категории меняет короткое цветовое состояние (short3, 150 мс), а список мягко проявляется без сдвига, чтобы не терять фокус. Изменение размера следит за указателем напрямую; при prefers-reduced-motion переходы отключены.


## Material 3 Studio 1.2.0

Вариант с тремя областями: постоянная навигация, список модулей и настройки выбранного модуля. [Android — Canonical layouts](https://developer.android.com/develop/ui/views/layout/canonical-layouts) описывает list–detail: на широком экране одновременно отображаются список и содержимое, на узком переключаются без потери доступного места. Порог двух колонок относится к реальной ширине списка, а не к физической ширине монитора. Точные пресеты списка и переключателя: [Google Material Web — List](https://material-web.dev/components/list/), [Google Material Web — Switch](https://material-web.dev/components/switch/). Tinted подсказал организацию панелей, но не цвета, скругления или анимацию.


## Material 3 Live 1.3.0

- Мелкие подписи настроек заменены на официальные роли Body Large (16/24) и Title Medium (16/24); вторичные числовые подписи используют Body Medium (14/20). Встроенный Roboto Flex выбирается через токен Google `--md-ref-typeface-plain`. [Android Developers — Material 3 typography](https://developer.android.com/develop/ui/compose/designsystems/material3#typography).
- Поиск следует началу области модулей в широком окне, но не навязывает эту границу в узком. Документация задаёт роль поисковой строки, а выравнивание привязано к компоновке ClickGUI. [Android Developers — Search bar](https://developer.android.com/develop/ui/compose/components/search-bar).
- Bind использует официальную outlined-кнопку Material Web и single-choice segmented button set (Toggle, Hold, Smart). Это тот же выбор режима, без изменения поведения захвата или переключения. [Android Developers — Segmented button](https://developer.android.com/develop/ui/compose/components/segmented-button).
- Фокус клавиатуры не переключает модуль. У строки остаётся лёгкое подчёркивание заголовка; у поиска только один контур при входе клавишей Tab, без дублирующей рамки и без обводки от щелчка.
