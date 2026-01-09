
# Home Harmony Hub

This workspace contains a Vite + React frontend and an Express + MongoDB backend.

Important: the previously included MySQL backend was removed. Use the MongoDB-backed `backend`.

Quick start

- Frontend (Vite):

```powershell
cd "c:/Users/kssna/Downloads/home-harmony-hub-main (1)/home-harmony-hub-main"
npm install
npm run dev
```

- Backend (Express + MongoDB):

```powershell
cd "c:/Users/kssna/Downloads/home-harmony-hub-main (1)/home-harmony-hub-main/backend"
npm install
# ensure MongoDB is running and MONGODB_URI is set in .env (defaults to mongodb://localhost:27017/house-rental)
npm run dev
```

Health endpoints

- Frontend: open the URL printed by Vite (usually http://localhost:8080)
- Backend: `GET /api/health` (e.g. http://localhost:5000/api/health)

If you want me to re-add a SQL-based backend later, I can scaffold it separately — but the current app uses MongoDB.

