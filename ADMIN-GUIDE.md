# TMCREM admin page guide

The admin page is at **https://tmcrem-website-tmcrem-website.vercel.app/admin**.
Every Save updates the live website automatically, usually within one or two minutes.

## Who can sign in
- **Super admin (Adejare Delight), the only admin.** Adejare signs in with the **TMCREM** GitHub account, which owns the website. This gives full control: editing every page, the one-time setup below, and adding or removing other people later if ever needed.
- The pastor has no role on the admin page.
- Adejare should keep the TMCREM account password safe and turn on two-step sign-in (GitHub > Settings > Password and authentication).

## One-time setup (done once by Adejare, signed in as TMCREM)
1. **Create the sign-in app on GitHub.** Signed in as TMCREM, open GitHub > Settings > Developer settings > OAuth Apps > **New OAuth App**:
   - Application name: `TMCREM admin`
   - Homepage URL: `https://tmcrem-website-tmcrem-website.vercel.app`
   - Authorization callback URL: `https://tmcrem-website-tmcrem-website.vercel.app/api/callback`
   - Press **Register application**, then **Generate a new client secret**.
2. **Give the two codes to Vercel.** In Vercel, open the project > Settings > Environment Variables and add:
   - `GITHUB_CLIENT_ID` = the Client ID from step 1
   - `GITHUB_CLIENT_SECRET` = the client secret from step 1 (keep it private; do not send it to anyone)
   Then go to Deployments and **Redeploy** the latest one.
3. **Optional, only if another helper is ever needed.** Signed in as TMCREM, open the `tmcrem-website` repository > Settings > Collaborators > **Add people**, enter their GitHub username, and send the invitation. Remove them from the same page. Today nobody else needs adding.

## Using the admin page
1. Open `/admin` and press **Sign In with GitHub**.
2. Choose a section: Service times, Church details, Announcements, Events, Sermons, Live stream, About and photos, Departments, Plan a visit, Giving.
3. Change the details and press **Save**.
- Times are 24-hour Ibadan time: `06:00` is 6am and `23:00` is 11pm.
- Text marked **Demo text** shows a "to be edited by the church" badge on the website. Untick it once the church approves the wording.
- Yoruba boxes are optional. If left empty, the English text shows.
- Photos: use the image fields under **About, beliefs and photos**.
- During a live service, tick **We are live now** in Live stream, and untick it afterwards.
