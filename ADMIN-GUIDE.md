# TMCREM admin site guide

The admin site is **separate from the public website**. Visitors to the website never see it, and it has its own address.
Every Save in the admin site updates the public website automatically, usually within one or two minutes.

## Who can sign in
- **Super admin (Adejare Delight), the only admin.** Adejare signs in with their **Gmail**. Only Gmail addresses listed in the admin site's `ADMIN_EMAILS` setting on Vercel can get in; everyone else is turned away.
- The pastor has no role on the admin site.
- The **TMCREM** GitHub and Vercel accounts own the website. Keep their passwords safe and turn on two-step sign-in.

## One-time setup
1. **Admin site on Vercel** (done): project `tmcrem-admin`, Root Directory `tmcrem-admin`, address https://tmcrem-admin.vercel.app
2. **Google sign-in.** At https://console.cloud.google.com (signed in with a church Gmail):
   - Create a project called `TMCREM admin`.
   - Open **Google Auth Platform** and press **Get started**. App name `TMCREM admin`, your Gmail as support email, Audience **External**, your Gmail as contact email, agree, **Create**.
   - Open **Audience** > **Test users** > **Add users**, and add Adejare's Gmail.
   - Open **Clients** > **Create client**. Type **Web application**, name `TMCREM admin`. Under **Authorized redirect URIs** add `https://tmcrem-admin.vercel.app/api/callback`. Press **Create** and keep the Client ID and Client secret.
3. **Editing key on GitHub.** Signed in as TMCREM, open https://github.com/settings/personal-access-tokens/new:
   - Token name `TMCREM admin site`. Expiration: **No expiration** (or the longest offered; renew it before it ends).
   - Repository access: **Only select repositories** > `tmcrem-website`.
   - Permissions > Repository permissions > **Contents: Read and write**.
   - **Generate token** and keep it.
4. **Settings on Vercel** (the `tmcrem-admin` project > Settings > Environment Variables, Production):
   - `GOOGLE_CLIENT_ID` = Client ID from step 2
   - `GOOGLE_CLIENT_SECRET` = Client secret from step 2
   - `GITHUB_TOKEN` = the token from step 3
   - `ADMIN_EMAILS` = Adejare's Gmail address (to allow more people later, separate addresses with commas)
   - Delete the old `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. Then **Redeploy**.
   Keep all of these private; never send them to anyone.
5. The old GitHub sign-in app (GitHub > Settings > Developer settings > OAuth Apps > TMCREM admin) is no longer needed and can be deleted.

To remove someone's access, take their Gmail out of `ADMIN_EMAILS` and Redeploy. If a key ever leaks, delete the token on GitHub and make a new one.

## Using the admin site
1. Open https://tmcrem-admin.vercel.app and press **Sign in with Gmail**.
2. Choose a section: Service times, Church details, Announcements, Events, Sermons, Live stream, About and photos, Departments, Plan a visit, Giving.
3. Change the details and press **Save**.
- Times are 24-hour Ibadan time: `06:00` is 6am and `23:00` is 11pm.
- Text marked **Demo text** shows a "to be edited by the church" badge on the website. Untick it once the church approves the wording.
- Yoruba boxes are optional. If left empty, the English text shows.
- Photos: use the image fields under **About, beliefs and photos**.
- During a live service, tick **We are live now** in Live stream, and untick it afterwards.
