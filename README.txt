VOWLEE STUDIO — GITHUB ROOT PACKAGE (FLAT FILES)
================================================

Every project file is directly inside this one folder. There are NO nested folders.
Upload all files from this folder to the ROOT of your GitHub repository.

PAGES
-----
index.html, services.html, process.html, demos.html, demo-wedding.html, demo-birthday.html, demo-proposal.html, demo-anniversary.html, demo-memories.html, pricing.html, contact.html, order.html, admin.html

ASSETS (SAME FOLDER)
--------------------
logo.png, wedding-anime.png

CODE
----
styles.css, app.js, order-cloud.js, admin.js, supabase-config.js

DATABASE FILES
--------------
SETUP_SUPABASE.sql, VOWLEE_SECURITY_MIGRATION.sql

SUPABASE
--------
Project: VOWLEE | URL: https://jgtaszkghbdmfwwvemzh.supabase.co | Region: ap-south-1
Private bucket: vowlee-order-photos | Admin email: massjayahari@gmail.com
The browser config contains only the public publishable key. Never add service_role keys or secrets.

ADMIN LOGIN
-----------
Admin login uses a Supabase email magic link for massjayahari@gmail.com. No password is stored in frontend code. Add the deployed /admin.html URL to Supabase Authentication > URL Configuration > Redirect URLs.

CUSTOMER ORDER FLOW
-------------------
1. Customer chooses 4 / 8 / 12 photos (₹49 / ₹99 / ₹129).
2. Enable Anonymous Sign-Ins under Supabase Authentication > Sign In / Providers.
3. A unique VWL reference code is created for each order.
4. Each photo is stored separately in the private bucket; photo metadata is stored in public.order_photos.
5. WhatsApp opens with order reference and details prefilled; customer must press Send.
6. Admin can view orders and time-limited private photo links after secure sign-in.

WHATSAPP NOTE
-------------
Automatic notifications require Meta WhatsApp Business Cloud API credentials and a secure server-side function. These are not configured.

LOCAL TEST
----------
Run `python -m http.server 8000` in this folder, then open http://localhost:8000

GITHUB PAGES
------------
Upload the CONTENTS of this folder to the repository root (not the ZIP file). In GitHub Settings > Pages choose Deploy from branch > main > /(root). Add your deployed admin.html URL to Supabase Auth Redirect URLs.

SECURITY
--------
Customer photos are private. Public visitors cannot browse them. Admin access is checked using Supabase Auth and the admin_users membership table.
