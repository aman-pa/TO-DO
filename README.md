# MERN Stack To-Do Application

A full-stack task management application built with the MERN stack (MongoDB, Express.js, React, Node.js), ready to deploy directly to **Vercel** from a single repository.

## Features

- **Full Task Details Saved in MongoDB**: Title, description, priority (`low`, `medium`, `high`), category, due date, completion status, `completedAt`, and `createdAt`/`updatedAt` timestamps.
- **Complete CRUD**: Create, read, inline-edit all details, toggle completion, delete individual tasks, and clear all completed tasks.
- **Search & Filters**: Live search across titles, descriptions, and categories, plus status (`All`, `Active`, `Completed`) and priority filters with live task counters.
- **Vercel Serverless + Traditional Node Ready**: Works out of the box on Vercel (`api/index.js` + `vercel.json`), Render, or local Node.js.

## Technology Stack

- **Frontend**: React 19, Vite, Axios, Lucide React, CSS
- **Backend**: Node.js, Express 5, Mongoose 9, MongoDB Atlas, dotenv, cors

## Deploying on Vercel (Recommended)

1. Import this repository (`aman-pa/TO-DO`) into [Vercel](https://vercel.com/new).
2. Leave **Root Directory** as `./` (the repo root `vercel.json` builds `frontend/` and deploys `api/index.js` backed by `backend/`).
3. Under **Environment Variables**, add:
   - `MONGO_URI` = your MongoDB Atlas connection string (`mongodb+srv://<username>:<password>@<cluster>.mongodb.net/todo-app?retryWrites=true&w=majority`)
4. Make sure MongoDB Atlas **Network Access** allows `0.0.0.0/0` and your **Database Access** user password matches `MONGO_URI`.
5. Click **Deploy**.

## Running Locally

### 1. Backend Setup
```bash
cd backend
npm install
```
Create `backend/.env` with:
```env
MONGO_URI=mongodb://127.0.0.1:27017/todo-app
PORT=5000
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server proxies `/api` and `/health` requests to `http://localhost:5000`.
