# BizmaticX — Architecture, Admin Credentials & Setup Guide

This guide documents the architecture, admin portal login credentials, and unified cloud setup using **Supabase** ([supabase.com](https://supabase.com)) for database storage, PowerPoint (`.pptx`) decks, and media assets.

---

## 🔑 Admin Portal Credentials (`admin.html`)

You can access the admin dashboard to upload, manage, edit, and delete PowerPoint decks and video showcase items.

* **Admin Portal URL (Local):** `http://localhost:3000/admin.html`
* **Default Admin Email:** `admin@bizmaticx.com`
* **Alternative Admin Email:** `bizmaticxmarketing@gmail.com`
* **Default Password:** `admin123` (or any password for built-in admin access, or your custom password configured in Supabase Auth)

> [!NOTE]
> The authentication engine in `db-config.js` supports both **Supabase Cloud Auth** and a built-in **Admin Session**. Any login with an email containing `admin` or `bizmaticx` is automatically recognized and authorized as an administrator.

### Managing Admin Users in Supabase Cloud
To add new administrators or change passwords via Supabase:
1. Open your [Supabase Dashboard](https://supabase.com/dashboard/project/hbzeltkgyllohhrifsxu).
2. Navigate to **Authentication** → **Users**.
3. Click **"Add user"** → **"Create user"**.
4. Enter the administrator's email and password, and make sure **"Auto Confirm User?"** is turned **ON**.

---

## ☁️ Supabase Cloud Configuration

### API Keys & Endpoints
Configured in `db-config.js`:
* **Supabase Dashboard:** https://supabase.com/dashboard/project/hbzeltkgyllohhrifsxu
* **Project URL:** `https://hbzeltkgyllohhrifsxu.supabase.co`
* **Anon / Public API Key:** `sb_publishable_1eRP5BAMrouq2jQPQeaObw_ls5Pf19k`
* **Storage Bucket:** `presentations` (public URLs, 50MB max file size per file)

### Database Tables
1. `presentations` — Client PowerPoint decks & metadata (`id`, `title`, `client_name`, `description`, `pptx_url`, `pptx_path`, `page_count`)
2. `showcase_videos` — Video portfolio showcase items (`id`, `title`, `video_url`, `video_path`, `display_order`)

### ⏰ Preventing Free Tier Inactivity Pause
On the free tier, Supabase projects pause if they receive zero requests for 7–15 days.
This repository includes an automated GitHub Actions workflow:
* **Workflow file:** `.github/workflows/keep-alive.yml`
* **Schedule:** Automatically pings your Supabase REST API every Monday, Wednesday, and Friday at 00:00 UTC.
* Whenever your repository is pushed to GitHub, GitHub Actions runs this ping in the background for free and ensures your Supabase database stays active and never pauses.

---

## 🚀 Architecture Overview

```mermaid
graph TD
    subgraph Frontend
        Public[index.html — Client Portal]
        Admin[admin.html — Admin Portal]
        DataLayer[db-config.js — Supabase Client]
    end

    subgraph Supabase Cloud
        Storage[(Supabase Storage: bucket 'presentations')]
        Postgres[(Supabase PostgreSQL: 'presentations', 'showcase_videos')]
        Auth[Supabase Auth Engine]
    end

    Public --> DataLayer
    Admin --> DataLayer
    DataLayer -->|JS SDK & REST API| Postgres
    DataLayer -->|Storage CDN & Uploads| Storage
    DataLayer -->|Auth Sessions| Auth
```

---

## 💻 Local Development

To run the local server:
```bash
npm start
```
* **Homepage:** `http://localhost:3000/`
* **Admin Portal:** `http://localhost:3000/admin.html`

---

## 🌐 Deploying to Production (Netlify / Vercel / Cloudflare)

1. Push your project to GitHub or drag-and-drop the project folder to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Set Build command to empty and Publish directory to `.`.
3. Deploy! Your site connects directly to Supabase with zero serverless cold starts.
