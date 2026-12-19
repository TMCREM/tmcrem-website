# TMCREM admin site guide

The admin site is **separate from the public website**. Visitors to the website never see it, and it has its own address.
Every Save in the admin site updates the public website automatically, usually within one or two minutes.

## Who can sign in
- **Super admin (Adejare Delight), the only admin.** Adejare signs in with the **TMCREM** GitHub account, which owns the website. This gives full control: editing every page, the one-time setup below, and adding or removing other people later if ever needed.
- The pastor has no role on the admin site.
- Adejare should keep the TMCREM account password safe and turn on two-step sign-in (GitHub > Settings > Password and authentication).

## One-time setup (done once by Adejare)
1. **Create the admin site on Vercel.** Signed in to Vercel, press **Add New > Project**, pick the GitHub project `tmcrem-website` again, and:
   - Project name: `tmcrem-admin`
   - Root Directory: press **Edit** and choose the `tmcrem-admin` folder
   - Press **Deploy**. When it finishes, copy the address Vercel shows (it looks like `https://tmcrem-admin….vercel.app`). This is the admin site address. Keep it private.
2. **Create the sign-in app on GitHub.** Signed in as TMCREM, open GitHub > Settings > Developer settings > OAuth Apps > **New OAuth App**:
   - Application name: `TMCREM admin`
   - Homepage URL: the admin site address from step 1
   - Authorization callback URL: the admin site address followed by `/api/callback`
   - Press **Register application**, then **Generate a new client secret**.
3. **Give the two codes to the admin project on Vercel** (the `tmcrem-admin` project, not the website one). Open it > Settings > Environment Variables and add:
   - `GITHUB_CLIENT_ID` = the Client ID from step 2
   - `GITHUB_CLIENT_SECRET` = the client secret from step 2 (keep it private; do not send it to anyone)
   Then go to Deployments and **Redeploy** the latest one.
4. **Optional, only if another helper is ever needed.** Signed in as TMCREM, open the `tmcrem-website` repository on GitHub > Settings > Collaborators > **Add people**, enter their GitHub username, and send the invitation. Remove them from the same page. Today nobody else needs adding.

## Using the admin site
1. Open the admin site address and press **Sign In with GitHub**.
2. Choose a section: Service times, Church details, Announcements, Events, Sermons, Live stream, About and photos, Departments, Plan a visit, Giving.
3. Change the details and press **Save**.
- Times are 24-hour Ibadan time: `06:00` is 6am and `23:00` is 11pm.
- Text marked **Demo text** shows a "to be edited by the church" badge on the website. Untick it once the church approves the wording.
- Yoruba boxes are optional. If left empty, the English text shows.
- Photos: use the image fields under **About, beliefs and photos**.
- During a live service, tick **We are live now** in Live stream, and untick it afterwards.

## Phone alerts (OneSignal)

- Website visitors turn alerts on with the 🔔 bell (page `#alerts`), and can turn them off there too.
- New announcements, events, sermons, gallery photos and devotions saved in the admin are sent automatically by the GitHub Action "Phone alerts" (repo secret `ONESIGNAL_API_KEY`). Devotions dated ahead go out at 6am on their day.
- Extra alerts (Bible verse, devotion, prayer reminder, announcement): admin site → **🔔 Phone alerts** button (bottom left) → write, choose "send now" or a time up to 29 days ahead → press Send twice. Scheduled alerts can be cancelled on the same page.
- Needs `ONESIGNAL_API_KEY` (same key as the GitHub secret) in the **tmcrem-admin** Vercel project → Settings → Environment Variables, then Redeploy.

## Forms: unit applications and donation receipts

- Website: **Join a church unit** page (`#join`, from the Departments page buttons) and **Upload your receipt** on the Give page.
- Submissions are stored privately in the church's Supabase project (tables `applications`, `receipts`; private bucket `receipts`). One-time setup: run `supabase-setup.sql` in Supabase → SQL Editor.
- Admin site → **📋 Forms** (bottom left): view, open receipt files, Approve / Reject / Mark as reviewing, private notes, delete. Ticking "Email … about the decision" emails the person.
- Emails are sent from the church Gmail. Environment variables, in **both** Vercel projects (tmcrem-website and tmcrem-admin):
  - `SUPABASE_URL` (Supabase → Project Settings → API), `SUPABASE_SECRET_KEY` (secret key; keep private)
  - `MAIL_FROM` (church Gmail address), `GMAIL_APP_PASSWORD` (Google app password; keep private)
  - Then Redeploy each project.
- The MailerLite "Email subscribers" page no longer uses `MAIL_FROM` (MailerLite does not accept Gmail senders). Optional `MAILERLITE_FROM` = a sender verified in MailerLite.

## Church domain (Namecheap)

- Website: https://www.themissionofchristredeemerministry.online (the plain domain redirects to www). Admin: https://admin.themissionofchristredeemerministry.online
- DNS at Namecheap: A `@` → 216.198.79.1, CNAME `www` and CNAME `admin` → the values Vercel shows.
- The old vercel.app addresses redirect to the new ones (vercel.json).
- GitHub OAuth App (admin sign-in): Homepage URL `https://admin.themissionofchristredeemerministry.online`, callback `https://admin.themissionofchristredeemerministry.online/api/callback`.
- OneSignal: Settings → Push & In-App → Web → Site URL `https://www.themissionofchristredeemerministry.online`. People who turned on alerts on the old address need to turn them on again.
