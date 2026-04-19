# Deploy Sonique AI

This project is easiest to deploy with:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

## 1. Push the repo

Make sure the code is in GitHub, GitLab, or Bitbucket.

## 2. Create MongoDB Atlas

1. Create a free Atlas cluster.
2. Create a database user.
3. Open `Network Access` and allow connections from your hosting providers.
For a quick first deploy, `0.0.0.0/0` works, but tighten this later if you want.
4. Copy the Node.js connection string.

It should look like:

```text
mongodb+srv://USERNAME:PASSWORD@cluster-name.xxxxx.mongodb.net/sonique-ai?retryWrites=true&w=majority
```

Use that as `MONGO_URI` on Render.

## 3. Deploy the backend on Render

You can deploy either with the included `render.yaml` or through the Render dashboard.

### Option A: Use `render.yaml`

1. In Render, choose `New +` -> `Blueprint`.
2. Select this repository.
3. Render will detect [render.yaml](/C:/Users/ALISTAIR/Documents/New%20project/render.yaml).
4. Set the missing secret env vars:
   - `MONGO_URI`
   - `CLIENT_URLS`

### Option B: Create a Web Service manually

Use these settings:

- Root Directory: `server`
- Runtime: `Node`
- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/api/health`

Add these environment variables:

- `NODE_ENV=production`
- `MONGO_URI=<your Atlas connection string>`
- `CLIENT_URLS=https://your-frontend-url.vercel.app`

If you later add a custom domain, include both domains:

```text
https://your-app.vercel.app,https://yourdomain.com
```

After deploy, note the backend URL, for example:

```text
https://sonique-ai-api.onrender.com
```

## 4. Deploy the frontend on Vercel

1. Create a new Vercel project from the same repository.
2. Set the `Root Directory` to `client`.
3. Add this environment variable:

```text
VITE_API_URL=https://your-render-service.onrender.com/api
```

4. Deploy.

After Vercel finishes, copy the frontend URL.

It will look like:

```text
https://your-app.vercel.app
```

## 5. Update Render CORS setting

Go back to the Render backend service and update:

```text
CLIENT_URLS=https://your-app.vercel.app
```

Then redeploy the backend.

If you use both preview and production frontend URLs, add them as comma-separated values.

## 6. Redeploy the frontend if needed

If the backend URL changed after redeploy, update `VITE_API_URL` in Vercel and redeploy.

## 7. Smoke test

Test these flows in production:

1. Register a new user.
2. Login with username and password.
3. Search for songs and artists.
4. Add a song to playlist and favorites.
5. Refresh the page and confirm the user session still works.

## Environment variables summary

### Render backend

- `NODE_ENV=production`
- `MONGO_URI=<atlas connection string>`
- `CLIENT_URLS=https://your-frontend-url.vercel.app`

### Vercel frontend

- `VITE_API_URL=https://your-render-service.onrender.com/api`

## Notes

- Render free services may sleep after inactivity, so the first request can be slow.
- The current auth implementation supports many different users, but only one active login session per user account at a time.
- If you want, the next improvement can be adding JWT auth with multi-device sessions.
