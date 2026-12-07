# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
and adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.x.0] - unpublished

### Added

- Filter UI lives in `data-filter`. Each type is a `ControllableDOMInputProps` aggregate (`TextFilter`, `NumberFilter`, `DateFilter`, `DateTimeFilter`, `BooleanFilter`, `SingleTagFilter`, `MultiTagsFilter`, `UnknownTypeFilter`) with `StateManager`, `Operator`, and `Parameter` where needed. `FilterList`, `SortingList`, and the type popups live in `data-filter/interaction`
- Data-input components are grouped by the value they capture: `boolean`, `text`, `number`, `file`, `selection`, and `dateTime`. Stories use the same folders. `InputComponentInterface` is removed. Every data-input aggregate uses `ControllableInputProps`, every data-input state manager uses `InputStateMangerProps`, and other state managers use `StateManagerProps`
- Each of those inputs is an aggregate with `StateManager`, parts, `Context`, `Provider`, and `Consumer`. Folder indexes export the aggregate and types only
- `TabSwitcher` `variant` `'underline' | 'segmented-chips'`, default `'underline'`. The list and each item set `data-style-variant` to that value
- `ExpandableHeader` `triggerProps` for the header toggle button
- `ExpandableContent` `isClosingOnClick` to collapse when the content is clicked
- `HorizontalNavigationBar` and `FullScreenVerticalNavigation` aggregates. The bar is a horizontally scrolling row with dropdown groups. Fullscreen navigation is a `StateManager` overlay (`open` / `close` / `toggle`) wrapping `VerticalNavigationMenu`
- `VerticalNavigationMenu` is a folder under `navigation/` (`Item`, `Context`, `Provider`, `Consumer`). Tree expansion context lives with that aggregate; shared item types stay in `navigation/types.ts`
- Navigation styles split into `horizontal-navigation.css`, `vertical-navigation.css`, and `full-screen-vertical-navigation.css`
- Subpath package exports: `@helpwave/hightide/components`, `@helpwave/hightide/global-contexts`, `@helpwave/hightide/hooks`, and `@helpwave/hightide/utils`, each with types
- `Pressable` for colored buttons, with `coloringStyle` (`filled` | `foreground`), `colorVariant` (`normal` | `tonal` | `transparent`), `bordered`, `elevated`, and `processingIndicator`
- `Button` and `IconButton` `variant`: `elevated`, `filled`, `tonal`, `outlined` (`Button` only), and `foreground`
- `surfaceInverse` button color
- `Icon` for a sized icon element (`xs` through `xl`)
- `Divider` with `direction` `horizontal` or `vertical`
- `ListItem`, `ListActionItem`, and `ListNavigationItem` (`href`, `onClick`, or `LinkComponent`; external links show an external icon)
- Compound `Expandable`: `Expandable.Root`, `Expandable.Trigger` (render prop with toggle props), `Expandable.Content`, `Expandable.Context`, and `Expandable.Consumer`
- `ExpandableSection`, `ExpandableSectionHeader`, and `ExpandableSectionContent` for the previous combined expandable layout
- Compound `Avatar`: `Avatar.Root`, `Avatar.Image`, `Avatar.Fallback`, `Avatar.Name`, `Avatar.StatusIndicator`, and `Avatar.Context`. The combined `Avatar` accepts `status`, `hasStatusIndicator`, and slot props
- Compound `AvatarGroup`: `AvatarGroup.Container`, `AvatarGroup.Overlap`, and `AvatarGroup.AdditionalText`
- Compound `WheelPicker` under `data-input/selection`: `WheelPicker.StateManager`, `WheelPicker.Root`, `WheelPicker.Option`, `WheelPicker.Bar`, and `WheelPicker.Context`, with `value` / `initialValue`, `onValueChange`, `onStateEvent`, `onLoop`, `isLooping`, and `visibleRows`
- `DateWheelPicker`, `TimeWheelPicker`, and `DateTimeWheelPicker`
- `ChatAttachmentMessageBubble`, a `ChatMessageBubble` specialization for a file name, metadata, and optional download action
- `ColoringUtils` with `build` (defaults: mode `static`, color variant `normal`, coloring style `filled`) and setters `dataColor`, `dataColoringMode`, `dataColorVariant`, `dataColoringStyle`, `dataBordered`, and `dataElevated`
- Coloring attributes `data-coloring-mode` (`static` | `interactive`), `data-color`, `data-color-variant`, `data-coloring-style`, `data-bordered`, and `data-elevated`. Hover (8%) and press (16%) state layers apply only when mode is `interactive`
- `--coloring-state-hover` and `--coloring-state-press`
- `--appearance-subtle` (`70%`)
- `text-description`, which sets the text color from the active foreground and background
- Added a `ModalPanel` component for the modal panel
- The hightide-utils `locales` folder is copied into `dist` during the build and exported as `@helpwave/hightide/locales/*`

### Changed

- Filter state managers share `FilterStateManagerProps`
- `Menu`, `FullScreenVerticalNavigation`, and `AppPage` report open changes through `onIsOpenChange` instead of `onStateChange`
- Data-input state managers take `DOMInputStateMangerProps` and `children` only for state ownership. `initialState` is removed. Aggregates keep that state in `useStateStore` and commit it with `useStateStoreBindings`, so uncontrolled keys stay in the store and controlled keys are reported through `onValueChange`
- `ThemeConfig`, `LocalizationConfig`, and the base `HightideConfig` come from `@helpwave/hightide-utils/context`. Web `HightideConfig` adds `tooltip`
- Default locales and theme metadata use `HightideSupportedLocaleInformation` and `HightideSupportedThemeInformation`. Theme labels use `themeNameLight` / `themeNameDark`
- `Table` and `TableWithSelection` take columns only through `columns`. `TableColumn` and column registration are removed
- `FileInput` is an aggregate with `FileInput.StateManager`, `FileInput.Layout`, `FileInput.Input`, `FileInput.Trigger`, and `FileInput.Menu`. `FileInput.Layout` places the file input and the trigger together
- Data-input aggregates, including `Select`, `MultiSelect`, `Combobox`, `FileInput`, and `LabelledCheckbox`, use `value`, `initialValue`, `onValueChange`, and `onStateEvent`. Completion dispatches `{ type: 'commit', value }`. `isInvalid`, `isDisabled`, `isReadOnly`, and `isRequired` replace `invalid`, `disabled`, `readOnly`, and `required`. `NumberStepperInput` uses `isLooping`, `incrementProps.className`, and `decrementProps.className`
- Property fields (`PropertyBase`, `TextProperty`, `NumberProperty`, `DateProperty`, `CheckboxProperty`, `SingleSelectProperty`, and `MultiSelectProperty`) use `ControllableInputProps`. `required` and `readOnly` are removed. `isRequired` and `isReadOnly` apply to the shell and the input. `isDisabled` or `isReadOnly` locks clear and remove. A field is invalid when `isInvalid` is set, or when it is required and empty. `TextProperty`, `DateProperty`, `SingleSelectProperty`, and `MultiSelectProperty` forward `value`, `initialValue`, `onValueChange`, and `onStateEvent`. `NumberProperty` emits `change` and `commit`. `CheckboxProperty` emits `toggle` and can start from `initialValue`. `PropertyBase` children receive `isRequired` instead of `required`
- `Menu` is a compound component: `Menu.StateManager`, `Menu.Trigger`, `Menu.Content`, `Menu.Item`, `Menu.NavigationItem`, `Menu.Context`, `Menu.Provider`, and `Menu.Consumer`. `Menu.Item` is the action tile and closes the menu when `isClosingOnClick` is set. Open, close, and toggle go through the state manager
- `TabSwitcher` is an aggregate with `TabSwitcher.StateManager`, `TabSwitcher.Layout`, `TabSwitcher.TabList`, `TabSwitcher.TabPanel`, `TabSwitcher.Context`, `TabSwitcher.Provider`, and `TabSwitcher.Consumer`. `TabView` and the panel portal are removed. `activeId`, `onActiveIdChange`, and `initialActiveId` stay the same
- `segmented-chips` uses fully rounded outer corners, slightly rounded inner corners, a primary active item, and neutral inactive items. `underline` keeps the current bottom border
- Form creation and validation use `@helpwave/hightide-utils/form`. `FormField` keeps its current props and bag
- Click and keyboard handlers no longer call `event.stopPropagation` (`Button`, `IconButton`, `Select`, `MultiSelect`, `FileInput`, `HorizontalNavigationBar`, `Expandable`, and `PropsUtil` helpers)
- `Button` no longer stops click bubbling; `allowClickEventPropagation` has no effect
- `Expandable` header is a `<button>`; `allowContainerToggle` is removed
- `FAQSection` uses `isClosingOnClick` instead of container toggle
- `Navigation` is replaced by `HorizontalNavigationBar` and `FullScreenVerticalNavigation`. Links use `url` instead of `link`, and every item requires `id`. Horizontal items reuse the vertical row, hover, focus, icon, and external-link treatment. `AppPage` mobile uses fullscreen vertical navigation; desktop keeps `AppSidebar` with `VerticalNavigationMenu`
- `VerticalNavigationMenu` moved from `navigation-menus/` to `navigation/VerticalNavigationMenu/`. `NavigationProvider`, `useNavigationContext`, and `useNavigationItem` are `VerticalNavigationMenu.Provider`, `useVerticalNavigationMenuContext`, and `useVerticalNavigationMenuItem`
- `MultiSelectChipDisplayTrigger` uses an overlay click target so chip remove buttons do not need to stop propagation
- The package is `"type": "module"` and no longer publishes a root `.` export. Import from the subpath exports above
- Component styling uses class names instead of `data-name`
- `Button` and `IconButton` take `variant` instead of `coloringStyle` (`solid`, `outline`, `text`, `tonal`, `tonal-outline`). `Button` children are a string, with `leading` and `trailing` icon components. Processing shows a spinner in place of an icon
- `Card` is a sized container. Title, description, leading, and trailing content are composed by the caller
- `NavigationItemData` is shared by `HorizontalNavigationBar`, `FullScreenVerticalNavigation`, and `VerticalNavigationMenu`: a link (`url`, optional `external`), a group (`items`), or a label, each with optional `icon`
- `Expandable` is the compound primitive. The previous combined component is `ExpandableSection`
- `DatePicker` is `CalendarDatePicker` and `DayPicker` is `CalendarDayPicker`. Date, year-month, and time selection use wheel pickers. `DateTimePicker` `timeInputProps` configures `TimeWheelPicker`
- Interactive color no longer uses dedicated hover tokens. Hover and press are a foreground state layer, or the same mix on elements that cannot paint a pseudo-element (native inputs and table rows)
- Interactive controls no longer animate color transitions
- `ChatMessageBubble` requires `direction` and takes `timestamp` as a `Date` and `status` (`sending` | `sent` | `received` | `read`), matching native. String children render as message text; other children render inside the bubble
- `ChatMessageBubble` uses static coloring (`primary` outgoing, `neutral` incoming). Its timestamp and status icon use `text-description`
- Palette colors are `oklch`, with the hex value declared first so older browsers keep a color. The gray scale uses even lightness steps
- `color-mix` interpolates in `oklch` (coloring, focus, inputs, tables, properties, and the process-model active fill)
- Description text is no longer a fixed gray. `text-description` mixes `--coloring-foreground` (otherwise `--color-on-surface`) into `--coloring-color` (otherwise `--color-surface`) at `--appearance-subtle`
- Dark theme background is `gray-800`, surface is `gray-700`, surface variant is `gray-750`, and primary stays `purple-500`
- Coloring custom properties start as `initial` instead of `transparent`
- `Select` and `MultiSelect` show the search field when the option count is at least `searchableThreshold` (default `6`)
- `Select` and `MultiSelect` menu options use interactive foreground coloring with `surface-inverse` instead of a primary highlight
- Input elements no longer set coloring data attributes. `Select` and `MultiSelect` triggers use the input hover and press background
- `WheelPicker` moved from `interaction` to `data-input/selection`. It uses `ControllableDOMInputProps` (`initialValue`, `isDisabled`, `isInvalid`, `isReadOnly`, `isRequired`, `onStateEvent`) and dispatches `change`, `commit`, and `loop`
- Clicking a looped `WheelPicker` value selects it, including the repeated value past the end of the list
- `DateTimePickerDialog` centers its wheels horizontally
- `date-time-input-dialog-popup` sets `data-time-format` (`12h` or `24h`). A 12-hour `dateTime` popup uses a larger tablet minimum width
- Value callbacks use `ControllableInputProps`, including optional `initialValue`, `isInvalid`, `isDisabled`, `isReadOnly`, and `isRequired`. Form fields keep `FormFieldDataHandling` for their required `value`, `onValueChange`, and `onStateEvent` props
- Components are grouped into `layout`, `interaction`, `data-input`, and `visualization`. Feature folders such as `chat` and `branding` use the same grouping
- `TabSwitcher`, `ListActionItem`, and `ListNavigationItem` live in `layout`
- `ChatConversationRow` is an aggregate wrapping `ListActionItem`, with `Layout`, `Avatar`, `Content`, `Header`, `Title`, `Timestamp`, `Body`, `Preview`, `SentIndicator`, `UnreadCount`, `Context`, `Provider`, and `Consumer`. The combined component takes `layoutRef` / `layoutProps` and matching `*Ref` / `*Props` for each part
- `BreadCrumbs` is an aggregate with `Layout`, `Item`, `Link`, `Divider`, `Context`, `Provider`, and `Consumer`. The combined component takes `crumbs`, `LinkElement`, `divider`, `layoutRef` / `layoutProps`, `itemProps`, `linkProps`, and `dividerProps`. Each crumb can set `className` and `style`
- `AppPage` is an aggregate with `StateManager`, `Layout`, `Sidebar`, `SidebarHeader`, `SidebarNav`, `SidebarFooter`, `Body`, `Header`, `MenuButton`, `Content`, `Main`, `Context`, `Provider`, and `Consumer`. It owns fullscreen-nav `isOpen` (`open` / `close` / `toggle`) and composes `FullScreenVerticalNavigation.StateManager` and `FullScreenVerticalNavigation.Panel`. `hasSpacer` sets `data-bottom-spacer` on `Main`
- `ListActionItem` forwards a ref to its button
- `ChatMessageComposer` is an aggregate with `StateManager`, `Layout`, `ActionLayout`, `Textarea`, `SendButton`, `Context`, `Provider`, and `Consumer`. The combined component takes `layoutRef` / `layoutProps`, `actionLayoutRef` / `actionLayoutProps`, `textareaRef` / `textareaProps`, and `sendButtonRef` / `sendButtonProps`. `placeholder` is set through `textareaProps`, send tooltip through `sendButtonProps`. Events are `change`, `blur`, and `send`. `isDisabled`, `isReadOnly`, `isInvalid`, and `isRequired` apply to the textarea, not the layout. It uses `ControllableInputProps` and lives in `chat/data-input`
- `TextInput` and `Textarea` no longer dispatch `compositionStart` or `compositionEnd`
- `properties` is its own component folder. A folder that holds one aggregate uses that aggregate's name, including `Drawer`, `PopUp`, and `Table`. Stories follow the same folders
- `Select`, `MultiSelect`, and `Combobox` take an `options` array on the state manager. A string value can omit `id` and `label`; both default to that string. Any other value requires `id` and `label`. An option can set `disabled` and `visual` (`className`, `style`, `content`)
- `Select` and `MultiSelect` parts are `StateManager`, `Trigger`, `PopUp`, `Searchbar`, `List`, `Context`, `Provider`, and `Consumer`. `MultiSelect.ChipDisplayTrigger` remains. The combined components take `triggerRef`, `popupRef`, `searchbarRef`, and `listRef`, with `triggerProps`, `popupProps`, `searchbarProps`, and `listProps`
- `Combobox` parts are `StateManager`, `Searchbar`, `PopUp`, `List`, `ListItemElement`, `Context`, `Provider`, and `Consumer`. The search field stays outside the popup. The combined component takes `searchbarRef`, `popupRef`, and `listRef`. Placeholder is set through `searchbarProps`. `isAllowingNewValue` and `onNewValueAdded` offer a value that is not already in `options`
- `Select.List`, `MultiSelect.List`, and `Combobox.List` render `options` and take `listElement` for a custom row. The state manager owns the list ref and option refs, and scrolls the highlighted row into view
- Selection state managers use `ControllableDOMInputProps`. Optional `id` is set on the `Select` and `MultiSelect` trigger, and on the `Combobox` search input
- `Select` and `MultiSelect` values are no longer `T | null`. An empty selection is omitted
- Readonly `.input` text, border, and focus use 80% opacity
- `Carousel` is a compound component: `Carousel.Root`, `Carousel.Container`, `Carousel.Slide`, `Carousel.Arrows`, `Carousel.FadeLayover`, `Carousel.Stepper`, `Carousel.Context`, and `Carousel.Consumer`. The combined `Carousel` still composes them from `children`, `hintNext`, `arrows`, `dots`, and `blurColor`
- `Modal` is a compound component: `Modal.Root`, `Modal.Container`, `Modal.Background`, `Modal.Content`, `Modal.Title`, `Modal.Description`, `Modal.CloseButton`, `Modal.Opener`, `Modal.Context`, and `Modal.Consumer`. The combined `Modal` takes `titleElement`, `description`, `position`, `isClosable`, and slot props `containerProps`, `backgroundProps`, `contentProps`, `titleProps`, `descriptionProps`, and `closeButtonProps`
- `isClosable` (default `true`) hides the close button and ignores close requests when `false`
- `Modal.Container` closes on Escape when the event default has not been prevented
- `ConfirmDialog` is `ConfirmModal`, `DiscardChangesDialog` is `DiscardChangesModal`, `InputDialog` is `InputModal`, `LanguageDialog` is `LanguageModal`, and `ThemeDialog` is `ThemeModal`
- `Modal` content max width is `calc(min(100vw - 1rem, 60rem))` by default, `calc(min(100vw - 2rem, 80rem))` from the tablet breakpoint, and `calc(min(100vw - 4rem, 120rem))` from the desktop breakpoint
- `Modal` content min height is `calc(min(64rem, 100vh - 1rem))` by default, `calc(min(64rem, 100vh - 2rem))` from the tablet breakpoint, and `calc(min(64rem, 100vh - 4rem))` from the desktop breakpoint
- `ConfirmModal` and `DiscardChangesModal` action buttons stack in a column below the tablet breakpoint
- `input-element` to a component className instead of a tailwind utility
- default element sizes to match hightide-design
- updated `Modal` parts stylings

### Removed
- `interaction/data`. Filters, sorting, and filter popups live in `data-filter`
- `useTranslatedValidators`. Form validation returns error codes from `FormValidationUtils` without translating them
- `ExpandableRoot`'s `allowContainerToggle`
- Root import `@helpwave/hightide` (`src/index.ts`)
- `ActionCard`, `NavigationCard`, `AvatarWithStatus`, and `AvatarWithLabel`
- `ScrollPicker`
- `TimeInput`
- `ExpandableHeader`
- `coloringStyle` values `solid`, `outline`, `text`, and `tonal-outline` on `Button` and `IconButton`
- CSS class `coloring` and the hover color tokens `--color-primary-hover`, `--color-secondary-hover`, `--color-positive-hover`, `--color-warning-hover`, `--color-negative-hover`, `--color-surface-hover`, `--color-neutral-hover`, `--color-neutral-text-hover`, and `--color-neutral-outline-hover` (light and dark)
- `ChatMessageCard` and `ChatAttachmentCard`. Structured messages are composed with `ChatMessageBubble`; file messages use `ChatAttachmentMessageBubble`. `ChatMessageBubble` `readReceipt` is replaced by `status`
- Fixed `--color-description` tokens (`gray-600` in light, `gray-400` in dark)
- `showSearch` on `Select` and `MultiSelect`
- `Select.Root`, `Select.Content`, `Select.Option`, `MultiSelect.Root`, `MultiSelect.Content`, `MultiSelect.Option`, `Combobox.Root`, `Combobox.Input`, and `Combobox.Option`. Options are data on the state manager. The menu is `PopUp`, `Searchbar`, and `List`
- `contentProps` on combined `Select` and `MultiSelect`. Use `popupProps`
- Standalone `CarouselTabs` and `CarouselSlide`. Use `Carousel.Stepper` and `Carousel.Slide`
- Unused `Carousel` prop `overScrollThreshold`
- `Dialog`, `DialogRoot`, and `DialogOpenerWrapper`. Use `Modal`
- CSS classes `dialog-container`, `dialog-background`, and `dialog-content`. Use `modal-container`, `modal-background`, and `modal-content`
- `isModal` on `Modal`. A modal is always a modal
- `backgroundClassName` and `containerClassName` on `Modal`. Use `backgroundProps` and `containerProps`
- `ConfirmDialog`, `DiscardChangesDialog`, `InputDialog`, `LanguageDialog`, and `ThemeDialog`
- `coloring-*` classNames in favor of the new coloring data attributes
- `Navigation`, `NavigationItemList`, `NavigationItemType`, and `AppPageNavigationItem`
- `navigation-menus/` folder. Use `VerticalNavigationMenu/` and `navigation/types.ts`

## [0.19.0] - 2026-11-06

### Added

- `CookieUtils` with `get`, `set`, `remove` and `resolveRegistrableDomain` to find the registrable domain (eTLD+1) of a host
- `useCookieKeyValueStore` storing values in prefixed cookies on a shared domain, with an optional `fallbackStore` for reading and syncing legacy values; the domain is resolved after mounting to stay hydration safe
- `preferenceStorage` config (`shareAcrossSubdomains`, `cookieDomain`, `cookiePrefix`) on `HightideConfig`
- `usePreferenceStore` returning the store used for persisting user preferences
- `ThemeProvider` `store` prop to override the store used for the theme

### Changed

- Theme and localization preferences are stored in cookies on the registrable domain by default (e.g. `helpwave.de`), so all subdomains share them; localStorage is kept as fallback and migrated automatically. Disable with `preferenceStorage.shareAcrossSubdomains: false`


## [0.18.0] - 2026-10-13

### Added

- Default supported locales and theme name translations for Portuguese (Brazil) (`pt-BR`), Spanish (`es-ES`), French (`fr-FR`), Dutch (`nl-NL`), Italian (`it-IT`), Polish (`pl-PL`), Turkish (`tr-TR`), Romanian (`ro-RO`), Greek (`el-GR`), and Russian (`ru-RU`)
- Localized date segment placeholders for the new locales

## [0.17.2] - 2026-09-23

### Added

- Localization re-exports `Weekday` and `CalendarType`

### Changed

- Default `de-DE` and `en-US` locale info includes `defaultIs24HourFormat`, `defaultStartingWeekday`, and `defaultCalendarType`
- `DayPicker` uses localization `startingWeekday` when `weekStart` is omitted
- Time inputs follow the locale hour-format default (`en-US` 12-hour, `de-DE` 24-hour) unless overridden

### Fixed

- `card` styling now applies the min-height correctly to the root element instead of the header

## [0.17.1] - 2026-09-18

### Changed

- When only one file is allowed, the trigger opens the system picker directly instead of the multi-file dialog
- Extra picks beyond `maxFiles` are dropped. The picker dialog shows the maximum file count and, when `accept` is set, the allowed file types. Add file is disabled when the limit is reached; the system picker is single-select when one slot remains

## [0.17.0] - 2026-09-17

### Added

- Compound `FileInput`: `FileInput.Root`, `FileInput.Trigger`, `FileInput.Menu`, `FileInput.Context`, `FileInput.Provider`, and a combined `FileInput` that assembles them
- Selected files render as one-line rows in the trigger (file icon and name) with an add icon when empty and an edit icon when files are present
- Opening the trigger shows a modal titled Select files with remove actions, an add button, and drag-and-drop while the dialog is open
- Duplicate files are kept only once when merging a new selection
- While the picker is open, dragging a file shows a dashed primary border on the dialog that becomes solid when the file is over the dialog itself
- `maxFiles` limits how many files can be selected; `maxVisualFiles` on `FileInput` and `FileInput.Trigger` caps trigger rows and shows `+ N more files` for the rest

## [0.16.5] - 2026-09-10

### Changed

- Visual focus styles use `:focus-visible` or `has(:focus-visible)` instead of `:focus`; the default focus ring is still cleared with `:focus`

## [0.16.4] - 2026-09-09

### Changed

- Browser `window` and `document` are read through `SafeGlobals`, which logs and returns `null` when they are missing
- Call sites that can wait until mount now access those globals inside `useEffect` or `useLayoutEffect`

## [0.16.3] - 2026-09-09

### Fixed

- Dark `ThemeProvider` mapping used the light theme payload instead of dark
- Dialog content `data-name` is always `dialog-content` and is no longer taken from props
- Document access is optional-chained so focus, portal, click-outside, transition, date-time, virtualization, and theme `data-theme` code does not throw when `document` is missing

## [0.16.2] - 2026-09-09

### Added

- `dev` script (`tsup --watch`) for continuous rebuilds of the compiled package

## [0.16.1] - 2026-09-03

### Added

- `isProcessing` on `Button` and `IconButton`: clicks are ignored while processing
- `Button` shows a loading spinner in an absolutely positioned overlay with a 40% opacity `surface` background
- `IconButton` replaces its icon with a loading spinner
- `LoadingSpinner` for inline loading indication

## [0.16.0] - 2026-09-02

### Changed

- `Select` and `MultiSelect` are now the only public exports of their folders; parts are attached as `Select.Root`, `Select.Trigger`, `Select.Content`, `Select.Option`, `Select.Context`, and `Select.Provider`
- Combined `Select` / `MultiSelect` use `triggerProps` and `contentProps` instead of `buttonProps` and `contentPanelProps`
- `MultiSelect.ChipDisplayTrigger` exposes the chip-display trigger; compose it with `MultiSelect.Root` and `MultiSelect.Content`
- `Select.Option` / `MultiSelect.Option` no longer take a separate `id`: string options omit `valueId` and use `value` as the id (`label` optional, defaults to `value`); other `T` require `value`, `valueId`, and `label`
- Registered options are `{ value: { value: T, id }, label, display?, disabled? }` instead of a flat `{ id, value, label }`; selection callbacks still emit `T`
- `selectedDisplay` on `Select` receives the registered option, so the selected `T` is `option.value.value`

## [0.15.5] - 2026-09-01

### Changed

- Folder and package entry `index.ts` files are maintained explicitly and committed; the barrel generator is no longer run as part of `init`, `build`, or `clean`

## [0.15.4] - 2026-07-23

### Changed

- Same-package imports now use relative paths instead of the `@/` alias; directory barrel imports were rewritten to concrete modules
- Removed `@/*` TypeScript path mapping, Storybook Vite `@` alias, and Jest `@/` mapper
- ESLint bans `@/` imports via `no-restricted-imports`

## [0.15.3] - 2026-07-22

### Added

- Deep merge helper for `supportedLocales` records in `HightideConfigProvider`
- Storybook demos under `stories/Internationalization/ExtendTranslations.stories.tsx` for overlaying custom translation keys and registering a new locale (`fr-FR`) via `HightideProvider`

### Changed

- `supportedLocales` is now a `SupportedLocalesConfig` record keyed by locale id with `{ localName }` (no `locale` field on the value)
- `LanguageSelect` iterates `Object.entries(supportedLocales)`

## [0.15.2] - 2026-07-22

### Added

- `SupportedThemesConfig` / `ThemeInformation` web types that allow optional `theme` payloads (translations-only theme modes for CSS `data-theme` styling)
- Deep merge helper for `supportedThemes` records in `HightideConfigProvider`

### Changed

- `supportedThemes` is now a record keyed by theme mode (`light` / `dark` / …) with `nameTranslations`, replacing the previous array of `{ theme, nameTranslations }`
- `ThemeProvider` maps translation-only configs into `useCreateThemeConfig` and sets `data-theme` from `themeMode`
- `useTheme` returns `ThemeConfigValue<unknown>` with `preferredThemeMode` / `themeMode` (replacing `preferredTheme`)
- `ThemeSelect` iterates `Object.entries(supportedThemes)` and uses `preferredThemeMode`

### Removed

- `ThemeIcon` component and its Storybook story (icons removed from `ThemeSelect` options)

## [0.15.1] - 2026-07-08

### Added

- `ScrollableList` layout component with optional `header`/`footer` slots around a scrollable content area, per-section `className` overrides, and polymorphic `as` element
- `useThrottle` hook returning a throttler with configurable interval and per-call override; Storybook story and unit tests
- `useDebouncer` hook returning a debouncer with configurable interval and per-call override; Storybook story and unit tests
- Interactive Chat Demo Storybook story composing the chat component set in a responsive two-pane Tailwind layout
- `ChatConversationSentIndicator` type (`sent` | `sentAndReceived`) for `ChatConversationRow`
- Per-component chat CSS theme files under `src/style/theme/components/chat/`

### Changed

- `ChatComposer` renamed to `ChatMessageComposer` with auto-growing `textarea` input (up to 7 lines), an `actions` slot replacing built-in camera/attachment buttons, and window-resize height syncing
- `ChatConversationList` now extends `ScrollableList`; built-in title, create button, and search bar removed in favor of composable `header`/`footer` slots
- `ChatConversationRow` `sentIndicator` enum replaces `hasSentIndicator`; unread state derived from `unreadCount` instead of a separate `isUnread` prop
- `ChatThreadHeader` `leftActions`/`rightActions` slots replace built-in back/call/add-contact buttons and `leading`/`trailing` slots
- Chat component CSS split from monolithic `chat.css` into per-component files imported via `chat/index.css`
- `useResizeCallbackWrapper` renamed to `useWindowResizeObserver` (same API)

### Removed

- `ChatLayout` two-pane layout component with responsive single-pane behavior and `listPosition` option
- `ChatThread` column layout with `header`/`footer` slots (previously co-exported from `ChatLayout`)
- Monolithic `chat.css`
- `useResizeCallbackWrapper`
- Unit tests for the chat component set

## [0.15.0] - 2026-07-06

### Added

- `AppZumDocLogo` component with the official App zum Doc logo, configurable `frontColor`, `backColor`, and `size`, and an `animate` prop (`loading` fills both logo parts clockwise, plus `pulse` and `bounce`)
- `AppZumDocBadge` component with the App zum Doc logo and wordmark, mirroring `HelpwaveBadge`
- Chat component set for the App zum Doc messaging surfaces, styled via class names with `className` forwarding on every component:
  - `ChatLayout` two-pane layout (conversation list + open thread) with responsive single-pane behavior below the tablet breakpoint, a `listPosition` option (`left`/`right`), no default border or rounding, nestable into `AppPage`
  - `ChatThread` column layout with `header` and `footer` slots
  - `ChatConversationList` with optional `title`, optional create button (`onCreate`), toggleable built-in `SearchBar` (`hasSearch`, `onSearch`), and `header`/`footer` slots around a scrollable row area
  - `ChatConversationRow` with avatar presence, timestamp, preview, sent indicator, unread count pill, and `selected`/`unread` states
  - `ChatThreadHeader` with avatar presence, title, subtitle, optional action buttons rendered only when their handler is set (`onBack`, `onCall`, `onAddContact`), and `leading`/`trailing` slots
  - `ChatMessageList` scrollable message pane with optional `autoScroll`
  - `ChatMessageBubble` incoming/outgoing bubble with asymmetric radii, inline timestamp, and optional read receipt
  - `ChatMessageCard` structured message card (e.g. appointment proposal, prescription request, referral) with icon, title, subtitle, badge, body, and action footer
  - `ChatAttachmentCard` with file icon, filename, metadata, and a download action shown only when `onDownload` is set
  - `ChatComposer` with controlled or uncontrolled value, optional camera and attachment buttons rendered only when their handler is set (`onCamera`, `onAttachment`), `leading`/`trailing` slots, and enter-to-send
  - `ChatQuickReplyChip` outlined pill button with active state
  - `ChatSystemLine` centered status line with icon
  - `ChatDateDivider` centered date pill
- `time` mode for `TimeDisplay` rendering only the localized time, usable for chat timestamps
- Unit tests for the chat component set and the App zum Doc branding components

## [0.14.5] - 2026-07-06

### Added

- `TimeInput` `allowLooping` prop (default `false`) to control stepper value looping; logs an experimental-feature warning via `useLogOnce` when enabled
- Class-based CSS theme files for `DatePicker`, `DateTimePicker`, `DateTimePickerDialog`, and `YearMonthPicker`
- `DateTimePicker` container-query layout: date and time stack vertically by default and switch to a horizontal row at 24rem for minute/second precision or 40rem for millisecond precision
- `DateTimePickerDialog` container-query action bar: stacks vertically in narrow containers and switches to a horizontal row at 20rem
- `DateTimeInput` popup `data-mode` attribute for mode-specific dialog sizing
- `TabPanel` `data-in-custom-tab-view` attribute so panels skip default padding when portaled into a custom `TabView`
- `DateTimePickerDialog` Storybook story

### Changed

- Date/time picker family (`DatePicker`, `DateTimePicker`, `DateTimePickerDialog`, `DayPicker`, `YearMonthPicker`, `DateTimeField`, `DateTimeInput`) migrated from `data-name` selectors to class-based CSS
- `DatePicker` always shows today/previous/next navigation buttons (disabled outside day view); month label uses short month format
- `DateTimeInput` dialog popup uses a viewport-capped `min-width` and applies the wider tablet width only for `dateTime` mode
- `FormFieldLayout` error message moved from absolute positioning to in-flow layout with padding

### Fixed

- `TableProvider`'s `computeWidth` method not checking whether a float was parsed correctly
- Add missing enum value "time" to the translation for key `sDateTimeSelect`

## [0.14.4] - 2026-07-06

### Changed

- Updated readme.md

## [0.14.3] - 2026-07-06

### Added

- `TabSwitcher` `tabSwitcherWithTabView` Storybook story demonstrating a custom `TabView` layout
- `Browser Compatibility/Safari` Storybook story with demos for CSS that requires WebKit prefixes (`sticky`, `user-select`, `appearance`, `touch-action`, `transform`, `::-webkit-scrollbar`)

### Changed

- `TabSwitcher` (`TabList`, `TabListItem`, `TabPanel`) migrated from `data-name` to class-based CSS
- `TabPanel` default padding only applied when not rendered inside a custom `TabView`
- `TimeInput` layout no longer wraps stepper segments
- `NumberStepperInput` increment/decrement buttons use `tabIndex={-1}`
- `useAnchoredPosition` default `screenPadding` reduced from 16 to 4
- `useHightideTranslation` passes an empty object to ICU interpolation when `values` is undefined
- `init` script now runs `npm i`, `clean`, and `build-intl`; `clean` also removes `storybook-static`

### Fixed

- `DayPicker` no longer steals focus when the displayed month changes unless focus is already inside the picker
- `NumberStepperInput` keyboard hold-to-repeat stops when the input loses focus
- Date/time picker layout, dialog sizing, and responsive behavior in constrained containers
- `useAnchoredPosition` to account for keyboards on mobile devices

## [0.14.1] - 2026-07-05

### Changed

- `browserslist` now explicitly targets desktop Safari and older Apple browsers (`Safari >= 11`, `iOS >= 11`) so autoprefixer emits the required `-webkit-` prefixes in the published CSS

### Fixed

- Table containers in page-scroll mode (`data-page-scroll`) no longer grow beyond 100% width; horizontal overflow now scrolls inside the table container instead of the surrounding page, while vertical scrolling stays on the page

## [0.14.0] - 2026-07-05

### Added

- `LabelledCheckbox` component with configurable label/checkbox positioning, container click handling, and accessible label association via `id` / `aria-labelledby`
- `AvatarWithLabel` component for displaying an avatar beside a name or label
- `ImageComponent` prop on `Avatar` and `AvatarGroup` to replace the default `img` element (same props as a native `img`)
- `NumberInput` component with configurable width, range validation, and optional display formatting
- `NumberStepperInput` component with increment/decrement buttons, hold-to-repeat via `useStepperHold`, optional looping, and `onLooped` callback
- `TimeInput` component with vertical number steppers for hours, minutes, seconds, and milliseconds; AM/PM toggle buttons; zero-padded hour and minute display; date carry on loop events
- `ChangingNumber` component and `useChangingNumber` hook for animating between numeric values using a configurable easing `curve` and `animationTime` (defaults to ease-in-ease-out)
- `curve.ts` utilities: `Curve` type, `CurveBuilderUtil` with exponential rate, cubic-bezier, and `easeInEaseOut` curves
- `MathUtil.resolveLoopingRangeValue`, `MathUtil.roundModulo`, and `MathUtil.clamp01`
- `useStepperHold` hook for exponential step-based value changes during button hold
- `browserslist` configuration in `package.json` targeting common desktop and mobile browsers for autoprefixer
- CSS vendor prefix tests verifying generated `dist/style/globals.css` contains `-webkit-`, `-moz-`, and related prefixes
- Unit tests for `MathUtil`, `array` utilities, and `LoopingArrayCalculator`
- `TooltipConfig.screenPadding` (default `1`) applied by `TooltipDisplay` when positioning
- `increaseValue` and `decreaseValue` translation keys

### Changed

- CSS build (`build-css`) now runs through the PostCSS pipeline (`@tailwindcss/postcss` + autoprefixer) so browser targets apply to published CSS
- `Checkbox` adds an `interactive` prop for non-interactive use inside `LabelledCheckbox`
- `Card`, `ActionCard`, and `NavigationCard` styling moved from `data-name` selectors to class-based CSS (`.card`, `.card-header`, `.card-title`, etc.) with updated padding and size variants
- `NavigationCard` now renders as the link root element (`HTMLAnchorElement` ref) with surface, padding, focus outline, and hover shadow on the anchor; removed the outer wrapper `div`
- `NavigationCardLinkProps` now extends full `AnchorHTMLAttributes`
- `Card` and `ActionCard` no longer accept a `data-name` override prop
- `DateTimePicker` uses `TimeInput` instead of `TimePicker`, stacks date above time in a column layout, and renames `timePickerProps` to `timeInputProps`
- `Tooltip` applies `pointer-events-none` and `touch-none` via CSS instead of inline styles
- Easing helpers from `easeFunctions.ts` consolidated into `curve.ts`
- `MathUtil.clamp` call sites updated to the `clamp(value, min, max)` signature across `Pagination`, `ScrollPicker`, `columnSizeUtil`, and related code

### Removed

- `easeFunctions.ts` (replaced by `curve.ts`)
- `TooltipMany` Storybook story
- `scrollable-x`, `scrollable-y`, `scrollable-none` in the `scrollable.css`

### Fixed

- Published CSS missing browser vendor prefixes
- `ChangingNumber` animation after removal of the legacy stepper change-rate utilities

## [0.13.5] - 2026-07-04

### Changed

- Sticky table headers are now pure CSS (`position: sticky`) in every scroll mode: the `AppPage` header moved out of the scroll container (new `app-page-body` wrapper) and page-scroll table containers no longer create their own scrollport, removing the per-scroll-event JS repositioning (`getBoundingClientRect` + `transform`) that lagged behind fast scrolling
- Virtualized table rows and card-grid rows are memoized, so the re-render the virtualizer triggers on every scroll frame only reconciles the row list instead of re-rendering every visible cell
- Infinite scroll (`onReachBottom`) is derived from the virtualizer's rendered range instead of an extra scroll listener, removing per-scroll-event forced layout reads (`scrollHeight`/`clientHeight`)
- Inactive virtualizer instances get a zero item count so they no longer hold measurement caches for the full row set
- Naturally sized (`columnSizingMode: 'natural'`) virtualized tables lock their measured column widths once rows are rendered (`data-natural-locked`, fixed table layout), so virtual row swaps no longer re-run the full-table auto layout or make the header shift; widths re-measure on viewport resize and user-resized columns keep their width
- Column resize drags are clamped to the column's `minSize` (users can widen resizable columns freely but can no longer drag them below their minimum width), track the pointer without the previous one-event lag, and batch their table-state updates per animation frame instead of per pointermove

### Fixed

- Column resize drags no longer freeze mid-gesture: the resize handle now captures the pointer and prevents the browser's default press behaviour, so a native text-selection drag (started from previously selected header text) can no longer cancel the pointer stream after the first move
- Row measurement (`ResizeObserver`) is batched into animation frames and scroll-idle detection uses the native `scrollend` event where available

### Removed

- `stickyScroll` prop on `TableHeader` (obsolete: sticky headers no longer need JS positioning)

## [0.13.4] - 2026-07-03

### Fixed

- Page-sticky table headers no longer show the rows underneath them: the translated `thead` now stacks above positioned cell content (buttons, selects), so its opaque header background covers the rows it slides over

## [0.13.2] - 2026-07-03

### Added

- `columnSizingMode: 'natural'` on the table: disables the fill-the-container width negotiation so the browser's auto layout sizes columns to their content (respecting `minSize`); explicitly resized columns keep their width and drags start from the rendered width
- `stickyScroll: 'page'` on the table header (auto-derived from the `'page'` virtualization mode): keeps the header visible while the surrounding page scrolls, offset below the AppPage header

### Changed

- Only the virtualizer matching the active scroll mode attaches scroll listeners and resize observers; `VirtualizedCardGrid` disables them entirely below its virtualization threshold

## [0.13.1] - 2026-07-03

### Fixed

- `page` virtualization now binds to the `AppPage` content area directly, so a list whose data loads after mount no longer renders zero rows (previously the empty content never overflowed, so no scroll container was found and the virtualizer deadlocked)

## [0.13.0] - 2026-07-03

### Changed

- Introduced virtualized infinite scrolling for generic usage
- Implemented anchestor scroll element detection for infite scrolling

## [0.12.16] - 2026-07-02

### Changed

- Removed dependencies on `radix-ui` and `next` for the build
- Components that used `next/link` or `next/image` now expose a `LinkComponent` or `ImageComponent` attribute that can be used to change the type

## [0.12.15] - 2026-07-01

### Fixed

- `VerticalNavigationMenuItem` styling to allow for using the full row when no children exist

## [0.12.14] - 2026-07-01

### Changed

- `SearchBar` styling by moving it to CSS

### Fixed

- `IconButton` removing all classNames after the last change

## [0.12.13] - 2026-07-01

### Changed

- `NavigationCard` now expects a link to define href

## [0.12.12] - 2026-07-01

### Changed

- Update `NavigationCard` and `ActionCard` styling by enlarging the shadow on hover
- Allow replacing the link in the `NavigationCard`

## [0.12.11] - 2026-07-01

### Added

- Reusable tree hooks under `src/hooks/trees/`: `useTreeExpansion`, `useTreeFocusNavigation`, `useTreeNavigation`, and `treeUtilities`
- `useTreeExpansion` controlled/uncontrolled expanded IDs via `expandedIds`, `onExpandedIdsChange`, and `initialExpandedIds` (`useControlledState`)
- `pruneCollapsedSubtrees` option on `useTreeExpansion` to optionally preserve descendant expansion state when a parent node is collapsed
- `VerticalNavigationMenu` and `VerticalNavigationMenuItem` components replacing the previous tree wrapper and item
- `LinkComponent` prop on `VerticalNavigationMenu` and `AppPage` sidebar navigation for custom link rendering (e.g. Next.js `Link`)

### Changed

- `NavigationProvider` now uses `useTreeExpansion` only; `activePath` is derived locally from `activeId` instead of living in the expansion hook
- `VerticalNavigationTree` renamed to `VerticalNavigationMenu`; `VerticalNavigationItem` renamed to `VerticalNavigationMenuItem` (backward-compatible export aliases kept)
- `useTreeNavigation` moved from `src/hooks/useTreeNavigation.ts` to `src/hooks/trees/useTreeNavigation.ts`
- Vertical navigation simplified to expansion and active-route state; removed focus/keyboard navigation from the navigation context (`focusedId`, `navigateTo`, `next`/`previous`, `registerItemRef`, etc.)
- `AppPage` sidebar navigation removed `focusedId`, `initialFocusedId`, and `onFocusedIdChange` props
- Vertical navigation styling updated to class-based selectors (`.vertical-navigation-item`, `.vertical-navigation-item-row`, etc.) with adjusted item height, hover/focus behavior, and absolutely positioned expand toggle
- `useIsMounted` moved from `src/hooks/focus/useIsMounted.ts` to `src/hooks/useIsMounted.ts`
- `LocaleContext` `setLocale` typing now accepts `'system'`; storage defaults for time zone and 24-hour format use `null` instead of `undefined`

### Removed

- `VerticalNavigationTree` and the previous `VerticalNavigationItem` implementation
- `src/hooks/useTreeNavigation.ts` (replaced by the `src/hooks/trees/` module)
- `isFocused` from navigation item state

## [0.12.10] - 2026-06-30

### Fixed

- Vertical navigation tree items (`AppPage` sidebar) now navigate client-side via `next/link` instead of `window.location.assign`, avoiding a full page reload on every navigation and fixing pages occasionally rendering incorrectly after using the browser's back button
- `Dialog` and anchored pop-ups (e.g. `PopUp`, date field and selection dialogs) rendering off-center on Safari/WebKit; centering and anchored positioning no longer rely on a static `translate`/`transform` that the `pop-in` `scale` animation dropped. `Dialog` now centers via `inset` + auto margins and `useAnchoredPosition` positions via absolute pixel coordinates.

## [0.12.9] - 2026-06-30

### Added

- `hasSpacer` prop on `AppPage` to optionally hide the main content bottom spacer (defaults to `true`)
- `headerOverwrite`, `footer`, and `noScrolling` props on `Drawer` for custom header, sticky footer, and scroll control
- `DrawerContainer` component replacing the internal drawer shell with dedicated header, main content, and footer regions

### Changed

- `Drawer` layout restructured with sticky header and footer; close button positioned via `.drawer-close-button-positioner`
- Drawer styling moved from `data-name` selectors to CSS classes (`drawer-screen-cover`, `drawer-container`, `drawer-content`, `drawer-header`, `drawer-main-content`, `drawer-footer`)
- Top and bottom drawer alignments centered horizontally with a max width instead of full viewport width; height unified to 95vh across breakpoints
- Left and right drawer alignments use full screen height
- `AppPage` scroll data attributes renamed to `data-no-scrolling` and `data-outer-no-scrolling`; main content area uses `data-name="app-page-main-content"`
- `AppPage` main spacer uses `.app-page-main-spacer` class instead of a `data-name` attribute
- `AppPage` and `Drawer` Storybook stories demonstrate `noScrolling` with inner scroll containers

### Removed

- `DrawerContent` component (replaced by `DrawerContainer`)

## [0.12.8] - 2026-06-29

### Added

- `noScrolling` prop on `AppPage` to disable content scrolling and apply `data-noScrolling` on the content and main areas
- Toggle-all button in `TableColumnSwitcher` to show or hide all hideable columns at once
- `hideAllColumns` and `showAllColumns` translation keys
- `useScrollbarState` hook to detect overflow scrollbars on a container
- `data-scrollbar` attribute on the table container (`vertical`, `horizontal`, or `both`) based on overflow state
- Semantic color tokens `--color-gray-250`, `--color-faded`, `--color-on-surface-variant`, and `--color-on-surface-warning`
- `surface-variant` and `surface-warning` coloring utilities
- `SemanticColors` Storybook story for semantic color tokens
- Placeholder `no-column` column when no visible data columns are defined, including for tables with row selection
- `placeholderColumnExcludeIds` prop on `TableProvider` to exclude columns (e.g. selection) from placeholder column logic
- `noColumn` and `noData` translation keys
- `EmptyTable` Storybook story for empty tables with and without row selection
- Filler rows for empty virtualized tables sized to the container height
- `targetWidth` on `TableStateContext` for table width calculations

### Changed

- `AppPage` content and main padding on desktop; header padding aligned with main content
- Table container styling with border, rounded corners, and scrollbar-aware corner rounding via `--table-rounding-*` variables
- Table header and body borders simplified; bottom-row rounding adapts when scrollbars are present
- `VerticalNavigationItem` content shows a pointer cursor on hover
- Basic and semantic color CSS formatting and theme token organization (`@theme static` for semantic colors)
- `TableBody` shows at least one filler row when data is empty, even if `isUsingFillerRows` is false
- `TableProvider` column sizing target width subtracts the container border width
- `TableDisplay` uses `targetWidth` from context instead of reading `containerRef` offset width directly
- `TableWithSelectionProvider` disables the header select-all checkbox when there are no rows and reads selection state from table context
- `VirtualizedInfiniteScrolling` story enables filler rows and uses fixed min/max height container classes
- `PopUp` and `AnchoredFloatingContainer` forward refs via callback refs instead of `useImperativeHandle`
- `PopUp` anchor prop is optional with an internal fallback ref
- `useOutsideClick` refs accept `RefObject<HTMLElement | null>`
- `FilterPopUp` date and datetime filters pass explicit `dataType`/`operator` and use `undefined` instead of `null` for cleared values
- `GenericFilterPopUp` operator changes pass a structured filter value
- `TableSortButton` handles an optional sorting index display safely
- Replaced `useImperativeHandle` by assigning both references to the object directly if both a forwarded ref and an internal ref exist

### Fixed

- `ColumnSizingWithTargetFeature` filters `visibleSortedColumns` to existing columns before sizing calculations
- `columnSizeUtil` last-column shrink calculation when total width exceeds the target
- Hidden columns are excluded when determining whether to show the placeholder column
- `TableHeader` column resize pointer handling uses `clientX` consistently

## [0.12.7] - 2026-06-27

### Added

- hover effects to `ActionCard` and `NavigationCard`
- `leading` and `trailing` element props for all cards

### Changed

- Transition Styling of focusable elements and coloring users by moving the transitions into reusable and combinable variables `--focus-transitions`
  and `--coloring-transitions`
- Adjusted dark mode primary color brightness to make elements easier to read
- Small design adjustments to make the design more consistent in regard to focus and hover effects

## [0.12.6] - 2026-06-27

### Added

- `activeUrl` and `activeId` parameters to the `AppPage` to handle the late addtion of navigation items

### Changed

- `AppPage` and `useTreeNavigation` variable names to use focused instead of active

## [0.12.5] - 2026-06-26

### Added

- Option on `AppPage` to set the active item or url to open it instantly

### Changed

- Renamed `app-page-navigation-item-label` data-acitve attribute to data-active-page
- Renamed data-active to data-focuesd in `VerticalNavigationItem`
- styling of `app-page-navigation-item-label`

## [0.12.4] - 2026-06-26

### Changed

- `AppPage`'s `sidebarProps` typing

### Fixed

- fixed typing for `useFocusTrap` and related types

## [0.12.3] - 2026-06-26

### Added

- `useSwipeGesture` for detecting Swipe gestures
- Gave `AppPage`'s Navigation Label Element a class for styling

## [0.12.2] - 2026-06-25

### Fixed

- `AppPage` using the wrong `SidebarProps` type

## [0.12.1] - 2026-06-25

### Fixed

- Fixed package-lock.json

## [0.12.0] - 2026-06-25

### Added

- App page layout components (`AppPage`, `AppSidebar`, `AppPageSidebarWithNavigation`) with responsive sidebar, mobile overlay, focus trap, and integrated vertical navigation
- `Card`, `ActionCard`, and `NavigationCard` components with title/description layout, size variants (`sm`/`md`/`lg`), and interactive variants for actions and navigation
- `AvatarWithStatus` component showing an online/offline status dot
- `Checkbox` `isRounded` prop for rounded checkbox styling
- `menu` translation key

### Changed

- Moved vertical navigation from `vertical-navigation/` to `navigation-menus/`; renamed internal context to `NavigationProvider`/`useNavigationContext`/`useNavigationItem` while keeping backward-compatible export aliases
- Removed `VerticalNavigation` wrapper (header/footer shell); use `VerticalNavigationTree` directly or via `AppPageSidebarWithNavigation`
- Updated vertical navigation styling (spacing, borders, focus outlines, hover states) and made tree items more customizable via CSS
- `HelpwaveLogo` uses fixed min dimensions per size; removed default padding from `HelpwaveBadge`
- `useTreeNavigation` `expand`/`collapse`/`toggleExpansion` now accept an optional `isFocusing` option; removed `isNextLooping` option

### Fixed

- Vertical navigation parent tree nodes not toggling expand/collapse on click
- Vertical navigation keyboard controls (arrow keys only handled when the tree item itself is focused; Enter/Space toggles expansion on parent nodes without conflicting with nested links)

## [0.11.1] - 2026-06-24

### Fixed

- The sticky table header (`tableHeaderProps.isSticky`) now stays opaque while the body scrolls. It already had a solid background but no stacking order, so the later-in-DOM body rows painted over it and it looked transparent; it now sits above them via `z-index`.
- `useFocusTrap` no longer throws `Cannot read properties of null (reading 'contains')` when a trapped element unmounts. Unpausing an outer trap whose container had already been removed (e.g. closing a stacked popup or in-table editor) is now guarded against a null container ref.

## [0.11.0] - 2026-06-24

### Added

- Opt-in row virtualization (windowing) for the table via a new `virtualized` prop on `TableDisplay` (and through `Table`/`TableWithSelection` `displayProps`). Only the rows in (or near) the viewport are mounted to the DOM, keeping large, infinitely-scrolled lists responsive. Accepts `true` or `{ estimateRowHeight, overscan, scroll }`, where `scroll` is `'window'` (default, tracks the page scroll) or `'container'` (tracks the table container's own scroll). Rows stay in normal table flow via spacer rows, so column sizing/resizing, the sticky header, sorting, filtering, selection and row clicks are preserved; per-row heights are measured to support variable-height rows. Filler rows are ignored while virtualized.
- `@tanstack/react-virtual` dependency.

### Changed

- Updated dependencies to resolve npm audit vulnerabilities (Babel presets, `js-yaml` override)

## [0.10.3] - 2026-06-24

### Changed

- `react` and `react-dom` are now peer dependencies instead of direct dependencies

## [0.10.2] - 2026-06-16

### Fixed

- readonly and disabled not blocking interaction for `SelectButton`, `MultiselectButton`, `MultiSelectChipDisplayButton`

## [0.10.1] - 2026-06-15

### Added

- `timeZone` and `is24HourFormat` to the `LocaleProvider`/`LocaleContext` (default 24 hour format), used by the date and time inputs, pickers, `TimeDisplay`, `DateProperty` and `useUpdatingDateString`, with optional per-component overrides
- `DateUtils.toZonedDate`, `DateUtils.fromZonedDate` and `DateUtils.zonedParts`

### Changed

- `DateProperty` now forwards the full `DateTimeInput` event API (`Date | null` values, `onEditComplete`, `timeZone`, `is24HourFormat`, ranges, ...)

### Fixed

- Typing a full year (e.g. `2004`) into `DateTimeInput`/`FlexibleDateTimeInput` no longer resets to a 1900s year
- Date and time segments no longer fire `onEditComplete` while focus auto-advances between segments

## [0.10.0] - 2026-06-15

### Changed

- Migrated Storybook from `@storybook/nextjs` (Webpack) to `@storybook/nextjs-vite` (Vite)
- Updated dependencies to resolve npm audit vulnerabilities

## [0.9.5] - 2026-03-23

### Fix

- fix `PropertyBase` for small screen sizes to wrap its content

## [0.9.4] - 2026-03-22

### Changed

- `FilterList` to allow limiting the used operators

### Fixed

- `FlexibleDateTimeInput` not having a correct default time and throwing warnings on mode change

## [0.9.3] - 2026-03-22

### Added

- `SortingList`

### Changed

- `ColumnSwitcher` icon
- `TableHeader` to truncate
- `TableColumnSwitcher` does not show pinning icon anymore when pinning is disabled

## [0.9.2] - 2026-03-22

### Added

- `FlexibleDateTimeInput` component for `DateTimeInput` for easy switching between Date and DateTime input
- actions attribute to `DateTimeInput` for displaying action buttons
- Tests for `useMultiSelection` and `useSingleSelection` hooks

### Changed

- `FilterList`
  - Height of chips and buttons is not consistent with the standard height
  - Allows the addition of children

## [0.9.1] - 2026-02-14

### Changed

- The structure of `IdentifiedFilterValue` is now the same as `ColumnFilter` from `@tanstack/react-table` to allow for easy integration

## [0.9.0] - 2026-02-14

### Added

- Search for `Select` and `MultiSelect`
- Type ahead support for `Select` and `MultiSelect`npm
- `Combobox` component
- `FilterList` component for dynamically choosing and setting filters
- `useSelectState`, `useMultiSelectState`, `useCombobox`, `useSingleSelection`, `useMultiSelection`
- `useTypeAheadSearch` for getting the value of a timed type ahead search

### Changed

- `useSearch` to require less parameter and only do a simple search and caching the result

### Fixed

- imports in `TimePicker` and `DateTimeInput`

### Security

- update packages

## [0.8.12] - 2026-02-15

### Fixed

- `DateTimePickerDialog` to correctly manage its state

## [0.8.11] - 2026-02-15

### Added

- Seconds and Milisecond input to `TimePicker`

### Changed

- `DateUtils.toInputString` to allow for different precision levels

## [0.8.10] - 2026-02-15

### Fixed

- `DateUtils.toInputString` to have the wrong format for dateTime

## [0.8.9] - 2026-02-15

### Fixed

- `DateTimeInput` to trigger `onValueChange` and `onEditComplete` as expected

## [0.8.8] - 2026-02-14

### Added

- uncontrolled and controlled state management to `TabSwitcher`
- `initiallyActive` attribute to `TabPanel`s

## [0.8.7] - 2026-02-13

### Changed

- removed unused `tooltipClassName` attribute from `Tooltip` and add `displayProps`

### Fixed

- `Expandable` not propagating its attributes to the root element

## [0.8.6] - 2026-02-12

### Fixed

- `useUpdatingDateString` relative time not showing the month amount as years

## [0.8.5] - 2026-02-12

### Fixed

- `useUpdatingDateString` relative time not showing the smallest relative unit for months

## [0.8.4] - 2026-02-12

### Fixed

- `useUpdatingDateString` being capitalized

## [0.8.3] - 2026-02-12

### Changed

- `useUpdatingDateTime` to `useUpdatingDateString`

### Fixed

- `useUpdatingDateString` optional parameters to actually be optional

## [0.8.2] - 2026-02-12

### Added

- `useUpdatingDateString` to show absolute or relative Date strings
- time input to `DateTimeInput`

### Changed

- `DateTimeInput` to allow for writing input

## [0.8.1] - 2026-02-08

### Fixed

- `DateTimeInput` not using its styling
- `useControlledState` not propagating the correct value for onChange

## [0.8.0] - 2026-02-08

### Added

- keyboard controls to `DayPicker`
- `focus-style-shadow` for a shadow around the focused element
- CSS variable for styling elements uniformly
- `Switch` component
- disable option for `TabPanel`s

### Changed

- all components now use a hybrid approach for hybrid and controlled state management
- use `data-name=<name>` for all components for easily overridable styling instead of classnNames
- `Drawer` now is modularized and provides a context
- `Tooltip` does not open on focus anymore, and provides its tooltip always to screen readers
- styling of several components

### Fixed

- removed all disable react-hooks/exhaustive-deps lint warning and fix them appropriately
- `IconButton` not reacting to blur for closing the tooltip

### Removed

- `focusFirst` from `useFocusTrap` due to the availability of `initialFocus`
- `layout` attribute from `Button`
- Geometry Components such as `Ring` and `Circle` as these can be CSS only solutions

## [0.7.0] - 2026-01-29

### Added

- `ColumnSizingWithTargetFeature` and `AutoColumnOrderFeature` to Table for column size fixing and column ordering
- `Tooltip` to `TableColumnSwitcher`
- `forceMount` attribute to `Drawer`
- `TooltipRoot`, `TooltipTrigger`, and `TooltipDisplay` to make it decomposable
- `useResizeObserver` and `useScrollObserver` to react to resize and scroll events on HTMLElements
  - added these to the `AnchoredFloatingContainer` as options
- `IconButton` to better capture the different accessibility requirements of both button types
  - use `IconButton` instead of buttons with `layout="icon"`

### Changed

- `useLocalStorage` to be called `useStorage` and allow for listing to storage changes
- `ThemeDialog` is now split into `ThemeSelect` and `ThemeIcon`
- `useTransitionState` uses the window to get animations if no valid ref is provided, and it warns if a ref is provided and its value is null
- names for Tablefilters
  - `tags` is now `multiTags`
  - `tagsSingle` is now `singleTag`

### Fixed

- Table column sizing when toggling visibility and changing order

## [0.6.16] - 2026-01-26

### Fixed

- `TextFilter` popup having 2 case-sensitive checkboxes

## [0.6.15] - 2026-01-26

### Changed

- `Tooltip` now closes on click

### Fixed

- `TableProvider` to use a Partial state for controlled state management

## [0.6.14] - 2026-01-26

### Changed

- `datetime` to `dateTime` for TableFilter

### Fixed

- `dateTime` and `tagsSingle` and now part of the `FilterFns` object on table

## [0.6.13] - 2026-01-26

### Added

- `TableFilter` for date time and single tags
- `ToolTips` to `TableFilterButton` and `TableSortButton`
- `label` meta attribute to column defs to allow for omitting the header name but still showing one for the `ColumnSwitcher`

### Fixed

- `FormObserverKey` using the restricted `key` property

## [0.6.12] - 2026-01-25

### Added

- `useCreateForm`s update method in its return type now accepts a boolean to indicate whether an update should be triggerd

### Fixed

- `TablePagination` for smaller screens
- `NumberProperty` and `TextProperty` to not use `onRemove`

## [0.6.11] - 2026-01-25

### Fixed

- `FormStore` to return stable copies to prevent infinite loops

## [0.6.10] - 2026-01-25

### Fixed

- `TableBody` not showing filler row cells if `columnOrder` does not exist

## [0.6.9] - 2026-01-25

### Added

- `onFillerRowClick` for `Table`s to react to such clicks
- `useFormObserver` and `FormObserver` to listen to form updates

### Changed

- `DateTimeInput` now only exposes its triggering elements ref
- Moved `ValidationBehavoir` from the `FormStore` to the `FormField`

### Fixed

- `DateTimeInput` always showing the value as a placeholder
- `TableBody` filler rows reacting to sorting and visibility

## [0.6.8] - 2026-01-24

### Changed

- The body rows of a `TableBody` now have data attribute `data-clickable` if a defined `onRowClick` is provided

### Fixed

- `Checkbox` not enforcing its sizing
- `TableHeader` cells not being relative to allow for proper positioning of the resize indicator

### Removed

- inconsistent usage of `default-style-none` on some classes by removing it entirely as `all: unset` is available through css

## [0.6.7] - 2026-01-24

### Added

- `Table` as a default implementation of a table with a provider pagination, title and actions
- `TablePagination` an opinionated component for Table pagination
- `TableColumnSwticher` a button with a pop-up for changing the column sorting and visibility

### Changed

- `TablePagination` buttons now show a tooltip
- Table element styling now uses classNames and no longer data-attributes

### Fixed

- Table Context updates not triggering on sorting or other changes
- A bug in `useTransitionState` that caused it to

## [0.6.6] - 2026-01-24

### Added

- Paginated Loading of Table entries
- `TableColumnPicker` for choosing the displayed columns
- `TableContext`
- `TableColumn` for defining the columns through the table context
- `PopUp` for simplifying the usage of the `AnchoredFloatingContainer` with conditional hiding logic and a `FocusTrap`
- Add `DialogRoot` and `DialogOpener`
- Add several new `TableFilter`

### Changed

- `TableFilterButton` now uses the `DateTimeInput` component
- the folder name for global contexts to `global-contexts` instead of the previous `context` to be more verbose about its purpose
- `FocusTrap` by splitting it into `FocusTrap` which takes a ref of the element to entrap and `FocusTrapWrapper` which directly provided this element as a `<div>`
- `OverlayRegistry` now returns the unsubscribes as a return function of the subscribe function
- several components to now use interfaces instead of types

### Fixed

- impure calls and hooks for `useTransitionState`

### Removed

- `usePopOverPosition` in favor of `useAnchoredPosition`

## [0.6.5] - 2026-01-09

### Fixed

- `FillerCell`s not having their padding on the table component
- type in `expandable-content-h-*` utitlity class

## [0.6.4] - 2026-01-09

### Changed

- `Select` and `MultiSelect` to have different types for their options

### Fixed

- `Tooltip` not closing
- `Select`s in dialogs

## [0.6.3] - 2026-01-08

### Added

- `useFormCreate` now returns the functions `onUpdate()`
- Functionality to form handling to differentiate local changes and updates that should be sent to the server

### Changed

- `Select` and `MultiSelect` to have different types for their options

### Fixed

- `MultiSelect` not triggering `onEditComplete`
- `Expandable` to only show one expansion icon

## [0.6.2] - 2026-01-08

### Added

- `useFormCreate` now returns the functions `getErrors()` and `getIsValid()`

## [0.6.1] - 2026-01-08

### Added

- `useFormCreate` now returns the functions `getValues()` and allows update to receive an `updater` function

## [0.6.0] - 2026-01-07

### Added

- `HightideConfigContext` for storing Look and Feel Variables
- `HightideProvider` to bundle all hightide contexts in one provider
- Added Code panel to storybook
- `Drawer` component that alows for stacking
- autoprefixer for CSS backwards compatability
- `useTransitionState` hook to keep track of transition changes
- `Form` and `FormStore` for form handling
- `InifinteScroll` component for infinitly scrolling lists
- `PropertyField` type for enforcing the same interface for all properties

### Changed

- `Tables` to no longer round their column size
- Split `Expandable` into 3 components `ExpandableRoot`, `ExpandableHeader`, `ExpandableContent`
- storybook folder structure and removed title from stories to allow for dynamic folder structure
- Component styling to be CSS and data-attribute based instead of relying on in component classNames
- Moved `ExpansionIcon` out of `Expandable` file and into its own
- Changed internal folder structure
- Replaced `ZIndexRegistry` with `OverlayRegistry` to allow for saving more information about overlays then just their zIndex
- `FormElementWrapper` to clone children and give them the required props when not using the bag
- Input elements such as `Input`, `TextArea`, `Select`, etc. now all use `onValueChange` and `onEditComplete` instead of other alternative names
- Date- and Time-Picker to use the `value`, `onValueChange`, `onEditComplete` pattern

### Fixed

- `useOverwritableState` propagating the old instead of the updated state
- `Table` background to overflow on the edges

### Removed

- `Label` component due to it having no functionality

## [0.5.4] - 2025-12-18

### Fixed

- `useFloatingElement` calculating when no container exists yet

## [0.5.3] - 2025-12-18

### Fixed

- `DateTimeInput` missing translation
- a bug where changing days caused the minutes to change as well
- the many `Tooltip`s story

## [0.5.2] - 2025-12-18

### Fixed

- `LoadingAndErrorComponent` and `Visibility` to always return a `JSX.Element`

## [0.5.1] - 2025-12-18

### Fixed

- fixed race condition in tooltip

## [0.5.0] - 2025-12-17

### Added

- VisibilityComponent

### Changed

- Upgrade to Storybook 10.0.0
- Disable `Button`s `onClick` event propagation by default
  - This can be reactivated with the `allowClickEventPropagation` flag
- Change DateTimePicker styling and arrangement
- deprecated `MutableRefObject` to `RefObject`
- `TableSortButton` show the index at which it currently is applied
- Changed Tooltip to be position based on anchor an not relative

### Fixed

- tooltips not disappearing if mouseleave happens too fast
- .arb variable typing not set

### Removed

- Tests for translation parser which are now in [@helpwave/hightide](https://github.com/helpwave/hightide)

### Security

- Update dependencies

## [0.4.0] - 2025-12-16

### Added

- A [conventions document](/documentation/conventions.md)
- A `input-element` style for all user-input elements

### Changed

- All user-input elements now provide `data-disabled`, `data-invalid` and `data-value` attributes for styling
- Focus styling now uses these tailwind utilities
  - `focus-style-outline` provided also as `focus-style-default` for every element (deactivatable with `focus-style-none`)
  - `focus-style-border`
  - `focus-style-none`
- Styling location of several user-input elements to component.css
- CSS exports to differentiate better between utilities and theming

## [0.3.0] - 2025-12-15

### Added

- `coloring-<solid | text | outline>` CSS class uses the colors below to color the element according to the color
- `prmiary`, `secondary`, `positive`, `negative`, `warning`, `disabled` CSS classes to set the variables for `coloring-*`
- `useZIndexRegistry` hook to manage zIndex of elements that pop in and out of the viewport like `Select`, `Dialog`, `Tooltip`

### Changed

- Consolidated `SolidButton`, `TextButton`, `OutlinedButton`, `IconButton` into on component `Button` with four attributes `ButtonSize`, `ButtonColoringStyle`, `ButtonLayout`, `ButtonColor`
- Split css classes into theming and utility
- `SelectOption`s now only use marker padding when there is a selected value
- Changed styling of `DayPicker` to make the currently selected day more easily visible

### Fixed

- Fixed `Carousel` having negative indexes for when left button is used

### Removed

- `SolidButton`
- `TextButton`
- `OutlinedButton`
- `IconButton`
- `color-tag-*` are removed and `Chip` now uses the button colors
- Dependency on `react-custom-scrollbars-2` and `tinycolor2`
- Removed `shading` utilities

## [0.2.0] - 2025-12-15

### Added

- `PromiseUtils` with a `sleep` and `delayed` function

### Changed

- `CheckBox` now propagates value changes with `onCheckedChange`

### Removed

- Removed `row` and `col` css utilities use `flex-row-2` and `flex-col-2` instead
  - Regex for checking usage ``("|'|`| )col("|'|`| )`` or ``("|'|`| )row("|'|`| )``
- Removed dependency on `radix-ui`

### Fixed

- Allow Tables to be sorted by multiple columns
- Pagination max Page count now has the same size as the Input for the current page

### Security

- Update and pin all dependencies

## [0.1.48] - 2025-12-01

### Added

- Added `TabView` and `Tab` for easily changing between tabs

### Update

- `"@helpwave/internationalization": "0.4.0"`

## [0.1.47] - 2025-11-24

### Change

- `tsup` now only uses one entrypoint
- Merged `build` and `build-production` into one `build` script

### Fix

- fix commonJS and module exports

## [0.1.46] - 2025-11-24

### Fix

- Fix build to properly recognize external packages

### Security

- Remove unused dependencies

## [0.1.45] - 2025-11-24

### Upgrade

- Increase version of `@helpwave/internationalization` to `0.3.0`

## [0.1.44] - 2025-11-23

### Changed

- Change the name of the translations to `HightideTranslation` to be easier to integrate with other translations

## [0.1.43] - 2025-11-21

### Changed

- Changed translation to use the arb format and ICU string replacements
- Moved translations to the [locales folder](locales/)
- Locales are now used instead of Languages
- translations are now split into 2 translation functions
  - `useTranslation`: directly usable and uses the preferred locale
  - `useICUTranslation`: parses every input with a ICU interpreter (less efficient)

### Fixed

- fixed padding on the `InsideLabel` to be properly aligned

## [0.1.42] - 2025-10-31

### Fixed

- Fixed `NavigationItemWithSubItem` to make all links have the same length int the menu
- Fixed `<li>` elements in `Navigation`

## [0.1.41] - 2025-10-31

### Fixed

- Fixed `ThemeDialog` and `LanguageDialog` to properly show select options

## [0.1.40] - 2025-10-30

### Fixed

- Fixed `Carousel` having more than one focusable item

## [0.1.39] - 2025-10-30

### Changed

- Changed `Carousel` to have an event `onSlideChanged` when the slide changes

### Removed

- Removed `TextImage` component

## [0.1.38] - 2025-10-30

### Changed

- Changed `Dialog`s to only be part of the DOM-Tree when open

### Fixed

- Fixed `SelectButton` not reacting correctly to arrow keys when determining the highlighted value
- Fixed `ThemeProvider` and `LanguageProvider` to consider the `system` value as an overwrite
- Fixed `ConfirmDialog` story using a wrong initial state

## [0.1.37] - 2025-10-30

### Changed

- Exported and renamed `NavigationItem` to `NavigationItemType`

### Fixed

- Fixed `Dialog` not being client side by default

## [0.1.36] - 2025-10-06

### Changed

- Changed `useLocalStorage` to remove values that produce an error on load

### Fixed

- Fixed closing animation for `Dialog`
- Fixed `LanguageProvider` and `ThemeProvider` to not set undefined values into storage

## [0.1.35] - 2025-10-06

### Added

- Added `--clean` option to barrel script
- Added `useOverwritableState` to wrap `useState` and `useEffect` in uncontrolled components
- Added `FormElementWrapper` onTouched callback and aria-attributes
- Added `ValidatorError`s and translation for selection items

### Changed

- Changed `barrel` script location to a dedicated [scripts folder](scripts)
- Split `build` script in `build` and `build-production`
- Stopped saving of system theme and language values and instead load them if value is not found

### Removed

- Removed index.ts files from version control to force direct imports
- Removed usages of `noop`

## [0.1.34] - 2025-10-03

### Changed

- Changed Dialog z-index to 100

### Fixed

- Fix `FormElementWrapper` labelledBy misspelling

## [0.1.33] - 2025-10-03

### Changed

- Change `Dialog` to only use fixed positions

## [0.1.32] - 2025-10-03

### Changed

- Changed the default background for surfaces and inputs to create higher contrasts

### Fixed

- Fix a `Dialog`s description rendering a div when not set
- Fix initial misalignment of `Dialog`s in some cases

## [0.1.31] - 2025-10-03

### Changed

- Make `SingleSelectProperty` and `MultiSelectProperty` use `SelectOption`s for styling

## [0.1.30] - 2025-10-03

### Changed

- Changed `SingleSelectProperty` and `MultiSelectProperty` to accept a label

## [0.1.29] - 2025-10-02

### Added

- HTML elements now use `color-scheme: dark` when in dark mode
- Add invalid state styling to Selects
- Add a placeholder color called `placeholder`
- Add a hook for localized validation translation `useTranslatedValidators`

### Changed

- `disabled` and `required` are now optional in `FormElementWrapper`
- changed focus to draw an outline instead of a ring

### Removed

- removed several typography entries that only change the `font-weight` (e.g. `typography-label-md-bold` -> `typography-label-md font-bold`)

### Fix

- Fix disabled color for `Select`

## [0.1.28] - 2025-10-02

### Added

- added barreling script and barrel files

### Changed

- pin dependencies

### Fixed

- Fix css export path

## [0.1.27] - 2025-10-02

### Added

- Add a theme preference listener to `useTheme` hook
- Add icons to the Theme dialog
- Add a config attribute to the `SelectRoot` component
- Add `Navigation` and `NavigationList` components for reusable Navigation menus
- Add accessibility for carousel

### Changed

- move `isMultiSelect` attribute of `SelectRoot` into the config `SelectConfiguration`
- split `layout-and-navigation` into `layout` and `navigation` (same for stories)

## [0.1.26] - 2025-09-24

### Added

- Add `FloatingContainer` and `useFloatingElement` for aligning a floating element
- Add `ListBox` for selecting a value from a list
- Added accessibility for `Select`, `MultiSelect`, `Expandable`, `Avatar`
- `FormElementWrapper` to label and validate inputs
- Add size options for `Expandable`
- Add `ScrollArea`
- Add `FocusTrap` and `useFocusTrap` for focus trapping
- Add `useIsMounted` for checking when a component is rendered

### Changed

- Renamed `textstyle` to `typography` for ClassNames
- Changed css folder to style folder
- Changed `HelpwaveBadge`, `HelpwaveLogo` to allow for different sizes
- Merged `Dialog` and `Modal` and made modal a configuration option
- Adjust `LanguageDialog`, `ThemeDialog`, `ConfirmDialog`, `InputDialog`, `DiscardChangeDialog` for changes to `Dialog`
- Updated Stories
- Changed `range` function syntax: (new) `range(value, [lower, higher])`
- Changed relative to absolute imports (only partial)

### Removed

- removed typographies (full list below)
  - `typography-title-3xl`
  - `typography-title-2xl`
  - `typography-title-xl`
  - `typography-title-sm`
  - `textstyle-title-normal`
  - `textstyle-accent`
  - `textstyle-description`
  - `textstyle-table-name`
  - `textstyle-table-header`
  - `textstyle-navigation-item`
  - `textstyle-form-error`
  - `textstyle-form-description`
- Removed Label from base input components. (full list below)
  - `Input`
  - `Select`
  - `MultiSelect`
  - `Textarea`
- Removed `InputModal`, `LanguageModal`, `ThemeModal`

## [0.1.25] - 2025-07-19

### Added

- Added a story for a form example

### Fixed

- Fixed `ThemeProvider` to correctly use the stored theme in the context
- Fixed disabled state and styling on `Checkbox`, `Input`, `Select`, `MultiSelect`

## [0.1.24] - 2025-07-17

### Fixed

- Fixed `useTheme` and `ThemeProvider` to correctly load the theme

## [0.1.23] - 2025-07-17

### Changed

- Changed `Avatar` to show backup icon when no name or image supplied
- Changed component to use next `Image` and `Link`
- Changed CSS to use referential values
- Changed `LoadingAndErrorComponent` to have a minimum loading time
- Changed design of `BreadCrumb`s
- Update multiple storybook stories

## [0.1.22] - 2025-07-16

### Added

- Added `coloredHoverBackground` option to `TextButton`
- Added colors for input elements to css instead of using surface

### Changed

- Change `Avatar` component to allow for name displays
- Change color for `Modal`s and `Menu`s

### Fixed

- Fixed `Menu` and `Overlay` z-Indexes

## [0.1.21] - 2025-07-14

### Added

- Save theme choice to local storage

### Changed

- Changed storybook background
- Changed color on dark surface to be brighter

### Fixed

- Fixed `Menu` and `Overlay` z-Indexes

## [0.1.20] - 2025-07-14

### Added

- Added `LoadingContainer` for showing a loading animation

### Changed

- Changed `Expandable` to allow for styling the expansion container

## [0.1.19] - 2025-07-11

### Added

- Add animations for `Expandable`, `Select`, `MultiSelect`, `Menu`, `Modal`, `Dialog`
- Add utility for defining a flex-column or flex-row with its gap directly
- Add hook `usePopoverPosition` to easily define the position of a popover based on a trigger element

### Changed

- Changed the disabled color for dark and light mode
- Changed overlay background color to be configurable
- Changed `Select` and `MultiSelect` to now be variants of `Menu`
- Made `Select` and `MultiSelect` scrollable
- Menu now allows for defining the direction in which the PopOver is openend
- Changed the design of `SingleSelectProperty` and `MultiSelectProperty`

## [0.1.18] - 2025-07-07

### Fix

- fix console logging in `useDelay`
- fix helpwave icon animation for safari

## [0.1.17] - 2025-07-07

### Fix

- fix `TableWithSelection` access to `bodyRowClassName`

## [0.1.16] - 2025-07-07

### Added

- Added a `useDelay` story
- Added a `CopyToClipboardWrapper` to allow for easy copy to clipboard buttons

### Changed

- `TableWithSelection` now allows for disabling row selection

## [0.1.13] - 2025-07-04

### Added

- Added a `TableCell` component which is used to display all unspecified table cells

### Changed

- `TableState` is now optional on the table

### Fixed

- Fixed `Table` stories to only use known properties

## [0.1.12] - 2025-07-02

### Added

- Added filtering, resizing and filler rows for the `Table`
- Added transparent background option for `IconButtons`
- tailwind utilities for spacing scalable rounding
- Added a page input to the pagination component
- Added a `resolveSetState` function to easily get the value that result from a `SetState` in a `Dispatch`
- Added `useRerender` hook to allow for easy rerendering
- Added `useFocusMangement`, `useFocusOnceVisible`. `useResizeCallbackWrapper`

### Changed

- Changed hardcoded `px`, or `rem` value in components to spacing scalable alternatives
- Split uncompiled CSS into many different files for easier readability
- Changed `range`utility to be configurable and end-exclusive

### Fixed

- Fixed `CheckBox` disabled state

## [0.1.11] - 2025-07-02

### Changed

- change negative color in dark mode
- `Select` component selection indicator to the suffix rather than prefix
- changed `Select` component stories to display them with less width

### Fixed

- fixed `LanguageModal` and `ThemeDialog` not displaying their text in the Select

## [0.1.10] - 2025-07-02

### Changed

- `useChipDisplay` is now optional for `MultiSelect`
- increased shadows for `Menu`, `Select` and `MultiSelect`
- Update `PropsForTranslation` to not assume a props type

## [0.1.9] - 2025-07-01

### Changed

- Changed localization
  - added separate localization packages
  - added a `TranslationPlural` object to make pluralization easy
  - make every translation a function
  - added formatting

## [0.1.8] - 2025-06-30

### Added

- `Menu` story
- `Carousel` story

### Changed

- Changed `Select` and `MultiSelct` to have an inbuild search and close when clicked outside
- Changed `Menu` to have no negative margin
- Changed css to reduce duplications and instead use variable

### Removed

- Removed `SearchableSelect` -> now inbuild in `Select`

## [0.1.7] - 2025-06-30

### Changed

- Changed `StepperBar` to have a simplified state and more options
- Update colors and adapt borders to dark-mode for `Select`-based components

## [0.1.6] - 2025-06-23

### Removed

- removed default exports

## [0.1.5] - 2025-06-23

### Removed

- removed next from dependencies and replace next image with img
- removed `TileWithImage` for `TextImage`

## [0.1.4] - 2025-06-23

### Added

- `StepperBar` story

### Changed

- Differentiate between `Expandable` and `ExpandableUncontrolled`
- Differentiate between `StepperBar` and `StepperBarUncontrolled` and an option to disable steps
- Removed gap between the title and description of a `Tile` and added a default title style

## [0.1.3] - 2025-06-21

### Fixed

- `InputDialog` is now a modal and not a dialog
- Button now have the not-allowed cursor when disabled
- Removed gap in `BreadCrumb` components

## [0.1.2] - 2025-06-20

### Added

- `Expandable` story

### Changed

- `Expandable` graphically and to allow for disabling

## [0.1.1] - 2025-06-20

### Added

- `ConfirmModal`

### Changed

- `ConfirmDialog` to not include a cancel option -> use the `ConfirmModal` instead
- Change dark mode colors in `globals.css`

## [0.1.0] - 2025-06-04

### Added

- .editorconfig
- `IconButton`
- `ThemeDialog`
- [`storybookThemeOverride.css`](./.storybook/storybookStyleOverrides.css)

### Changed

- Update [README.md](README.md) to hold more information on publishing
- Update controllable Components to also offer an uncontrolled version (controlled stays the default)
- Update file structure
- Update imports to allow for absolute imports with `@`
- Update Storybook to version `9.0.10`
- Differentiate `Overlay`, `Modal` and `Dialog`
- Update the `Tooltip` appearance

### Removed

- examples which are now part of their corresponding story

## [Unreleased]
