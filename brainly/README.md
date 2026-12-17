# Brainly API

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB connection string and replace `JWT_PASSWORD` with a strong, unique secret.
3. Run `npm install`, then `npm run dev`.

The `.env` file is ignored by Git. Never commit real connection strings or secrets. If a credential has already been published, revoke or rotate it.

The start script loads `.env` with Node.js, so use Node.js 20.12 or newer.
