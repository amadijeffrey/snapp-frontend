# snapp

snapp is a small Instagram-style photo-sharing app. People sign up, post one photo at a time with an optional caption, follow each other, scroll a home feed of posts from the people they follow, and search for people or posts.

This repo is the web client only. It's a phone-first single-page app built with React and Vite. It talks to the existing backend through one API gateway.

There are deliberately no likes, comments, notifications, direct messages, stories or post editing. The backend doesn't support them, and the design doesn't include them.

## Contents

- [Getting started](#getting-started)
- [What the app does](#what-the-app-does)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [How it talks to the backend](#how-it-talks-to-the-backend)
- [Authentication](#authentication)
- [Posting a photo](#posting-a-photo)
- [Data fetching and caching](#data-fetching-and-caching)
- [Styling and design](#styling-and-design)
- [Known limitations](#known-limitations)
- [Deploying](#deploying)

## Getting started

You need **Node 20+** and a running postCards **api-gateway**. Locally the gateway runs on port 4000.

```sh
cp .env.example .env    # then set VITE_API_URL
npm install
npm run dev             # http://localhost:5173
```

| Script | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server with hot reload |
| `npm run build` | Typechecks, then builds a production bundle to `dist/` |
| `npm run preview` | Serves the built `dist/` locally |
| `npm run typecheck` | Typechecks only |

### Environment variables

| Variable | Required | Example | Notes |
|---|---|---|---|
| `VITE_API_URL` | Yes | `http://localhost:4000` | Base URL of the api-gateway. Falls back to `http://localhost:4000` if it isn't set. |

Vite bakes `VITE_*` variables into the bundle at build time. To point a deployed build at a different gateway, rebuild it.

The gateway's `CORS_ORIGIN` setting must include the app's origin, for example `http://localhost:5173` in development.

## What the app does

| Screen | Route | Notes |
|---|---|---|
| Log in | `/login` | Email and password |
| Register | `/register` | Email, username and password, with inline field errors |
| Home feed | `/` | Posts from people you follow plus your own, newest first, loading more as you scroll. Also has loading, empty and error states. |
| Search | `/search?q=&tab=posts` | Fuzzy search over people and post captions. People/Posts tabs. Follow or unfollow from the results. |
| Create post | `/new` | Pick one image, add a caption, then share |
| Profile | `/:userId` | Avatar, post count, name, bio and a grid of posts. Shows "Edit profile" on your own profile and Follow/Following on anyone else's. |
| Edit profile | `/settings/profile` | Name, bio, photo link, and log out |
| Single post | `/p/:postId` | Opened from a grid. You can delete your own posts here. |
| Session ended | `/session-ended` | Shown after any 401 from the API |
| Not found | anything else | Also shown for an unknown user or post |

Every route except login, register and session-ended needs you to be logged in. If you're logged out, the app sends you to `/login` and returns you to where you were after you log in.

## Tech stack

| | |
|---|---|
| UI | React 19 with TypeScript |
| Build | Vite |
| Routing | React Router 7 (`BrowserRouter`) |
| Server state | TanStack Query 5 |
| Styling | Plain CSS. Tokens and shared classes are in `src/styles.css`, and one-off values are inline styles taken from the design. |
| Fonts | Space Grotesk for headings and Inter for body text, both from Google Fonts |

There's no CSS framework, no global state library and no UI kit.

## Project structure

```
src/
  main.tsx              App entry: QueryClient, Router, Auth and PendingPosts providers
  App.tsx               Route table
  styles.css            Design tokens and shared classes
  api/
    client.ts           fetch wrapper: base URL, auth header, error mapping, 401 hook, signed-URL upload
    endpoints.ts        One typed function per backend endpoint, plus query keys
    types.ts            Response shapes (User, Post, TimelineEntry, search results)
  auth/
    AuthContext.tsx     Session from the JWT: signIn, signOut, the "session ended" flag
    RequireAuth.tsx     Route guards and the return-after-login helper
  uploads/
    PendingPosts.tsx    Posts that are uploaded but not yet processed; polls until published or failed
  components/           Shared UI: Avatar, TabBar and headers, FeedPost, PostGrid, FollowButton, icons
  lib/
    avatar.ts           Initials and the tint chosen for each username
    follows.ts          Follow state remembered in localStorage
    time.ts             "2 hours ago" formatting
  screens/              One file per screen
snapp-design-handoff/   The approved design: HANDOFF.md, screenshots and screen sources
```

## How it talks to the backend

The postCards backend is four services: user, post, timeline and search. They sit behind an **api-gateway**, and the client only ever calls the gateway, at the single base URL in `VITE_API_URL`.

| Method and path | Used for |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Both return `{ token, user }` |
| `GET /users/:id` | Profiles, and the current user's details |
| `PATCH /users/me` | Edit profile (`displayName`, `bio`, `avatarUrl`) |
| `POST` or `DELETE /users/:id/follow` | Follow or unfollow. Both are idempotent. |
| `POST /posts/presign` | Start an upload. Returns a signed Google Cloud Storage URL. |
| `GET /posts/:id` | Single post, and checking an upload's status |
| `GET /posts?authorId=` | Profile grid. Returns published posts only, all at once. |
| `DELETE /posts/:id` | Delete your own post |
| `GET /timeline?cursor=&limit=` | Home feed, paginated by cursor |
| `GET /search?q=&type=&limit=` | Search. `type` is `all`, `users` or `posts`. |

All API calls go through `request()` in `src/api/client.ts`. It:

- adds `Authorization: Bearer <token>` when there's a session;
- turns error responses into an `ApiError` with a `status` and a readable `message`. Status `0` means the request never got a response: offline, a DNS failure or a CORS error;
- treats a **401 on a request that carried a token** as "session over". It clears the session, and the route guard shows `/session-ended`. A 401 from the login form itself just means wrong credentials;
- maps **429** (gateway rate limiting) to a "too many attempts" message. The gateway allows about 120 requests a minute per IP, and 10 login or register attempts per 15 minutes.

## Authentication

- The backend issues a JWT that lasts 7 days. There's no refresh token and no `/auth/me` endpoint.
- The token is stored in `localStorage` under `snapp.token`. At startup the app decodes it to get `sub` (the user id) and `username`. An expired token is dropped.
- Anything else about the current user comes from `GET /users/:id`.
- Logging out happens only on the client: the app drops the token and clears the query cache.
- The client is wired to the session during render, not in an effect. Child components' first requests run before a parent's effects would, and they need the token.

## Posting a photo

Posting takes several steps, and the image is processed later in the background:

1. `POST /posts/presign` with `{ filename, contentType, caption }` returns `{ postId, uploadUrl }`. This creates the post with the status `pending_upload`.
2. The browser sends the file straight to `uploadUrl`, a signed Google Cloud Storage URL, with a raw `PUT`. The `Content-Type` header must match the one sent to `presign`, or the upload is rejected.
3. The backend resizes and converts the image in the background. Nothing notifies the client when it's done, so `PendingPostsProvider` checks `GET /posts/:id`. It starts after 1.5s and slows to every 5s, and gives up after 2 minutes. When the post is published, the app refreshes the feed and profile grid. When it fails, the feed shows a failed state you can dismiss.

The feed and profile only return published posts. Until processing finishes, the post exists only in the client's memory, shown with the local preview image. Reloading the page loses that placeholder, but the post still publishes on the server.

The client accepts JPEG, PNG, WebP, GIF and HEIC/HEIF files up to 20 MB, the backend's limit.

## Data fetching and caching

- All server data goes through TanStack Query. Query keys are defined in `keys` in `src/api/endpoints.ts`.
- By default, data stays fresh for 30 seconds, isn't refetched on window focus, and **4xx errors aren't retried**. Network errors and 5xx errors are retried once.
- The home feed uses `useInfiniteQuery` with the timeline cursor, and an `IntersectionObserver` loads the next page.
- Search keeps the query and tab in the URL, so back and forward work and results can be linked. Typing waits 300ms before searching.
- Follow buttons update right away, and change back if the request fails.

## Styling and design

The design lives in `snapp-design-handoff/`. `HANDOFF.md` has the tokens and behaviour notes, `screenshots/` has the target images, and `screens/*.dc.html` has the exact values. When the code and the design disagree, the handoff wins, apart from the gaps listed under [Known limitations](#known-limitations).

- **Colour tokens** are CSS variables in `src/styles.css`: `--bg`, `--surface`, `--ink`, `--muted`, `--line`, `--border`, `--accent`, `--accent-text`, `--accent-soft`.
- **Layout:** the app is phone-first at 390px. On wider screens it's a centred column, 470px at most. Headers are 56px tall and the tab bar is 76px, both sticky.
- **Avatars:** when a user has no photo, the avatar shows their initials on one of three tints, picked by hashing the username. Your own avatar uses the accent colour.
- **Accessibility:**
  - Labels, `aria-current`, `aria-busy`, `role="alert"` and `role="status"`, and `aria-invalid` with `aria-describedby` are kept from the handoff.
  - Tap targets are at least 44px.
  - Inputs use 16px text so iOS doesn't zoom on focus.
  - The skeleton pulse and spinner stop under `prefers-reduced-motion`.

## Known limitations

These come from what the backend supports today. Each one has a backend fix noted.

| Limitation | Why | Backend fix |
|---|---|---|
| Profile URLs use the user id (`/:userId`), not the username | There's no lookup by username | `GET /users/by-username/:username` |
| Follower and following counts show "–" | There are no count endpoints | Add counts to `GET /users/:id` |
| Follow state is remembered per browser in `localStorage` | Nothing says whether you follow someone, so on a new device the button starts as "Follow" | A follow-status endpoint, or `isFollowing` on the user response |
| Login asks for email only | `/auth/login` takes email only | Accept a username too |
| Username can't be edited | `PATCH /users/me` doesn't accept `username` | Allow it, with a uniqueness check |
| "Change photo" takes an image link | There's no avatar upload endpoint | Reuse the post upload pipeline for avatars |
| The password minimum is a guess (`MIN_PASSWORD_LENGTH = 8` in `src/screens/Register.tsx`) | The backend only checks that a password is present | Enforce a minimum and update the constant to match |
| Username suggestions after a "taken" error aren't checked | There's no availability endpoint | A username availability check |
| The profile grid loads every post at once | `GET /posts?authorId=` isn't paginated | Cursor pagination |

## Deploying

`npm run build` produces a static site in `dist/` that any static host or CDN can serve. Two things to set up:

1. **Fallback to `index.html`.** The app uses client-side routing, so the host must serve `index.html` for any path that isn't a file. Otherwise reloading `/search` or a profile returns a 404.
2. **CORS on the Google Cloud Storage bucket.** Images are uploaded straight from the browser to the bucket, so the bucket needs a CORS rule allowing `PUT` with a `Content-Type` header from the app's origin. Without it every upload fails in the browser. For example:

   ```json
   [{ "origin": ["https://your-app.example"], "method": ["PUT"], "responseHeader": ["Content-Type"], "maxAgeSeconds": 3600 }]
   ```

   Apply it with `gcloud storage buckets update gs://<bucket> --cors-file=cors.json`.

Also add the deployed origin to the gateway's `CORS_ORIGIN`, and build with `VITE_API_URL` set to the public gateway URL.
