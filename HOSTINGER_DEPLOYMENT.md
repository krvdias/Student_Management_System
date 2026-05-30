# Hostinger Deployment Guide

This guide covers how to deploy the Student Management System (Node.js/Express backend + Next.js frontend + MySQL) specifically on **Hostinger**.

Hostinger provides two main types of hosting. How you deploy depends entirely on which plan you purchase.

---

## Path 1: Hostinger VPS (Highly Recommended)

If you buy a Hostinger **VPS plan** (Virtual Private Server), the process is exactly the same as the standard Ubuntu guide in `DEPLOYMENT.md`.

1. Buy a VPS plan from Hostinger.
2. Go to the Hostinger Dashboard -> **VPS** -> Choose **Ubuntu** as your Operating System.
3. Hostinger will give you an **IP address** and a **Root Password**.
4. Open your terminal and SSH into it:
   ```bash
   ssh root@your_hostinger_ip
   ```
5. Follow **all the steps listed in `DEPLOYMENT.md` (Option 1)** exactly as written.

> ✅ This is the most reliable and recommended option for a full-stack Next.js + Express app.

---

## Path 2: Hostinger Premium/Business Web Hosting (hPanel / Shared Hosting)

If you bought standard shared web hosting, deploying a full-stack Next.js and Express app is more difficult because you don't have full terminal access (no PM2, no Nginx configuration). Follow the steps below carefully.

### Step 1: Setup the MySQL Database

1. Log in to your **Hostinger hPanel**.
2. Go to **Databases** -> **MySQL Databases**.
3. Click **Create a New Database**.
4. Enter a **Database Name** and click **Create**.
5. Scroll down to **MySQL Users**, create a new user with a strong password.
6. Under **Add User to Database**, link your new user to the database you just created, granting **All Privileges**.
7. Save the database name, username, password, and the **MySQL Host** (usually `localhost` or a hostname provided by Hostinger).
8. To import your existing schema/tables:
   - Go to **Databases** -> **phpMyAdmin**.
   - Select your database and use the **Import** tab to upload your SQL dump file.

---

### Step 2: Deploy the Backend (Express/Node.js)

1. In hPanel, go to **Advanced** -> **Node.js**.
2. Click **Create Application**.
   - **Node.js Version**: Choose the latest LTS version (e.g., 20.x).
   - **Application Mode**: `Production`.
   - **Application Root**: The folder where your backend files will live (e.g., `backend`).
   - **Application URL**: Create a subdomain like `api.yourdomain.com`.
   - **Application Startup File**: `src/index.js`.
3. Click **Create**.
4. Go to **File Manager** in hPanel and navigate to the application root folder you set above.
5. Upload all files from your local `backend` folder **(do NOT upload the `node_modules` folder)**.
6. Inside the uploaded folder, create a new `.env` file via File Manager and add your credentials:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=your_hostinger_db_user
   DB_PASSWORD=your_db_password
   DB_NAME=your_db_name
   DB_DIALECT=mysql
   JWT_SECRET=your_super_secret_jwt_key
   MAIL_USER=your_email@example.com
   MAIL_PASS=your_email_password
   ```
7. Go back to the **Node.js** application page in hPanel.
8. Click **Stop** to stop the app, then click **NPM Install** to install dependencies.
9. Click **Start** to launch the backend.

> ✅ Your backend API should now be running at `https://api.yourdomain.com`.

---

### Step 3: Deploy the Frontend (Next.js as Static Export)

Shared hosting typically allows only one Node.js application. Because Next.js needs a Node.js server to run SSR (Server Side Rendering), you need to **export it as a static HTML site** to host it on shared hosting.

#### 3a. Configure Next.js for Static Export (on your local machine)

1. Open `frontend/next.config.ts` and add `output: 'export'`:
   ```typescript
   const nextConfig = {
     output: 'export',
     // ... any other existing config
   };
   export default nextConfig;
   ```

#### 3b. Update Environment Variables (on your local machine)

1. Open `frontend/.env` and set your API URL to point to your live backend subdomain:
   ```env
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com
   ```

#### 3c. Build the Static Site (on your local machine)

1. Open your terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   npm run build
   ```
2. After the build completes, a folder called **`out`** will be created inside the `frontend` directory. This contains your static website.

#### 3d. Upload to Hostinger

1. Go to Hostinger **File Manager**.
2. Navigate to the **`public_html`** folder (this is your website's root).
3. Delete any existing placeholder files (like `index.html`).
4. Upload **all files and folders from inside the `out` folder** into `public_html`.

> ✅ Your frontend should now be live at `https://yourdomain.com`.

---

## ⚠️ Important Limitations of Shared Hosting (Path 2)

| Feature | VPS (Path 1) | Shared Hosting (Path 2) |
|---|---|---|
| PM2 Process Manager | ✅ Supported | ❌ Not Available |
| Custom Nginx Config | ✅ Supported | ❌ Not Available |
| Next.js SSR (Server Side Rendering) | ✅ Full Support | ⚠️ Static Export Only |
| Full Terminal/SSH Access | ✅ Full | ⚠️ Limited |
| Background Tasks / Cron Jobs | ✅ Easy | ⚠️ Limited via hPanel |
| Cost | Higher | Lower |

> **Recommendation:** For a production-grade, full-featured deployment of a Next.js + Express app, always choose **Hostinger VPS** over shared hosting.

---

## Useful References

- [Hostinger VPS Knowledge Base](https://support.hostinger.com/en/articles/1583230-what-is-a-vps)
- [Hostinger Node.js Hosting Guide](https://support.hostinger.com/en/articles/4455931-how-to-set-up-a-node-js-application)
- [Next.js Static Export Docs](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
