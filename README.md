# Arvind Kumar — Developer Portfolio

A responsive, animated portfolio built with HTML, CSS and vanilla JavaScript, with an Express/MongoDB contact API and admin inbox.

## Project structure

- `frontend/` — public portfolio (`index.html`), styles, interactions and `admin.html`.
- `backend/` — Express API, MongoDB models and admin authentication.

## Run locally

1. Install Node.js (18 or newer) and make sure MongoDB is running locally, or prepare a MongoDB connection string.
2. Open a terminal in `backend/` and install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and replace the example values with your own strong credentials and MongoDB URI. Never commit or upload `.env`.
4. Start the server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:3001` for the portfolio and `http://localhost:3001/admin.html` for the admin dashboard.

The Express server serves the frontend and API from one origin, so the contact form and admin dashboard use relative `/api/...` URLs rather than hard-coded localhost URLs.

## Before publishing

- Configure `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `JWT_SECRET` and `PORT` in your hosting provider's environment settings.
- Use a managed MongoDB database for production; do not expose a local database to the public internet.
- Use HTTPS and rotate any credentials or JWT secrets that were previously stored in an uploaded `.env` file.
- Project artwork uses CSS. The supplied resume is available as a DOCX download and a browser-readable HTML page. Confirm you want its contact details publicly visible before deployment.
- Add your verified GitHub profile URL when ready.

## Notes

The contact form stores messages in MongoDB. It does not send email notifications. The admin page authenticates using the API and displays/deletes stored contact messages.
