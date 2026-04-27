# Smart Health MERN Platform

A modern full-stack health dashboard built with React, Node.js, Express, and MongoDB.

## Features

* User Authentication (JWT)
* BMI & Calorie Analysis
* Daily Health Tracker
* Disease Risk Prediction
* Menstrual Cycle Tracker
* Child Growth Monitor
* Goals & Progress Tracking
* Charts & Analytics Dashboard
* Dark Mode UI

## Tech Stack

### Frontend

* React
* Vite
* Axios
* Recharts

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcrypt

## Project Structure

```txt
client/
server/
README.md
```

## Installation

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd smart-health-platform
```

### 2. Install Dependencies

```bash
cd client && npm install
cd ../server && npm install
```

### 3. Environment Variables

Create `.env` inside `/server`

```env
PORT=5001
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
```

### 4. Run Project

Backend:

```bash
cd server
npm run dev
```

Frontend:

```bash
cd client
npm run dev
```

## Screenshots

Add dashboard screenshots here.

## Future Improvements

* AI chatbot assistant
* PDF health reports
* Push reminders
* Mobile app version
* Doctor dashboard

## Author

Sarathy Satagopan

## License

MIT
