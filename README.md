# Sonique AI

Sonique AI is a full-stack MERN music player and recommendation app built for everyday use, backed by live music data from JioSaavn.

## Stack

- MongoDB + Mongoose
- Express + Node.js
- React + Vite
- Vanilla CSS

## Features

- Register and login with MongoDB-backed authentication
- Browse live tracks from JioSaavn
- Search tracks by title, artist, mood, or genre
- Stream real track audio in the browser
- Save tracks into a personal playlist
- Log recently played songs
- Get recommendations tuned to mood, genre, energy, and history

## Quick start

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Copy:

- `server/.env.example` to `server/.env`
- `client/.env.example` to `client/.env`

Start MongoDB, then run:

```bash
npm run dev
```

- API: `http://localhost:5000`
- Client: `http://localhost:5173`

## Next ideas

- OpenAI natural-language recommendations
- listening analytics
- JWT multi-device sessions
- custom domains and analytics
