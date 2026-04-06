# 🌾 FarmMate — Farm Management App

AI-powered farm management app for Indian farmers. Built with React + Vite + Zustand.

---

## 📦 Modules Included (Phase 1)

- ✅ **Dashboard** — Stats overview, quick actions, recent fields
- ✅ **Field Management** — Add, edit, delete, filter, search fields
- ✅ **Multilingual** — English, Tamil, Hindi, Telugu, Kannada, Malayalam
- 🚧 **Worker Management** — Coming in Phase 2
- 🚧 **Inventory** — Coming in Phase 2
- 🚧 **Task Assignment** — Coming in Phase 3
- 🚧 **AI Crop Scan** — Coming in Phase 3

---

## 🚀 Getting Started (Web)

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Open in browser
http://localhost:5173
```

---

## 📁 Project Structure

```
farmmate/
├── src/
│   ├── components/
│   │   ├── AddFieldModal.jsx     # Modal to add/edit field
│   │   ├── FieldCard.jsx         # Field display card
│   │   └── Sidebar.jsx           # Navigation sidebar + bottom nav
│   ├── pages/
│   │   ├── Dashboard.jsx         # Main dashboard
│   │   └── FieldList.jsx         # Field list page
│   ├── store/
│   │   └── fieldStore.js         # Zustand state (persisted to localStorage)
│   ├── i18n/
│   │   └── translations.js       # All 6 language translations
│   ├── styles/
│   │   └── global.css            # All styles
│   ├── App.jsx                   # Root component + routing
│   └── main.jsx                  # Entry point
├── index.html
├── vite.config.js
└── package.json
```

---

## 🌐 Language Support

| Language   | Code |
|------------|------|
| English    | en   |
| Tamil      | ta   |
| Hindi      | hi   |
| Telugu     | te   |
| Kannada    | kn   |
| Malayalam  | ml   |

Change language from the sidebar language selector.

---

## 📱 React Native (Mobile)

For the mobile app, use **Expo**:

```bash
npx create-expo-app FarmMate
cd FarmMate
npm install zustand
```

Copy the `store/` and `i18n/` folders directly — they work in React Native too.
Replace CSS styles with React Native `StyleSheet`.

---

## 🔮 Next Steps (Phase 2)

1. Worker Management module
2. Inventory (fertilizers/insecticides)
3. Task Assignment with absence redistribution
4. AI Crop Disease Detection (Claude API)
5. Login / Authentication
6. Backend API (Node.js + PostgreSQL)
