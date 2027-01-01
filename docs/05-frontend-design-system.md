# 🎨 Frontend Design System

The contract between the approved HTML mockup ("Glass Aurora") and the
React + TypeScript + Tailwind frontend. Every value here was taken from the
final mockup, not re-invented: the React app must look identical, only the
names become readable.

## 1. Principles

- **Glass on a living background.** Panels are frosted glass
  (`backdrop-filter: blur(28px) saturate(150%)`) over slowly drifting colour
  blobs or a scenic illustration.
- **13 themes, one set of components.** A theme is nothing but a set of CSS
  variables. Components never know which theme is active.
- **Readable in every theme.** All text meets WCAG AA (contrast ≥ 4.5:1) in
  all 13 themes, including error messages.
- **Motion is optional.** Every animation is disabled under
  `prefers-reduced-motion`; glass becomes solid under
  `prefers-reduced-transparency`.

## 2. How theming works

Tailwind usually themes with `dark:` variants, which stops scaling after two
themes. Instead, each theme defines the same semantic variables, and Tailwind
utilities point at those variables:

```css
[data-theme="aurora"] {
  --ink: #e9ecf5;
  --fill-start: #7859c4;
}

@theme inline {
  --color-ink: var(--ink);
  --color-fill-start: var(--fill-start);
}
```

```tsx
<p className="text-ink">Hello</p>
```

`text-ink` is the same class in all 13 themes. Switching a theme changes one
attribute, `data-theme` on `<html>`, and the browser recalculates every colour.
The attribute lives on `<html>` rather than `<body>` so a small script in
`<head>` can apply the saved theme before the first paint.

`inline` matters: without it Tailwind would bake the first theme's value into
the class. With it the class keeps pointing at the variable.

The default Tailwind palette is switched off (`--color-*: initial`), so a
stray `bg-red-500` does not compile: every colour in the app comes from a
theme token.

Code: `frontend/src/styles/themes.css` (values) and
`frontend/src/styles/tokens.css` (Tailwind mapping).
`data-tone="dark" | "light"` is set alongside it for the few rules that differ
by brightness (blend modes, stars, error colour).

## 3. Tokens

Names in the mockup grew historically (`--b1`, `--a2`, `--fill-1`). In React
they get names that describe their role. Values do not change.

| Token | Role | Mockup name |
|---|---|---|
| `--base` | Page background behind everything | `--base` |
| `--blob-1` … `--blob-4` | Colours of the drifting background blobs | `--b1` … `--b4` |
| `--blob-opacity` | Strength of the blobs for this theme | `--blob-op` |
| `--ink` | Primary text | `--ink` |
| `--muted` | Secondary text | `--muted` |
| `--faint` | Placeholders, timestamps | `--faint` |
| `--accent-text` | Accent text and focus rings | `--accent-text` |
| `--fill-start`, `--fill-end` | Brand gradient: own bubbles, send button, badges | `--fill-1`, `--fill-2` |
| `--on-fill` | Text on the brand gradient | `--own-ink` |
| `--glow` | Active-item marker, focus outline | `--glow` |
| `--signal` | "Something new" dot in the menu | `--a2` |
| `--glass` | Main panel surface | `--glass` |
| `--glass-chip` | Chips, inputs, cards | `--glass-2` |
| `--glass-active` | Hovered and selected items | `--glass-3` |
| `--border`, `--border-highlight` | Panel border and its top light edge | `--stroke`, `--stroke-hi` |
| `--divider` | Lines between sections | `--divider` |
| `--shadow` | Panel drop shadow | `--shadow` |
| `--bubble-in` | Incoming message bubble | `--bubble-in` |
| `--reaction-in`, `--reaction-own` | Reaction chips on incoming / own bubbles | `--react-in`, `--react-own` |
| `--author-1`, `--author-2` | Author names in group chats | `--name1`, `--name2` |
| `--online`, `--delivered`, `--seen` | Presence and delivery status | same |

### Brand constants (identical in every theme)

| Token | Value | Why it is not per theme |
|---|---|---|
| `--glow-soft` | `color-mix(in srgb, #b18cff 34%, transparent)` | The violet halo is part of the brand. A per-theme halo was tried and rejected: it looked washed out. |
| `--glow-faint` | `color-mix(in srgb, #b18cff 18%, transparent)` | Same as above. |
| Error text, dark themes | `#ff8a9a` | ≈ 8:1 contrast on dark glass. |
| Error text, light themes | `#c2263f` | ≈ 5:1 contrast on light glass. |

Error colours are `text-danger` and `border-danger-border`. The name is
`danger`, not `error`, because `text-error` is already the 14px size role.

## 4. Themes

| Group | Themes | Tone |
|---|---|---|
| Neon | Aurora (default), Miami Sunset, Tokyo Night, Ruby & Gold | dark |
| Scenes | Neon Surf, Tropical Lagoon, Desert Road, Rainy Night City, Golden Hour | dark |
| Light | Pearl Morning (warm mother-of-pearl), Porcelain (cool china, cobalt and periwinkle) | light |
| Dark | Graphite, Soft OLED | dark |

Scene themes add their own SVG landscape behind the app, a dimmed copy of it
as the chat wallpaper, and tinted glass incoming bubbles (55% of the theme's
own colour) so text stays readable on the picture.

Light themes avoid large areas of pure white:

- the background and the glass are tinted in the theme's colour, so the window
  never turns into a white sheet;
- fields, the tab track and chips (`--glass-chip`) are slightly darker tinted
  wells, and the active tab (`--glass-active`) is near-white on top of them;
- borders are a 10% ink line instead of white;
- the top-left sheen of a glass panel uses `--glass-sheen`, which is white in
  light themes and `--glass-chip` in dark ones;
- secondary text keeps at least 4.5:1 on the real background (checked on
  screenshots, not on the CSS values alone).

The chosen theme is stored in `localStorage` under `bingo.theme`.

## 5. Typography

Each role below is a Tailwind size: `text-caption`, `text-meta`, `text-small`,
`text-error`, `text-label`, `text-body`, `text-status`, `text-subtitle`,
`text-lead`, `text-title`, `text-heading`, `text-display`. Fonts are `font-sans` (Onest) and `font-display`
(Unbounded).

| Family | Use |
|---|---|
| **Onest** (variable, self-hosted) | All interface text |
| **Unbounded** (variable, self-hosted) | Titles, chat names in headers, language codes |

| Role | Size | Example |
|---|---|---|
| Caption | 12px | Day separator, unread badge (weight 700) |
| Meta | 12.5px | Message time |
| Small | 13–13.5px | Chat preview, reply quote |
| Error | **14px**, weight 600 | "Email не може бути порожнім!" |
| Separator | 13.5px | Text inside a divider line, such as "or try without registration" |
| Hint | 14px | Help text under a form, such as the demo sign-in hint |
| Label | 14.5px | Menu items, pinned message, feature cards |
| Body | 15px / 1.5 | Messages, inputs, form labels |
| Status | 15.5px | "онлайн" in the chat header, feature titles |
| Subtitle | 16px | Text under the welcome title, Register / Login tabs |
| Lead | 16.5px | Welcome page introduction |
| Title | 17px Unbounded | Chat header |
| Heading | 22px Unbounded | Empty state, dialog title, welcome tagline |
| Display | 26px Unbounded | "З поверненням!" on the welcome page |

The error text is deliberately smaller than the field label: the label stays
the first thing the eye reads, the red text and red border explain the problem.

## 6. Shape, depth and motion

| Element | Radius |
|---|---|
| App window | 30px |
| Dialog | 26px |
| Popover | 22px |
| Message bubble | 20px, the tail corner 0 |
| Cards, chat rows, search | 18px |
| Icon buttons | 14px |
| Pills, badges, send button | fully round |

Radii are Tailwind classes: `rounded-window`, `rounded-dialog`,
`rounded-popover`, `rounded-bubble`, `rounded-card`, `rounded-button`.

Page gutter: **22px** on every side and between windows (`p-gutter`,
`gap-gutter`).

BingoChat is a desktop app: there are no phone or tablet layouts and Tailwind's
responsive variants are switched off. The only width rule hides the side panel on
laptops up to 1280px, so the chat keeps enough room.

| Motion | Timing |
|---|---|
| Side menu slide | `.26s cubic-bezier(.2, .8, .2, 1)` |
| Login / register tab switch | `.5s cubic-bezier(.25, .8, .25, 1)` |
| New reaction, badge pop | `.32s cubic-bezier(.3, 1.6, .5, 1)` |
| Hover colour changes | `.15–.2s` |

## 7. Components

| Component | Variants and states |
|---|---|
| `Button` | send (round, brand gradient), cta, submit, icon (glass chip), ghost, pill; hover lift, pressed scale, focus ring |
| `Avatar` | round (people), rounded square (groups); online dot with a pulse |
| `Badge` | unread counter in the brand gradient, 22px, digits 12px weight 700; pops in at 1, the digit rolls up on every increment |
| `Switch` | `role="switch"`; brand gradient when on, glass track when off |
| `TextField` | label, input, error text; red border and `aria-invalid` on error |
| `ChatListItem` | default, hover, selected; typing preview, delivery icon, unread badge |
| `MessageBubble` | incoming / own, rounded tail, reply quote, author with "адмін" role, reactions, edited mark, emoji-only |
| `DeliveryStatus` | delivered ✓, read 👁 |
| `TypingIndicator` | three bouncing dots; animated "друкує..." in the chat list |
| `Composer` | text input, emoji button, send button, character counter |
| `AppRail` | slide-in side menu with overlay; Escape and outside click close it |
| `ResizablePane` | chat list and side panel widths; drag, double click to reset, arrow keys |
| `SidePanel` | group details (members, reminders) or a person's profile |
| `EmptyState` | mascot, wordmark, call to action |
| `ThemePicker` | dialog with 13 theme cards in 4 groups; opened from the menu, the welcome page and the first-run hint |
| `ReactionPopover` | quick row of 7 reactions, expandable to a searchable grid; max 8 different reactions per message in groups |
| `AuthTabs` | register / login with a sliding pill; the card height never jumps |

## 8. Behaviour

### Sounds

The brand sound pair, synthesized with the Web Audio API (no audio files):

| Event | Sound |
|---|---|
| I send a message | **Chirp**: two quick notes up, E6 → A6 |
| A new message arrives | **Ding**: two soft mallet notes, C6 → E6 |

Both share the note E6, so they sound like one family. When a message
arrives, the rules are the same as in Telegram, Slack and Viber, and every
chat is counted separately:

| Situation | Sound | Unread badge |
|---|---|---|
| First unread message in a chat (0 → 1) | Ding | Appears with "1" |
| More messages while the chat is still unread | Silent | Counts up smoothly |
| The chat is open and the window is focused | Silent | None, the message just appears |
| The chat is open but the window is in the background | Ding on the first one | Counts like any unread chat |
| Two chats ding within 0.5s | One ding | Both badges update |
| My own message from another device | Silent | None |
| Sounds switched off in settings | Silent | Works as usual |

Group chats follow the same rule per chat, not per member. The chirp plays
immediately on send, without waiting for the server. The on/off setting is
stored in `localStorage` under `bingo.sounds`.

There is no volume slider in the app: like Telegram Desktop and Slack,
BingoChat plays at one fixed level and the operating system volume does the
rest.

### Centering digits in round badges

Font metrics reserve room for accents above capitals, so a digit centered by
its line box sits about half a pixel high, which is visible in a 22px circle.
The digit is wrapped in its own element and trimmed to the cap height, so the
circle centers the visible glyph, not the invisible line box:

```css
.badge-count {
  display: block;
  line-height: 1;
  text-box: trim-both cap alphabetic;
}
```

Browsers without `text-box` support fall back to the previous, almost centered
position.

### Language and dates

Three interface languages: Ukrainian (default), English, Russian. Dates use
the locale format with a two-digit year: `02.10.20р.`, `10/02/20`,
`02.10.20г.`. The choice is stored under `bingo.lang`.

### Validation messages

Client-side validation mirrors the backend Bean Validation rules and uses the
same wording, so the user sees one message whether the browser or the server
caught the problem.
