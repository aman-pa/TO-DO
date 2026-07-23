Live link:-https://to-do-82e3.onrender.com
# MERN Stack To-Do Application

A modern, fully functional task management application built with the MERN stack (MongoDB, Express.js, React, Node.js). This project is designed with a clean architecture separating the frontend and backend, and features a premium glassmorphism UI.

## ✨ Features

- **Full CRUD Functionality**: Create, Read, Update, and Delete tasks seamlessly.
- **Premium UI**: Modern dark-themed design with a glassmorphism aesthetic, dynamic gradients, and smooth micro-animations.
- **Responsive Layout**: Designed to work beautifully on both desktop and mobile devices.
- **Clean Architecture**: Strictly separated frontend (React + Vite) and backend (Express + Node.js) codebases.
- **Real-time State Management**: Instant UI updates and API synchronization.

## 🛠️ Technology Stack

**Frontend:**
- React (bootstrapped with Vite)
- Vanilla CSS (CSS Variables, Flexbox, Animations)
- Axios (HTTP client)
- Lucide React (Icons)

**Backend:**
- Node.js
- Express.js
- MongoDB (with Mongoose)
- dotenv & cors

## 🚀 Getting Started

To run this project locally, follow these steps:

### Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- A running [MongoDB](https://www.mongodb.com/) instance (local or Atlas).

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd <your-repository-folder>
```

### 2. Backend Setup
Navigate into the `backend` directory, install dependencies, and start the server:
```bash
cd backend
npm install

# Start the development server (runs on http://localhost:5000)
npm run dev
```
*Note: Ensure your MongoDB is running locally on `mongodb://127.0.0.1:27017/todo-app`, or provide a `MONGO_URI` in the backend's `.env` file.*

### 3. Frontend Setup
Open a new terminal window, navigate into the `frontend` directory, install dependencies, and start the Vite dev server:
```bash
cd frontend
npm install

# Start the frontend app (runs on http://localhost:5173)
npm run dev
```

## 📂 Folder Structure

```
.
├── backend/                  # Express.js REST API
│   ├── models/               # Mongoose schemas (Task.js)
│   ├── routes/               # API endpoints (taskRoutes.js)
│   ├── server.js             # Entry point & DB connection
│   └── .env                  # Environment variables
│
└── frontend/                 # React UI (Vite)
    ├── src/
    │   ├── components/       # Reusable UI components
    │   ├── App.jsx           # Main application layout & state
    │   ├── main.jsx          # React DOM rendering
    │   └── index.css         # Global styles & design system
    └── package.json          # Frontend dependencies
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
