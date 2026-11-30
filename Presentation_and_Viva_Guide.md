# Presentation and Viva Guide — CarpoolCampus (25CSE0203)

---

## PART A: Project Presentation Outline (7 Marks)

Use this 13-slide structure for a clear, well-organized 5–7 minute presentation:

1. **Slide 1 — Project Introduction:** CarpoolCampus: Verified Student Carpooling for Chitkara University, Punjab (NH-64 corridor).
2. **Slide 2 — Problem Statement:** Daily commuters from Chandigarh, Mohali, Panchkula, Zirakpur, Patiala, and Ambala face high cab/auto fares and unverified lift-sharing groups.
3. **Slide 3 — Objectives:**
   - Restrict access to verified `@chitkara.edu.in` emails.
   - Protect privacy with the Phone Shield (phone numbers unlock only after booking).
   - Provide fair fuel-cost splitting, recurring rides, and a unified student dashboard.
4. **Slide 4 — Existing Website:** Single-file HTML/CSS/JS application (`carpoolcampus (43).html`, ~3,115 lines) using `localStorage` and hash routing.
5. **Slide 5 — Why React Conversion Was Performed:**
   - Separating 3,115 lines of mixed HTML/CSS/JS into modular, maintainable JSX components.
   - Replacing manual `innerHTML` string concatenation with declarative React state (`useState`, `Context API`).
   - Enabling automated component testing (React Testing Library) and production bundling (Vite).
6. **Slide 6 — Original vs React Architecture:**
   - Original: Global `app` object + `innerHTML` rendering + global `document.addEventListener('click')`.
   - React: `AppProvider` (`Context API`) + `HashRouter` + reusable components (`RideCard`, `FareCalculator`, `ModalRoot`).
7. **Slide 7 — Component Structure:** `Navbar`, `SideDrawer`, `HomePage`, `FindRidePage`, `OfferRidePage`, `DashboardPage`, `ProfilePage`, `AboutPage`, `ModalRoot`, `Footer`.
8. **Slide 8 — React Concepts Used:** JSX, Props, `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, `Context API`, `HashRouter`, Controlled Forms.
9. **Slide 9 — Main Features & Functionality:** Live Fare Calculator, Multi-filter Ride Search, Offer/Recurring Ride Builder with Live Preview, 5-tab Dashboard, Dark Mode, Notifications.
10. **Slide 10 — Testing:** 5 automated Vitest + React Testing Library tests + Vite production build verification + Playwright desktop/mobile browser testing.
11. **Slide 11 — Results:** Visual and functional parity with the original website across Desktop (1440×900) and Mobile (390×844) in Light & Dark modes.
12. **Slide 12 — Conclusion:** Successfully migrated CarpoolCampus to React + Vite while preserving 100% of original UI, styles, and features.
13. **Slide 13 — Future Scope:** Connecting a Node/Express or Firebase backend for real-time multi-user sync, university SSO authentication, and live GPS route tracking.

---

## PART B: Viva Questions and Answers (Semester 3 Level)

### 1. HTML5 & Semantic Tags
**Q: What semantic HTML5 tags did you use in this project and why?**  
- **Concept:** Semantic tags describe the meaning of content to browsers and screen readers rather than just acting as generic `<div>` boxes.  
- **Project Example & File:** `<header className="site-header">` in `src/components/Navbar.jsx`, `<nav className="nav-links">`, `<aside className="filter-card">` in `src/pages/FindRidePage.jsx`, `<article className="rev-card">` in `src/components/ReviewsMarquee.jsx`, `<main>` in every page, and `<footer className="site-footer">` in `src/components/Footer.jsx`.  
- **Demo:** Inspect any page in Chrome DevTools Elements tab to show `<header>`, `<main>`, `<aside>`, and `<footer>`.

### 2. CSS3, Box Model, Flexbox & Grid
**Q: Where did you use Flexbox vs CSS Grid?**  
- **Concept:** The CSS Box Model wraps every element in content, padding, border, and margin (`box-sizing: border-box` is set globally). Flexbox aligns items in 1D (row or column), while CSS Grid creates 2D row/column layouts.  
- **Project Example & File:** `src/styles/main.css` — `.navbar` and `.ride-footer` use `display: flex; justify-content: space-between;`, while `.find-layout` (`grid-template-columns: 300px 1fr`), `.cor-grid` (`repeat(4, 1fr)`), and `.fx-card` use `display: grid`.  
- **Demo:** Toggle `.find-layout` in DevTools to show the `300px` filter sidebar beside the `1fr` ride list.

### 3. Responsive Design & Media Queries
**Q: How does your site adapt to mobile screens?**  
- **Concept:** Media queries apply CSS rules when the viewport width crosses a breakpoint.  
- **Project Example & File:** `src/styles/main.css` uses `@media (max-width: 1100px)`, `@media (max-width: 900px)`, and `@media (max-width: 600px)`. At `<= 900px`, `.find-layout`, `.hero-grid`, and `.offer-layout` stack into `1fr` single columns.  
- **Demo:** Open DevTools Device Toolbar (390×844) and show the stacked layout.

### 4. JavaScript Fundamentals, ES6+ & Browser Storage
**Q: How is data persisted without a backend?**  
- **Concept:** `localStorage` stores key-value strings in the browser; `JSON.stringify()` converts JS objects/arrays to strings and `JSON.parse()` restores them. ES6+ features (`const`/`let`, arrow functions, destructuring, spread `{ ...r }`, `.map()`, `.filter()`) process this data cleanly.  
- **Project Example & File:** `src/utils/storage.js` (`Store.get`, `Store.set`) and `src/context/AppContext.jsx` (`STORAGE_KEYS.RIDES`, `STORAGE_KEYS.BOOKINGS`).  
- **Demo:** Book a seat, refresh the page, and show the booking is still in Dashboard → My Bookings and `localStorage` in DevTools.

### 5. DOM & Event Handling vs React Events
**Q: How did event handling change when converting from vanilla JS to React?**  
- **Concept:** Vanilla JS used `document.addEventListener('click', ...)` with `data-act` attributes and `innerHTML` updates. React uses synthetic event props like `onClick`, `onChange`, `onSubmit` directly on JSX elements, updating state instead of mutating the DOM.  
- **Project Example & File:** `src/components/FareCalculator.jsx` (`onClick={() => setVeh('Bike')}`, `onChange={(e) => setCity(e.target.value)}`).  
- **Demo:** Click Car/Bike in the Fare Calculator and explain how `setVeh` triggers a re-render.

### 6. JSX, Components & Props
**Q: What is a reusable component in your project?**  
- **Concept:** JSX lets us write HTML-like syntax inside JavaScript. Components are reusable functions returning JSX, and `props` pass data from parent to child.  
- **Project Example & File:** `src/components/RideCard.jsx` receives `{ ride }` as a prop and is reused in both `src/pages/FindRidePage.jsx` and `src/pages/DashboardPage.jsx` (Favourite Rides tab). `FieldInput` and `FieldSelect` in `src/components/FormFields.jsx` are reused across all forms.  
- **Demo:** Open `RideCard.jsx` and show `{ ride }` being destructured.

### 7. State (`useState`) vs Global State (`Context API`)
**Q: Why did you use Context API in `AppContext.jsx` instead of keeping everything in `useState` inside `App.jsx`?**  
- **Concept:** `useState` manages local component state. Context API (`createContext` + `useContext`) shares global state across the component tree without prop drilling.  
- **Project Example & File:** `src/context/AppContext.jsx` holds `user`, `rides`, `bookings`, `theme`, `notifs`, and `modal`. Meanwhile, `filters` in `src/pages/FindRidePage.jsx` and `openIndex` in `src/components/FaqSection.jsx` stay local `useState` because only those components need them.  
- **Demo:** Show `useApp()` in `Navbar.jsx` and `DashboardPage.jsx` reading the same `user` and `bookings`.

### 8. `useEffect` & `useRef`
**Q: Give real examples of `useEffect` and `useRef` in your project.**  
- **Concept:** `useEffect` runs side effects (timers, subscriptions, DOM observers) after render and returns a cleanup function. `useRef` holds a mutable reference to a DOM node without triggering re-renders.  
- **Project Example & File:**  
  - `useEffect` in `src/context/AppContext.jsx` runs `setInterval(runTick, 2000)` to auto-complete rides past their departure time and cleans up with `clearInterval(timer)`.  
  - `useRef` in `src/components/Navbar.jsx` (`notifWrapRef`) detects clicks outside the notification panel to close it.  
- **Demo:** Open notifications and click outside to close it; point to `useEffect` in `AppContext.jsx`.

### 9. `useMemo`, `useCallback` & Component Re-rendering
**Q: How do you prevent unnecessary work during re-renders?**  
- **Concept:** A component re-renders when its state, props, or subscribed context changes. `useMemo` caches computed values; `useCallback` caches function references; `key` props help React track list items.  
- **Project Example & File:** `src/pages/FindRidePage.jsx` wraps `filteredList` and `counts` in `useMemo`, so filtering/sorting 54 rides only re-runs when `rides`, `filters`, `query`, or `sort` changes. `AppContext.jsx` wraps shared actions in `useCallback`.  
- **Demo:** Show `useMemo` in `FindRidePage.jsx`.

### 10. Promises, `async/await`, Fetch API (Theoretical / N/A Note)
**Q: Does your project use `fetch()` or a REST API?**  
- **Honest Answer:** **No — this is a theoretical CHO topic not applicable to the current project**, because the original CarpoolCampus application is a 100% client-side app using `localStorage` and `INITIAL_RIDES` seed data. However, `useValidatedForm` in `src/utils/useForm.js` supports `async` submit handlers (`await onValid(values)`), so if a backend REST API is connected later, `fetch()` with `try/catch` and loading state (`busy`) can be plugged directly into `AppContext.jsx`.

### 11. CRUD Workflows
**Q: Show all four CRUD operations in CarpoolCampus.**  
- **Create:** Offer a ride (`addRide` in `OfferRidePage.jsx`) or book a seat (`bookRide` in `BookingModal.jsx`).  
- **Read:** Browse/filter rides in `FindRidePage.jsx` or view bookings in `DashboardPage.jsx`.  
- **Update:** Edit a ride (`updateRide` in `EditRideModal.jsx`), edit profile (`updateProfile` in `ProfilePage.jsx`), or rate a ride (`rateBooking` in `RateModal.jsx`).  
- **Delete / Cancel:** Cancel a seat (`cancelBooking`) or delete a listing (`cancelRide`) in `DashboardPage.jsx`.

### 12. React Testing, Vite, Build, Env Vars & Deployment
**Q: How do you test, build, and deploy this React app?**  
- **Testing:** `npm test` runs Vitest + React Testing Library (`src/tests/CarpoolCampus.test.jsx`), testing `fareFor()`, validation rules, `FareCalculator`, `FaqSection`, and `FindRidePage`.  
- **Environment Variables:** `.env` stores `VITE_FUEL_PRICE=105` (read via `import.meta.env.VITE_FUEL_PRICE` in `src/utils/helpers.js`).  
- **Build & Deploy:** `npm run build` uses Vite to bundle everything into `dist/` (minified HTML, CSS, and JS). `vercel.json` and `netlify.toml` configure deployment on Vercel or Netlify.
