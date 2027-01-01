# Deployment Guide

The recommended production layout is:

- Frontend: AWS Amplify Hosting
- Backend: Render, AWS App Runner, ECS, or another public Node.js host
- Database: MongoDB Atlas
- Queues/cache/seat locks: managed Redis
- Images: Cloudinary

## 1. Deploy the backend

For Render, create a Web Service from the repository and set the root directory to
`backend`.

```text
Build: npm install
Start: npm start
```

Add the variables from `backend/.env.example`, including `MONGO_URI`, `JWT_SECRET`,
`REDIS_URL`, Cloudinary credentials, and `CLIENT_URL`/`CLIENT_URLS`.

The backend health endpoint is:

```text
GET /api/health
```

## 2. Configure Google OAuth

In Google Cloud Console, add this authorized redirect URI:

```text
https://your-backend-domain.com/api/auth/google/callback
```

Set these backend variables:

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=https://your-backend-domain.com/api/auth/google/callback
```

## 3. Deploy the frontend on AWS Amplify

1. Connect the GitHub repository to Amplify.
2. Keep the repository root as the Amplify app root. The root `amplify.yml` builds `frontend`.
3. Add these Amplify environment variables:

```env
VITE_API_URL=https://your-backend-domain.com
VITE_SOCKET_URL=https://your-backend-domain.com
```

4. Add the rewrite rule `/<*>` → `/index.html` with status `200`.
5. Add the final Amplify domain to backend `CLIENT_URL` and `CLIENT_URLS`.

## 4. Final checks

- Confirm the backend health endpoint returns `{ "status": "ok" }`.
- Verify password login, Google sign-in, profile updates, avatar uploads, event loading, and Socket.IO updates.
- Do not use `localhost` in production variables.
- Redeploy the affected service after changing environment variables.
