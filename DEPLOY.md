# Vercel par Deploy karne ki Guide

Is guide se aap Autocon Solutions website aur admin panel ko Vercel par live kar sakte hain.

## Approach: 2 alag Vercel projects, 1 GitHub repo

Aapka project ek hi repository (monorepo) mein hai: `client/` (React website) aur `server/` (Express API). Dono ko **ek hi GitHub repo se 2 alag Vercel projects** banakar deploy karenge:

| Vercel project | Root Directory | Kya hai | Example address |
|---|---|---|---|
| Backend | `server` | Express API (serverless function) | `https://autocon-api.vercel.app` |
| Frontend | `client` | React website + admin panel | `https://autocon-solution.vercel.app` |

**Kyun alag?** Dono ki settings alag hain (build command, environment variables). Alag rakhne se ek ko update karne par dusra disturb nahi hota.

> **Zaroori:** Vercel ka free **Hobby** plan sirf personal (non-commercial) use ke liye hai. Business website ke liye Vercel ki terms ke hisaab se **Pro** plan lena hoga.

---

## Project mein pehle se kiye gaye changes

Yeh changes code mein ho chuke hain. Aapko kuch karna nahi hai, sirf samajhne ke liye:

| File | Change |
|---|---|
| `server/api/index.js` | Vercel ka entry point. Express app ko export karta hai. |
| `server/vercel.json` | Saari requests ko `api/index.js` par bhejta hai. |
| `server/server.js` | `app.listen` sirf local par chalta hai. Har API request se pehle database connect hota hai. CORS sirf `CLIENT_URL` wali website ko allow karta hai. |
| `server/config/db.js` | Ek hi database connection baar-baar use hota hai (serverless ke liye zaroori). |
| `server/routes/uploads.js` | Vercel par images **Vercel Blob** mein save hoti hain (Vercel ki disk read-only hai). Local par pehle jaisa `uploads/` folder. Max size 4 MB. |
| `server/routes/inquiries.js` | Vercel par email/SMS alert reply se pehle bheja jaata hai, warna Vercel use beech mein rok deta. |
| `client/vercel.json` | `/services`, `/admin/login` jaise pages refresh karne par 404 nahi aayega. |

Frontend pehle se `VITE_API_URL` environment variable use karta hai (`client/src/lib/api.js`). Isliye koi localhost URL hardcoded nahi hai, sirf Vercel par variable set karna hai.

---

## Step 1: MongoDB Atlas taiyaar karein

Vercel par aapke computer wala local MongoDB kaam nahi karega. **MongoDB Atlas** (online) chahiye.

1. https://cloud.mongodb.com par login karein.
2. Left menu mein **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`) → **Confirm**.
   Vercel ke servers ka IP fix nahi hota, isliye yeh zaroori hai. Aapka database username/password phir bhi protect karta hai.
3. **Database** → **Connect** → **Drivers** se connection string copy karein. Usme `<password>` ki jagah apna database password daalein, aur `.net/` ke baad database ka naam `autocon_solutions` likhein:
   ```
   mongodb+srv://USERNAME:PASSWORD@cluster0.xxxxx.mongodb.net/autocon_solutions
   ```
4. Agar Atlas database khaali hai, toh apne computer par `server/.env` mein yahi `MONGO_URI` daal kar ek baar chalayein:
   ```
   cd server
   npm run seed
   ```

---

## Step 2: Backend deploy karein

1. https://vercel.com par **Continue with GitHub** se login karein.
2. **Add New… → Project** → `Autocon-solution` repo ke saamne **Import**.
3. Settings:
   - **Project Name:** `autocon-api` (ya koi bhi naam)
   - **Root Directory:** **Edit** → `server` select karein
   - **Framework Preset:** `Other`
   - Build/Output settings ko chhod dein
4. **Environment Variables** kholein aur yeh add karein:

   | Name | Value |
   |---|---|
   | `MONGO_URI` | Step 1 wala Atlas connection string |
   | `JWT_SECRET` | Lamba random text (neeche command dekhein) |
   | `ADMIN_EMAIL` | Admin login ka email |
   | `ADMIN_PASSWORD` | Strong admin password (`admin123` nahi) |

   Random `JWT_SECRET` banane ke liye:
   ```
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
5. **Deploy** dabayein.
6. Deploy hone ke baad backend ka address copy karein (jaise `https://autocon-api.vercel.app`). Browser mein kholein:
   ```
   https://autocon-api.vercel.app/api/health
   ```
   `"status":"ok"` dikhna chahiye.

## Step 3: Image upload ke liye Blob storage jodein

1. Vercel par backend project kholein → **Storage** tab → **Create Database** → **Blob**.
2. Naam dein (jaise `autocon-images`). Access **Public** rakhein (website visitors ko images dikhni chahiye).
3. **Create**. Puchhe toh project `autocon-api` aur saare environments (Production, Preview, Development) select karke **Connect** karein.
   Isse `BLOB_READ_WRITE_TOKEN` variable apne aap add ho jaata hai.
4. **Deployments** tab → latest deployment ke **⋯** → **Redeploy**.

## Step 4: Frontend deploy karein

1. Vercel par phir se **Add New… → Project** → wahi `Autocon-solution` repo **Import** karein.
2. Settings:
   - **Project Name:** `autocon-solution` (yahi website ka address banega)
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite` (apne aap aa jaana chahiye)
3. **Environment Variables:**

   | Name | Value |
   |---|---|
   | `VITE_API_URL` | Backend address + `/api`, jaise `https://autocon-api.vercel.app/api` |

   Aakhir mein `/` mat lagayein.
4. **Deploy**. Website ka address copy karein (jaise `https://autocon-solution.vercel.app`).

## Step 5: Backend mein website ka address daalein (CORS)

Backend sirf aapki website ki requests accept kare, iske liye:

1. Backend project (`autocon-api`) → **Settings → Environment Variables** → add karein:

   | Name | Value |
   |---|---|
   | `CLIENT_URL` | Website ka address, jaise `https://autocon-solution.vercel.app` |

   Aakhir mein `/` mat lagayein. Baad mein apna domain jodein toh comma se add karein:
   `https://autocon-solution.vercel.app,https://www.autoconsolutions.in`
2. **Deployments → ⋯ → Redeploy**.

## Step 6: Check karein

- Website kholein. Services aur projects dikhne chahiye.
- `/services` page par browser refresh karein. 404 nahi aana chahiye.
- Contact form bhejein. Inquiry admin panel mein dikhni chahiye.
- `/admin/login` par login karein aur ek image upload karke dekhein.

---

## Saare Environment Variables

**Backend (`server`) project:**

| Variable | Zaroori? | Kya hai |
|---|---|---|
| `MONGO_URI` | Haan | MongoDB Atlas connection string |
| `JWT_SECRET` | Haan | Admin login ko secure rakhne ke liye random text |
| `ADMIN_EMAIL` | Haan | Admin panel login email |
| `ADMIN_PASSWORD` | Haan | Admin panel login password |
| `CLIENT_URL` | Haan | Website ka address (CORS ke liye) |
| `BLOB_READ_WRITE_TOKEN` | Haan | Blob storage jodne par apne aap aata hai (Step 3) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `NOTIFY_EMAIL` | Nahi | Nayi inquiry par email alert |
| `NOTIFY_SMS_PHONE`, `FAST2SMS_API_KEY`, `FAST2SMS_ROUTE` | Nahi | SMS alert (Fast2SMS) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Nahi | SMS alert (Twilio) |
| `DB_NAME` | Nahi | Sirf tab jab `MONGO_URI` mein database ka naam na ho |

`PORT` Vercel par **mat** daalein; Vercel khud sambhalta hai. Har variable ka matlab `server/.env.example` mein bhi likha hai.

**Frontend (`client`) project:**

| Variable | Zaroori? | Kya hai |
|---|---|---|
| `VITE_API_URL` | Haan | Backend address + `/api` |

---

## Code update karne par

GitHub par push karte hi Vercel dono projects ko **apne aap** dobara deploy kar deta hai. Kuch extra karne ki zaroorat nahi.

**Environment variable badalne par** us project ko **Redeploy** zaroor karein. `VITE_API_URL` website build ke time hi andar jaata hai, isliye uske liye redeploy zaroori hai.

---

## Common problems

| Problem | Solution |
|---|---|
| Website par "Cannot reach the server" | Frontend ka `VITE_API_URL` galat hai, ya badalne ke baad redeploy nahi kiya. |
| Browser console mein **CORS** error | Backend ka `CLIENT_URL` website ke address se bilkul match nahi karta (`https`, `www`, aakhir mein `/`). Theek karke backend redeploy karein. |
| API se "Database is not reachable" (503) | Atlas mein Network Access `0.0.0.0/0` nahi hai, ya `MONGO_URI` / password galat hai. |
| Image upload fail | Blob storage backend project se connect nahi hai (Step 3), ya store Public nahi hai. Connect karke redeploy karein. Image 4 MB se chhoti honi chahiye. |
| Pehle local computer par upload ki gayi image online nahi dikhti | Woh images aapke computer ke `uploads/` folder mein hain. Admin panel mein woh images dobara upload karein. |
| Page refresh par 404 | `client/vercel.json` GitHub par hona chahiye, aur Root Directory `client` honi chahiye. |
| Admin login nahi hota | Vercel par `ADMIN_EMAIL` / `ADMIN_PASSWORD` check karein aur redeploy karein. |
| Error ki details dekhni hain | Vercel → backend project → **Logs** tab. |
