# Autocon Solutions: Website and Admin CMS

The website and admin panel for **Autocon Solutions**, a smart home and commercial automation system integrator based in Surat (KNX, Control4 and more).

Visitors can browse services and projects and send inquiries. The admin panel is used to manage the site's content and incoming leads.

## Features

**Public website**
- Home, Services, Service detail, Projects and Contact pages
- Contact and site visit forms, saved to the database
- Floating WhatsApp button

**Admin panel** (`/admin/login`)
- Manage services and projects, with image upload
- View and manage customer inquiries
- Site settings, including who receives new inquiry alerts
- Optional email (SMTP) and SMS (Fast2SMS or Twilio) alerts for new inquiries

## Tech stack

| Part | Technology |
|------|------------|
| Frontend (`client/`) | React 19, Vite, Tailwind CSS 4, React Router, Axios |
| Backend (`server/`) | Node.js, Express 5, MongoDB with Mongoose, JWT login, Multer uploads, Nodemailer |

## Project structure

```
client/          React website and admin panel
  src/pages/     Public pages
  src/pages/admin/  Admin panel screens
server/          Express REST API
  routes/        auth, services, projects, inquiries, settings, uploads
  models/        MongoDB models
  services/      Email and SMS notifications
  seed.js        Loads the starting services and projects
```

## Getting started

> **New to this?** Follow the step-by-step guide in **[SETUP.md](SETUP.md)**. It covers what to install, how to run the project and how to fix common problems.

### Requirements
- Node.js 20 or newer
- MongoDB, either installed locally or a free MongoDB Atlas cluster

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `server/.env` and fill in your own values. The comments in the file explain each one. At minimum, set:

- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random string
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: your admin panel login

Then load the starting content and start the API:

```bash
npm run seed    # safe to run again; it won't delete anything added in the admin panel
npm run dev     # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env      # on Windows: copy .env.example .env
npm run dev               # opens on http://localhost:5173
```

`VITE_API_URL` in `client/.env` must point to the backend, for example `http://localhost:5000/api`.

## Deploying

**Vercel:** follow the step-by-step guide in **[DEPLOY.md](DEPLOY.md)**. The frontend and backend are deployed as two Vercel projects from this one repo, and uploaded images are stored in Vercel Blob.

**Other hosts:**
1. **Backend:** deploy `server/` to any Node.js host. Set the same variables as in `server/.env.example` in the host's environment settings, and run `npm start`. Set `CLIENT_URL` to the website's address.
2. **Frontend:** set `VITE_API_URL` to your live API address, run `npm run build` in `client/`, and host the `client/dist/` folder on any static host.
3. Without `BLOB_READ_WRITE_TOKEN`, uploaded images are stored in `server/uploads/`. Choose a host with persistent disk storage, or the images will be lost when the server restarts.

## Security

- Never commit `.env` files. They are listed in `.gitignore`.
- Use a strong, unique `ADMIN_PASSWORD` and `JWT_SECRET` in production.

## License

Private and proprietary. All rights reserved by Autocon Solutions.
