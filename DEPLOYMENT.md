# Deployment Guide

This guide covers how to deploy the Student Management System (Node.js/Express backend + Next.js frontend + MySQL database).

## Option 1: Deploying on a VPS (Ubuntu/Debian)

This applies to AWS EC2, DigitalOcean, Linode, or any standard Linux server.

### Step 1: Initial Server Setup
Connect to your server via SSH:
```bash
ssh root@your_server_ip
```
Update your system packages and install necessary software:
```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install Git and Nginx
sudo apt install git nginx -y

# Install Node.js (Using NodeSource for latest LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install nodejs -y

# Install PM2 globally
sudo npm install -g pm2

# Install MySQL Server
sudo apt install mysql-server -y
```

### Step 2: Set up the MySQL Database
```bash
sudo mysql
```
Inside the MySQL prompt:
```sql
CREATE DATABASE student_db;
CREATE USER 'student_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON student_db.* TO 'student_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Step 3: Clone Your Repository
```bash
cd /var/www
sudo mkdir student_management_system
sudo chown -R $USER:$USER student_management_system
cd student_management_system

git clone https://github.com/krvdias/Student_Management_System.git .
```

### Step 4: Deploy the Backend
```bash
cd backend
npm install
```
Create a `.env` file:
```bash
nano .env
```
Add your variables:
```env
PORT=5000
DB_HOST=localhost
DB_USER=student_user
DB_PASSWORD=secure_password
DB_NAME=student_db
DB_DIALECT=mysql
JWT_SECRET=your_super_secret_key
```
Sync DB and start backend:
```bash
node sync_db.js
pm2 start src/index.js --name "student-backend"
```

### Step 5: Deploy the Frontend (Next.js)
```bash
cd ../frontend
npm install
```
Create a `.env` file:
```bash
nano .env
```
Add Next.js variables:
```env
NEXT_PUBLIC_API_URL=http://your_domain_or_ip/api
```
Build and start:
```bash
npm run build
pm2 start npm --name "student-frontend" -- start
```

### Step 6: Save PM2 Processes
```bash
pm2 save
pm2 startup
```

### Step 7: Configure Nginx (Reverse Proxy)
```bash
sudo nano /etc/nginx/sites-available/student_system
```
Paste configuration:
```nginx
server {
    listen 80;
    server_name your_domain_or_ip;

    # Route /api to the Express Backend
    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Route all other traffic to the Next.js Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
Enable site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/student_system /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## Option 2: Deploying on Hostinger

Hostinger provides VPS hosting as well as specialized Web/Cloud hosting. For a full-stack Next.js and Node.js app, you have two paths on Hostinger:

1. **Hostinger VPS**: If you purchase a VPS plan, the steps are **exactly the same as Option 1** above. You just get the IP address and root password from the Hostinger dashboard and connect via SSH.
2. **Hostinger Premium/Business Web Hosting (Shared/Cloud)**: Shared hosting does not typically support long-running Node.js processes natively via terminal, but Hostinger supports Node.js applications on some plans via cPanel/hPanel. However, deploying a full-stack app on shared hosting is much more complex and limited.

If you are using **Hostinger VPS (Recommended for Next.js + Express apps)**:
- Follow the VPS Guide (Option 1). It applies 100% to Hostinger VPS.

If you are using **Hostinger Web Hosting (Shared / hPanel)**, it is generally NOT recommended for Next.js SSR apps, but if you must:
1. **Database**: Use Hostinger's "Databases -> MySQL Databases" tool to create a database and user. Update your backend `.env` accordingly.
2. **Backend (Node.js)**: 
   - Go to "Advanced -> Node.js" in hPanel.
   - Create a new Node.js application, pointing to your `backend/src/index.js` file.
   - Upload your backend files via File Manager.
   - Run npm install via the Hostinger Node.js interface.
3. **Frontend (Next.js)**: 
   - Next.js requires a Node.js server. If your shared plan only allows one Node.js app, you might have to export Next.js as a static site (`output: 'export'` in next.config.js) and host it as static HTML/JS files in the `public_html` folder. 
   - *Note: Static export disables Next.js server-side rendering (SSR).*

**Summary:** For a seamless experience, buy a **Hostinger VPS** plan and follow Option 1.
