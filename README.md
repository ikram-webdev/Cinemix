# 🎬 CINEMIX — Movie Search App

A beautiful dark-themed movie search app built with React + OMDB API.

---

## 🚀 Run Karne Ka Tarika

### Step 1 — Node.js Install Karo
Pehle check karo ke Node.js installed hai ya nahi:
```
node -v
```
Agar nahi hai to yahan se download karo: https://nodejs.org (LTS version lena)

---

### Step 2 — Dependencies Install Karo
Project folder mein jaao aur yeh command chalao:
```
cd cinemix
npm install
```
Yeh sab required packages download karega (~2-3 minutes lagenge).

---

### Step 3 — App Chalaao
```
npm start
```
App automatically browser mein khul jayegi:
👉 http://localhost:3000

---

## 📁 Project Structure

```
cinemix/
├── public/
│   └── index.html         ← HTML template
├── src/
│   ├── App.js             ← Main app (saara code yahan hai)
│   └── index.js           ← React entry point
├── package.json           ← Dependencies list
└── README.md              ← Yeh file
```

---

## ✨ Features

- 🔍 Movie/Series/Game search (OMDB API)
- 🎬 Movie detail modal (rating, plot, cast, awards)
- 📄 Load More pagination
- 💀 Skeleton loading cards
- 📱 Fully responsive (mobile + desktop)
- 🌑 Dark cinematic theme with gold accents

---

## 🛠️ Build for Production

```
npm run build
```
`build/` folder mein ready files aa jayengi.

---

## ⚠️ Notes

- API Key already included hai (OMDB free tier)
- Internet connection zaroori hai (movie data fetch hota hai)
