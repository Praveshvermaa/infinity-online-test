# Infinity Online Test

Infinity Online Test is a full-stack multiple-choice assessment app. Students can take timed tests and review their results; administrators can manage the question bank.

## Live

- **Frontend:** [testplatform-virid.vercel.app](https://testplatform-virid.vercel.app/)
- **Backend:** [infinity-online-test.onrender.com](https://infinity-online-test.onrender.com)
- **GitHub:** [Praveshvermaa/infinity-online-test](https://github.com/Praveshvermaa/infinity-online-test)

## Features

### Students

- Sign up and log in with a student account.
- Start or resume a test containing 10 randomly selected active questions, with a 10-minute server-managed timer.
- Save answers while taking the test and navigate between questions.
- View scores, answer explanations, and past attempts.

### Administrators

- Manage questions in the protected admin area.
- Add, edit, and delete questions; set questions active or inactive.
- Set 2–6 answer options, the correct answer, and an optional explanation.

## Tech stack

- **Client:** React, React Router, Vite, Tailwind CSS, Axios, and Lucide.
- **Server:** Node.js, Express, MongoDB, and Mongoose.
- **Authentication:** JWT in an HTTP-only cookie; passwords are hashed with bcrypt.

## Project structure

```text
.
├── client/
│   ├── public/
│   └── src/
│       ├── api/          # API client
│       ├── components/   # Shared and route components
│       ├── context/      # Authentication state
│       └── pages/        # Student, admin, test, and result screens
└── server/
    ├── src/
    │   ├── config/       # Database connection
    │   ├── controllers/  # API handlers
    │   ├── middleware/
    │   ├── models/       # Mongoose models
    │   └── routes/
    └── server.js
```

## Local setup

You need Node.js 18 or newer and a running MongoDB instance.

### 1. Start the backend

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Update `server/.env` with your MongoDB connection string and a strong, unique JWT secret before running the server.

### 2. Start the frontend

In a second terminal:

```powershell
cd client
npm install
```

Create `client/.env` with the local API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Then start the client:

```powershell
npm run dev
```

The Vite development server uses `http://localhost:5173` by default, matching the backend's example `CLIENT_URL`. The backend health endpoint is `http://localhost:5000/api/health`.

## Environment variables

### `server/.env`

Use the provided `server/.env.example` as a starting point:

```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/infinity_online_test
JWT_SECRET=replace_with_a_unique_random_secret_of_at_least_32_characters
JWT_EXPIRES_IN=1d
COOKIE_NAME=infinity_token
```

`JWT_SECRET` is a placeholder: replace it with a private random value and never commit real secrets. The current authentication controller sets token expiry to one day directly; `JWT_EXPIRES_IN` is present in the example file but is not currently used by that controller. Keep `COOKIE_NAME` as `infinity_token` to match the cookie name set by the authentication endpoints.

### `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

For production, set `VITE_API_URL` to the deployed API base URL ending in `/api`. Configure the backend's `CLIENT_URL` to the exact frontend origin and use HTTPS for both deployments.

## Demo accounts

Use these accounts on the live site:

- **Student:** [student@gmail.com](mailto:student@gmail.com) / `student123`
- **Admin:** [admin@gmail.com](mailto:admin@gmail.com) / `admin123`

## Author

[Pravesh Verma](https://github.com/Praveshvermaa)
