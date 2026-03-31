# 🚀 EntreRadar

> Real-time proximity app that notifies users when an entrepreneur is nearby.

Built with **Next.js 14 · Firebase (Auth + Firestore) · Vercel**.

---

## How it works

1. User registers with a name and picks a role — **Entrepreneur** or **Explorer**
2. Their GPS coordinates are written to Firestore every few seconds
3. Every other user runs a live Firestore query filtered by a lat/lng bounding box
4. When an entrepreneur enters range, the app fires a **browser push notification**
5. The animated radar shows all nearby entrepreneurs as live dots

---

## Local setup (15 minutes)

### Step 1 — Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/entreradar.git
cd entreradar
npm install
```

---

### Step 2 — Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `entreradar` → Continue
3. Disable Google Analytics (not needed) → **Create project**

#### Enable Anonymous Auth
- Left sidebar → **Build → Authentication → Get started**
- Sign-in method tab → **Anonymous** → Enable → Save

#### Enable Firestore
- Left sidebar → **Build → Firestore Database → Create database**
- Choose **Start in production mode** → pick your nearest region → Done

#### Deploy security rules
After setup, paste this into **Firestore → Rules** tab and publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

Or deploy via CLI (see Step 5).

#### Deploy the Firestore index
The geo query needs a composite index. Deploy it with:

```bash
npm install -g firebase-tools
firebase login
firebase init firestore   # select your project, keep existing files
firebase deploy --only firestore:indexes
```

#### Get your Firebase config
- Left sidebar → ⚙️ **Project Settings → Your apps → Add app → Web**
- Register the app (name it anything) → Copy the `firebaseConfig` object

---

### Step 3 — Add environment variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in your values from the Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=entreradar-xxxx.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=entreradar-xxxx
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=entreradar-xxxx.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123...:web:abc...
```

---

### Step 4 — Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

> **Tip:** Open the app in two different browser tabs — register one as Entrepreneur, one as Explorer. They'll find each other in real time.

---

## Deploy to Vercel (5 minutes)

### Option A — Vercel CLI (fastest)

```bash
npm install -g vercel
vercel
```

Follow the prompts. When asked about environment variables, add all 6 `NEXT_PUBLIC_FIREBASE_*` keys.

### Option B — GitHub + Vercel dashboard

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) → Import your repo
3. In **Environment Variables**, add all 6 keys from your `.env.local`
4. Click **Deploy**

Your app will be live at `https://entreradar-xxx.vercel.app` in ~2 minutes.

---

## Project structure

```
entreradar/
├── app/
│   ├── globals.css          # Global theme (CSS variables, grid bg)
│   ├── layout.jsx           # Root layout + font imports
│   ├── page.jsx             # Register / onboarding screen
│   ├── page.module.css
│   └── radar/
│       ├── page.jsx         # Main radar app screen
│       └── page.module.css
├── components/
│   ├── RadarCanvas.jsx      # Animated canvas radar
│   ├── NearbyList.jsx       # List of nearby entrepreneurs
│   └── NearbyList.module.css
├── hooks/
│   ├── useLocation.js       # GPS tracking + Firestore writes
│   └── useNearby.js         # Real-time Firestore listener + notifications
├── lib/
│   ├── firebase.js          # Firebase singleton + anonymous auth
│   └── geo.js               # Haversine distance, bounding box, formatting
├── firestore.rules          # Security rules
├── firestore.indexes.json   # Composite index for geo query
└── .env.local.example       # Environment variable template
```

---

## Architecture decisions

| Decision | Why |
|---|---|
| Anonymous Firebase Auth | No sign-up friction. Each browser tab gets a stable UID automatically. |
| Bounding box + haversine | Firestore can't query by radius directly. Box pre-filter is cheap; haversine post-filter is precise. |
| `watchPosition` | Continuous GPS updates so the Firestore doc stays fresh. |
| `deleteDoc` on unload | Removes stale entries when users close the tab. |
| Canvas radar | Pure `requestAnimationFrame` — zero dependencies, smooth 60fps sweep. |
| `dynamic(() => ..., { ssr: false })` | RadarCanvas uses browser APIs — disable SSR to avoid hydration errors. |

---

## Roadmap (next things to build)

- [ ] **Stale user cleanup** — Firebase Cloud Function that deletes docs with `lastSeen` older than 2 minutes
- [ ] **User profiles** — bio, startup name, LinkedIn link — tap a dot to see the card
- [ ] **Chat** — tap an entrepreneur to open a 1:1 message thread
- [ ] **PWA / install prompt** — add `manifest.json` + service worker for home screen install
- [ ] **Push notifications via FCM** — background notifications even when app isn't open
- [ ] **Geohashing** — swap bounding box queries for `geofire-common` geohash queries for better scalability

---

## Common issues

**"Missing or insufficient permissions"**  
→ Your Firestore security rules haven't been published yet. Go to Firebase Console → Firestore → Rules and paste the rules from `firestore.rules`.

**"Failed to get location"**  
→ Browsers only allow GPS on HTTPS. On localhost it works; on Vercel it works. Never works on plain `http://`.

**Notifications not firing**  
→ Click "Allow" on the notification prompt. If you dismissed it, go to browser Settings → Site permissions → Notifications → allow your domain.

**Firestore index error in console**  
→ The composite index hasn't been created yet. Run `firebase deploy --only firestore:indexes` or click the link in the console error — it takes you directly to create it.
