# NoteSphere

NoteSphere is a full-stack, AI-assisted note taking platform built with the MERN stack and Google Gemini APIs. It features group-based organization, pinning, tagging, drag-and-drop reordering, AI-assisted writing tools, and a modern Tailwind-powered UI.

## Tech Stack

- **Frontend**: React 18 (Vite), Tailwind CSS, Axios
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT authentication with httpOnly cookies
- **AI Integrations**: Google Gemini text and image APIs

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB running locally (or a connection string for a remote cluster)
- A Google AI Studio API key with access to Gemini 2.x text models and Imagen 3 image generation

## Project Structure

```
.
├── client/         # React frontend
├── server/         # Express + MongoDB backend
├── README.md
└── .gitignore
```

## Initial Setup

Clone the repository, then install dependencies for both the server and client:

```bash
cd server
npm install

cd ../client
npm install
```

### Environment Variables

#### Backend (`server/.env`)

Copy the example file and adjust values as needed:

```bash
cd server
cp .env.example .env
```

| Key | Description |
| --- | --- |
| `PORT` | Port for the Express server (defaults to 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used for signing JWTs |
| `CLIENT_URL` | URL of the frontend (used for CORS) |

#### Frontend (`client/.env`)

```bash
cd client
cp .env.example .env
```

| Key | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the API (default `http://localhost:5000/api`) |
| `VITE_GEMINI_API_KEY` | Google AI Studio API key |

> **Note:** The Gemini features are optional. Without a key the AI buttons will show friendly errors, but the core app remains usable.

## Running the App Locally

Open two terminals and run the backend and frontend separately.

### Backend

```bash
cd server
npm run dev
```

This boots the Express API with Nodemon on `http://localhost:5000`. The server connects to MongoDB using the `MONGODB_URI` env value and serves endpoints under `/api`.

### Frontend

```bash
cd client
npm run dev
```

Vite will start the React app on `http://localhost:5173` (configurable via Vite). The frontend proxies API requests to the backend URL configured in `VITE_API_URL` and automatically includes credentials for cookie-based auth.

Once both processes are running, visit `http://localhost:5173` in your browser.

## Key Features

- Email + password authentication with secure httpOnly cookies
- Group management with drag-and-drop ordering and inline editing
- Rich-text note editor with checklists, tables, links, images, and AI shortcuts
- Pinning, tagging, and tag-based filtering across groups
- AI actions including summarization, brainstorming, translations, quiz generation, and auto-writing
- Image generation that drops directly into the editor
- Markdown or plain text export of notes

## Production Build

```bash
cd client
npm run build
```

The optimized assets will be generated under `client/dist`. You can deploy the frontend separately (e.g. Netlify, Vercel) and host the backend on a Node-compatible platform. Update `CLIENT_URL` and CORS settings accordingly.

## API Overview

- `POST /api/auth/register` – create a new account
- `POST /api/auth/login` – authenticate and receive session cookie
- `POST /api/auth/logout` – destroy session cookie
- `GET /api/auth/me` – fetch the current user
- `GET /api/groups` – list groups for the user
- `POST /api/groups` – create group
- `PUT /api/groups/:id` – update group details
- `PUT /api/groups/reorder` – persist drag-and-drop ordering
- `DELETE /api/groups/:id` – delete group and child notes
- `GET /api/notes` – list notes (optionally filter by `groupId` or `tag`)
- `POST /api/notes` – create note within a group
- `PUT /api/notes/:id` – update note fields (title, content, tags, pin state)
- `DELETE /api/notes/:id` – delete note

All endpoints (except auth) require authentication.

## Testing & Linting

No automated tests are included yet. Recommended checks before production:

- `npm run build` in `client`
- `npm run start` in `server` with production env vars

## Troubleshooting

- **MongoDB connection errors**: Ensure MongoDB is running and reachable via `MONGODB_URI`.
- **CORS issues**: Confirm `CLIENT_URL` matches the frontend origin (including port and protocol).
- **Gemini API errors**: Verify your API key has access to the requested models and hasn’t exceeded quotas.

## License

This project is provided as-is for demonstration purposes.
