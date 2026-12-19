// Works out what is new in the website content and sends a phone alert (OneSignal web push) for each.
// On a push to main: compares the content files before and after the commit.
// On the daily schedule: sends today's devotion (devotions can be added days ahead).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SITE = "https://www.themissionofchristredeemerministry.online/";
const DIR = "tmcrem-website/content/";
const MAX = 3; // never send more than 3 alerts in one go
const { ONESIGNAL_API_KEY: KEY, EVENT, BEFORE, AFTER } = process.env;

const appId = (JSON.parse(readFileSync(DIR + "push.json", "utf8")).push?.appId || "").trim();
if (!appId || !KEY) { console.log("Phone alerts not set up yet (App ID or ONESIGNAL_API_KEY missing). Nothing sent."); process.exit(0); }

const lagosToday = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10);
const today = lagosToday();
const en = v => (v && typeof v === "object" ? v.en || v.yo || "" : v || "").toString().trim();
const read = (file, rev) => {
  try {
    const txt = rev ? execFileSync("git", ["show", `${rev}:${DIR}${file}.json`], { encoding: "utf8" }) : readFileSync(DIR + file + ".json", "utf8");
    const j = JSON.parse(txt); return j[Object.keys(j)[0]];
  } catch { return null; }
};
const list = (file, rev) => { const v = read(file, rev); return Array.isArray(v) ? v : []; };
const sig = x => JSON.stringify([en(x.title), x.date || ""]);
const fresh = file => {
  const old = new Set(list(file, BEFORE).map(sig));
  return list(file, AFTER).filter(x => en(x.title) && !old.has(sig(x)));
};
const fmtDate = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });

const alerts = [];
if (EVENT === "schedule") {
  list("devotions").filter(d => d.date === today && en(d.title)).slice(0, 1)
    .forEach(d => alerts.push({ heading: "Today's devotion", text: en(d.title), url: SITE + "#devotion" }));
} else {
  const hasBefore = BEFORE && !/^0+$/.test(BEFORE);
  if (!hasBefore && EVENT === "push") { console.log("No earlier commit to compare with. Nothing sent."); process.exit(0); }
  if (EVENT === "workflow_dispatch") { console.log("Manual run: checking setup only. Nothing sent."); process.exit(0); }
  fresh("announcements").filter(a => !a.until || a.until >= today)
    .forEach(a => alerts.push({ heading: "New announcement", text: en(a.title), url: SITE + "#home" }));
  fresh("events").filter(e => !e.date || e.date >= today)
    .forEach(e => alerts.push({ heading: "New event" + (e.date ? " · " + fmtDate(e.date) : ""), text: en(e.title), url: SITE + "#events" }));
  fresh("sermons")
    .forEach(s => alerts.push({ heading: "New sermon", text: en(s.title), url: SITE + "#sermons" }));
  // A devotion added for today goes out now (after the 6am run); ones for later days go out on their morning.
  const lagosHour = new Date(Date.now() + 3600e3).getUTCHours();
  fresh("devotions").filter(d => d.date === today && lagosHour >= 6)
    .forEach(d => alerts.push({ heading: "Today's devotion", text: en(d.title), url: SITE + "#devotion" }));
  const g = read("gallery", AFTER), gb = read("gallery", BEFORE);
  const newPhotos = (g?.photos || []).length - (gb?.photos || []).length;
  if (newPhotos > 0) alerts.push({ heading: "New photos", text: `${newPhotos} new photo${newPhotos > 1 ? "s" : ""} in the church gallery`, url: SITE + "#gallery" });
}

if (!alerts.length) { console.log("Nothing new to announce."); process.exit(0); }
let failed = 0;
for (const a of alerts.slice(0, MAX)) {
  const res = await fetch("https://api.onesignal.com/notifications?c=push", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Key ${KEY}` },
    body: JSON.stringify({
      app_id: appId,
      target_channel: "push",
      included_segments: ["Total Subscriptions"],
      headings: { en: `TMCREM: ${a.heading}` },
      contents: { en: a.text.slice(0, 180) },
      url: a.url,
      chrome_web_icon: SITE + "images/logo-192.png",
    }),
  });
  const body = await res.text();
  console.log(`${res.status} ${a.heading}: ${a.text} -> ${body.slice(0, 300)}`);
  if (!res.ok) failed++;
}
if (alerts.length > MAX) console.log(`${alerts.length - MAX} more new item(s) not sent, to avoid too many alerts at once.`);
process.exit(failed ? 1 : 0);
