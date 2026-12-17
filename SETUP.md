# How to Run the Autocon Solutions Website

This guide explains, step by step, what you need to install and how to start the website and admin panel on your own computer.

The project has two parts, and **both must be running at the same time**:

| Part | Folder | What it does | Address |
|------|--------|--------------|---------|
| Backend (server) | `server/` | Saves and serves data (services, projects, inquiries) | http://localhost:5000 |
| Frontend (website) | `client/` | The website and admin panel you see in the browser | http://localhost:5173 |

---

## Part 1: What you need (requirements)

Install these once.

### 1. Node.js (required)
- Download the **LTS** version from https://nodejs.org (version 22 or newer).
- Install it with the default options.
- To check that it worked, open a terminal and run:
  ```
  node --version
  npm --version
  ```
  Both should print a version number.

### 2. MongoDB database (required)
The website stores its data in MongoDB. Choose **one** option:

**Option A: MongoDB Atlas (free, online, recommended)**
1. Sign up at https://www.mongodb.com/cloud/atlas.
2. Create a free cluster.
3. Under **Database Access**, create a database user with a username and password.
4. Under **Network Access**, add your IP address. Choose "Allow access from anywhere" only if needed.
5. Click **Connect → Drivers** and copy the connection string. It looks like this:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/autocon_solutions
   ```

**Option B: MongoDB on your computer**
1. Download **MongoDB Community Server** from https://www.mongodb.com/try/download/community.
2. Install it and choose "Run as a Windows service".
3. Your connection string will be:
   ```
   mongodb://127.0.0.1:27017/autocon_solutions
   ```

### 3. Git (optional)
Git is only needed to download the project from GitHub or to upload changes. Get it from https://git-scm.com.

### 4. A code editor (optional)
For example, **VS Code** from https://code.visualstudio.com.

---

## Part 2: Get the project

If you don't already have the project folder, download it:

```
git clone https://github.com/maurya-shivani/Autocon-solution.git
cd Autocon-solution
```

Alternatively, on GitHub click **Code → Download ZIP** and unzip it.

---

## Part 3: Set up the backend (server)

Open a terminal in the project folder and run:

```
cd server
npm install
```

### Create the settings file (`.env`)
The server reads its passwords and settings from a file called `.env`. That file is never uploaded to GitHub, so you must create it:

- **Windows:** `copy .env.example .env`
- **Mac/Linux:** `cp .env.example .env`

Open `server/.env` in your editor and fill in these values:

| Setting | What to put |
|---------|-------------|
| `PORT` | Leave as `5000` |
| `MONGO_URI` | Your MongoDB connection string from Part 1 |
| `JWT_SECRET` | Any long random text, used to keep admin logins secure |
| `ADMIN_EMAIL` | The email address you will use to log in to the admin panel |
| `ADMIN_PASSWORD` | A strong password for the admin panel |

**Optional settings:**
- `SMTP_...` lines send an email whenever someone fills in the contact form.
- `FAST2SMS_...` or `TWILIO_...` lines send an SMS alert.

Leave these blank if you don't need them. The forms still work, and inquiries are still saved. The comments inside `.env` explain how to fill them in.

> To generate a random `JWT_SECRET`, run:
> ```
> node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
> ```

### Load the starting content (first time only)
```
npm run seed
```
This adds the default services and projects to the database. It is safe to run again: it won't delete anything you add in the admin panel.

### Start the server
```
npm run dev
```
You should see a line like `[db] connected to ...`. **Keep this terminal open.**

To check that the server is working, open http://localhost:5000/api/health in your browser. It should show `"status": "ok"`.

---

## Part 4: Set up the frontend (website)

Open a **second** terminal in the project folder and run:

```
cd client
npm install
```

Create its settings file:

- **Windows:** `copy .env.example .env`
- **Mac/Linux:** `cp .env.example .env`

`client/.env` contains one line. Leave it as it is when running on your own computer:
```
VITE_API_URL=http://localhost:5000/api
```

Start the website:
```
npm run dev
```

---

## Part 5: Open the website

| Page | Address |
|------|---------|
| Website | http://localhost:5173 |
| Admin login | http://localhost:5173/admin/login |

Log in to the admin panel with the `ADMIN_EMAIL` and `ADMIN_PASSWORD` you set in `server/.env`.

To stop the website or server, click its terminal and press **Ctrl + C**.

---

## Starting it again later

You don't need to install anything again. Open two terminals:

**Terminal 1:**
```
cd server
npm run dev
```

**Terminal 2:**
```
cd client
npm run dev
```

Then open http://localhost:5173.

---

## Command reference

| Folder | Command | What it does |
|--------|---------|--------------|
| `server` | `npm install` | Installs server packages (first time only) |
| `server` | `npm run seed` | Loads the default services and projects |
| `server` | `npm run dev` | Starts the server and restarts it automatically when code changes |
| `server` | `npm start` | Starts the server (use this on a live server) |
| `client` | `npm install` | Installs website packages (first time only) |
| `client` | `npm run dev` | Starts the website for development |
| `client` | `npm run build` | Creates the final website files in `client/dist/` for hosting |
| `client` | `npm run preview` | Previews the built website |

---

## Common problems

| Problem | Solution |
|---------|----------|
| `'node' is not recognized` | Node.js is not installed, or the terminal was opened before installing it. Install Node.js, then close and reopen the terminal. |
| `MONGO_URI is not set` | `server/.env` is missing. Create it from `.env.example` (see Part 3). |
| `[db] connection error` | Check that `MONGO_URI` is correct. For Atlas, check the username and password, and that your IP is allowed under Network Access. For a local database, check that the MongoDB service is running. |
| Website loads but shows no services or projects | The server is not running, or `npm run seed` was not run. Check http://localhost:5000/api/health. |
| Can't log in to admin | Use exactly the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `server/.env`. Restart the server after changing them. |
| `Port 5000 is already in use` | Another program is using the port. Close it, or change `PORT` in `server/.env` and update `VITE_API_URL` in `client/.env` to match. |
| Changes to `.env` have no effect | Stop the server or website with Ctrl + C and start it again. |
