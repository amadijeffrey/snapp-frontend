# snapp: design handoff

snapp is a small Instagram-style client. People sign up, post one image with an optional caption, follow each other, scroll a home feed and search for users or posts.

This folder holds the approved design. Build the app to match it.

## What's in here

- `screenshots/`: one PNG per screen at 390×844 (1×). This is what each screen should look like.
- `screens/`: the source of each screen. Read these for exact values: colours, sizes, spacing, copy and structure.
- `HANDOFF.md`: this file, with the tokens, screens, navigation and open decisions.

### Reading the `.dc.html` files

These were exported from a design tool, so a few parts are tool wrapping you should ignore:

- `<script src="./support.js">`, the `<x-dc>` and `<helmet>` wrapper tags, and the `<script type="text/x-dc">` block at the bottom.
- The `<a href="Other.dc.html">` links only mean "this goes to that screen". Map them to your router's routes (see Navigation).

Everything else is the spec: the element structure, the inline styles, the copy, and the accessibility attributes (`<label>`, `aria-label`, `aria-current`, `role="alert"`, `aria-busy`). Keep those attributes.

The post images are drawn SVG placeholders. In the app they're real user photos rendered with `object-fit: cover` in the same boxes. Avatars show initials on a tinted circle when a user has no photo.

## Design tokens

### Colours

| Token | Hex | Use |
|---|---|---|
| `bg` | `#F6F4EF` | App background (warm paper) |
| `surface` | `#FFFFFF` | Inputs, text areas |
| `ink` | `#16140F` | Primary text, active icons, dark buttons |
| `muted` | `#6B665C` | Secondary text, inactive tab icons |
| `line` | `#E4E0D6` | Dividers, header and tab bar borders, skeletons |
| `border` | `#D3CEC2` | Input borders, outline buttons |
| `accent` | `#C7361C` | Primary buttons (white text), brand dot |
| `accent-text` | `#A82E17` | Red text links and errors on `bg` (passes 4.5:1) |
| `accent-soft` | `#F7DED6` | Error illustration tint, one avatar tint |

Avatar tints (background / text): `#F7DED6 / #8F2612`, `#DCE6EA / #234A5C`, `#E3E9D2 / #3F5320`. Choose one per user deterministically, for example by hashing the username.

### Type

- Headings and the wordmark: **Space Grotesk** 700. Body text: **Inter** 400/500/600. Both are on Google Fonts.
- Wordmark: "snapp" with a red full stop, 26px in headers and 56px on login, letter-spacing −0.04em.
- Screen titles in headers: 18–20px. Big state titles: 26–30px. Body: 14–16px. Meta and hints: 12–13px.
- Inputs use 16px text so iOS doesn't zoom on focus.

### Shape and spacing

- Screen side padding is 16px (24px on auth and full-page state screens).
- Inputs are 48px tall with 12px radius and a 1.5px border. A focused input gets an `ink` border; an invalid one gets an `accent-text` border.
- Primary buttons are 52px tall with 12px radius. Small header buttons are 36px tall with 10px radius.
- Every tap target is at least 44×44px.

## Shared layout

- **Header:** 56px tall with a 1px `line` bottom border.
- **Tab bar:** 76px tall with a 1px `line` top border. It has four 48×48 icon links: Home, Search, Create, Profile. The active tab uses `ink` and a filled or bolder icon and sets `aria-current="page"`; the rest use `muted`.
- Tab bar screens: Home, Search, Profile, and the loading, empty and error feed states.
- No tab bar: Create post, Edit profile, Login, Register, 401 and 404.

## Screens

| # | Screen | Source | Suggested route |
|---|---|---|---|
| 01 | Home feed | `Main.dc.html` | `/` |
| 02 | Search | `Search.dc.html` | `/search?q=` |
| 03 | Create post | `CreatePost.dc.html` | `/new` |
| 04 | Profile | `Profile.dc.html` | `/:username` |
| 05 | Edit profile | `EditProfile.dc.html` | `/settings/profile` |
| 06 | Log in | `Login.dc.html` | `/login` |
| 07 | Register | `Register.dc.html` | `/register` |
| 08 | Feed loading | `StateLoading.dc.html` | state of `/` |
| 09 | Feed empty | `StateEmpty.dc.html` | state of `/` |
| 10 | Feed error | `StateError.dc.html` | state of `/` |
| 11 | 401 session ended | `State401.dc.html` | any 401 response |
| 12 | 404 not found | `State404.dc.html` | unknown route, user or post |

### Behaviour notes

- **Home feed:** posts from followed users, newest first, in a single column. Each post shows a 36px avatar, the username (links to the profile) and a relative time, then a full-width square image, then the caption with the username in bold. Infinite scroll. The plus button in the header opens Create post.
- **Search:** one query box with a clear button. "People" and "Posts" are tabs. People rows show the avatar, username, display name and a Follow or Following toggle (Follow is filled red; Following is an outline). Below them is a 3-column grid of matching posts, with "See all" leading to the Posts tab.
- **Create post:** exactly one image plus an optional caption. Cancel returns to where the person came from. Share is disabled until an image is chosen. After an image is picked it shows as a 358px square preview with a "Replace image" button.
- **Profile:** an 84px avatar, counts for posts, followers and following, the display name, the bio, and a 3-column grid of posts. On your own profile the button says "Edit profile". On anyone else's it should be the Follow or Following toggle (this variant isn't drawn).
- **Edit profile:** fields for photo, Name, Username (hint: letters, numbers, dots and underscores) and Bio. Cancel and Save sit in the header. Log out is at the bottom.
- **Register:** fields for Email, Username and Password, with inline field errors (red border, an icon and a message, `aria-invalid` and `aria-describedby`). The drawn example is a taken username, with suggestions.
- **Loading:** skeleton blocks pulse (1.4s). Turn the pulse off under `prefers-reduced-motion`. The feed region has `aria-busy="true"` and a visually hidden "Loading your feed" status.
- **Empty:** shown when the feed returns no posts. Primary button: "Find people to follow" (Search). Secondary link: "Or share your first post" (Create).
- **Error:** shown for network or 5xx failures. "Try again" re-fetches.
- **401:** any 401 from the API clears the session and shows this screen. Its buttons are "Log in again" (Login) and "Create a new account" (Register). After logging in, return the person to where they were.
- **404:** "Back to your feed" goes Home; "Search snapp" goes to Search. The header back arrow goes back.

## Open decisions

- The minimum password length is shown as `[MIN]` on Register. Set it to the backend's rule.
- Likes and comments weren't in the brief and aren't designed. Don't add them.
- Image limits (file types and maximum size) and the caption length limit aren't designed yet.
- The design is phone-first at 390px wide. On wider screens, centre the column at 390–470px max width.
