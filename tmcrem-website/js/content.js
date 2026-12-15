/*
  TMCREM website content
  ======================
  This is the ONE file church staff edit to update the website.
  - Text that has an English and a Yoruba version is written as { en: "...", yo: "..." }.
  - Leave a value as null (or a list empty: []) until the church approves the text.
    The site then shows a clearly labelled "awaiting approved content" box instead of guessing.
  - Times are always Ibadan time (West Africa Time, WAT, UTC+1). Write them as "HH:MM" (24-hour).
  - Dates are written as "YYYY-MM-DD".
  - Yoruba text in this file is a DRAFT translation and must be reviewed by a fluent speaker at the church.
*/
window.SITE = {
  church: {
    name: { en: "The Mission Of Christ Redeemer Ministry Int'l", yo: "The Mission Of Christ Redeemer Ministry Int'l" },
    short: "TMCREM",
    tagline: { en: "WORSHIP | WORD | POWER", yo: "ÌJỌSÌN | Ọ̀RỌ̀ | AGBÁRA" },
    founders: { en: "Pastor and Pastor Mrs. John Adejare Adebayo", yo: "Pásítọ̀ àti Pásítọ̀ (Ìyá) John Adejare Adebayo" },
    address: "No. 2 Najimudeen Street, behind Dewise Hotel, Odo Ona Elewe, Ibadan, Nigeria",
    landmark: { en: "Behind Dewise Hotel, Odo Ona Elewe", yo: "Lẹ́yìn Dewise Hotel, Odò Ọ̀nà Ẹlẹ́wẹ̀" },
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Dewise Hotel, Odo Ona Elewe, Ibadan, Nigeria"),
    timeZone: "Africa/Lagos"
  },

  // PENDING: the pastor's phone and WhatsApp numbers. Example format: "+234 803 000 0000"
  contact: {
    phone: "+234 803 826 4465",
    whatsapp: "2348038264465", // digits only with country code, used for the WhatsApp link
    email: null
  },

  socials: [
    { id: "youtube", label: "YouTube", handle: "@tmcrem", url: "https://youtube.com/@tmcrem?si=PQEkDDgzWGiEhBoY" },
    { id: "facebook", label: "Facebook", handle: "TMCREM", url: "https://www.facebook.com/share/1HMdZrYBW8/" },
    { id: "tiktok", label: "TikTok", handle: "TMCREM", url: "https://vm.tiktok.com/ZS9a2QYequWcW-bQHjP/" }
  ],

  live: {
    youtube: "https://youtube.com/@tmcrem?si=PQEkDDgzWGiEhBoY",
    facebook: "https://www.facebook.com/share/1HMdZrYBW8/",
    // When the church is live, set isLive: true and paste the YouTube embed link, e.g.
    // "https://www.youtube-nocookie.com/embed/VIDEO_ID". Nothing autoplays.
    isLive: false,
    embedUrl: null
  },

  giving: {
    method: "OPay",
    accountNumber: "8038264465",
    accountName: "Adebayo John Adejare",
    categories: [
      { id: "tithe", name: { en: "Tithe", yo: "Ìdámẹ́wàá" }, narration: "TITHE" },
      { id: "offering", name: { en: "Offering", yo: "Ọrẹ" }, narration: "OFFERING" },
      { id: "donation", name: { en: "Donation", yo: "Ẹ̀bùn" }, narration: "DONATION" }
    ]
  },

  // Regular services. "day" is free text so monthly patterns can be described. Times are Ibadan time (WAT).
  // PENDING: Sunday service time has not been given yet.
  services: [
    { tag: { en: "Mon", yo: "Ajé" }, name: { en: "Hour of Immunisation", yo: "Wákàtí Àjẹsára" }, day: { en: "Every Monday", yo: "Ọjọ́ Ajé gbogbo" }, start: "06:00", end: "07:00" },
    { tag: { en: "Tue", yo: "Ìṣẹ́gun" }, name: { en: "Bible Study", yo: "Ẹ̀kọ́ Bíbélì" }, day: { en: "Every Tuesday", yo: "Ọjọ́ Ìṣẹ́gun gbogbo" }, start: "17:30", end: null },
    { tag: { en: "Wed", yo: "Ọjọ́rú" }, name: { en: "Voice of God", yo: "Ohùn Ọlọ́run" }, day: { en: "Every Wednesday", yo: "Ọjọ́rú gbogbo" }, start: "07:00", end: "09:00" },
    { tag: { en: "1st–3rd", yo: "1–3" }, name: { en: "Hour of Mercy", yo: "Wákàtí Àánú" }, day: { en: "1st, 2nd and 3rd day of every month", yo: "Ọjọ́ kìíní, ìkejì àti ìkẹta oṣù kọ̀ọ̀kan" }, start: "06:00", end: "07:00" },
    // CHECK: given as "11am-2am"; shown as 11pm to 2am (overnight) until the church confirms.
    { tag: { en: "Fri", yo: "Ẹtì" }, name: { en: "Night Vigil", yo: "Àìsùn Òru" }, day: { en: "2nd and last Friday of every month", yo: "Ọjọ́ Ẹtì kejì àti èyí tó kẹ́yìn nínú oṣù" }, start: "23:00", end: "02:00" }
  ],

  // Items with demo: true are DEMO TEXT written as a starting point. The church should edit or replace them.
  about: {
    mission: { demo: true,
      en: "To raise worshippers who love God, live by His Word and walk in the power of the Holy Spirit, and to carry the message of Christ the Redeemer to Ibadan, Nigeria and the nations.",
      yo: "Láti gbé àwọn olùjọsìn dìde tí wọ́n fẹ́ràn Ọlọ́run, tí wọ́n ń gbé nípa Ọ̀rọ̀ Rẹ̀, tí wọ́n sì ń rìn nínú agbára Ẹ̀mí Mímọ́, àti láti gbé ìhìnrere Kristi Olùràpadà dé Ìbàdàn, Nàìjíríà àti gbogbo orílẹ̀-èdè." },
    beliefs: [
      { demo: true, en: "We believe the Bible is the inspired Word of God.", yo: "A gbàgbọ́ pé Bíbélì ni Ọ̀rọ̀ Ọlọ́run tí a mí sí." },
      { demo: true, en: "We believe in one God: Father, Son and Holy Spirit.", yo: "A gbàgbọ́ nínú Ọlọ́run kan: Baba, Ọmọ àti Ẹ̀mí Mímọ́." },
      { demo: true, en: "We believe salvation comes through faith in Jesus Christ, our Redeemer.", yo: "A gbàgbọ́ pé ìgbàlà wá nípa ìgbàgbọ́ nínú Jésù Kristi, Olùràpadà wa." },
      { demo: true, en: "We believe in prayer and in the power of the Holy Spirit to heal, deliver and transform lives.", yo: "A gbàgbọ́ nínú àdúrà àti agbára Ẹ̀mí Mímọ́ láti wòsàn, láti gbàlà àti láti yí ayé padà." }
    ],
    history: { demo: true,
      en: "The Mission Of Christ Redeemer Ministry Int'l was founded by Pastor and Pastor Mrs. John Adejare Adebayo with a burden for worship, the Word and the power of God. From Odo Ona Elewe, Ibadan, the ministry continues to welcome families, pray for the community and share the good news of Jesus Christ.",
      yo: "Pásítọ̀ àti Pásítọ̀ (Ìyá) John Adejare Adebayo ni ó dá The Mission Of Christ Redeemer Ministry Int'l sílẹ̀ pẹ̀lú ẹrù ìjọsìn, Ọ̀rọ̀ àti agbára Ọlọ́run. Láti Odò Ọ̀nà Ẹlẹ́wẹ̀, Ìbàdàn, iṣẹ́ ìránṣẹ́ yìí ń bá a lọ láti kí àwọn ìdílé káàbọ̀, láti gbàdúrà fún àdúgbò àti láti wàásù ìhìnrere Jésù Kristi." },
    foundersBio: { demo: true,
      en: "Pastor and Pastor Mrs. John Adejare Adebayo lead TMCREM together, serving the church family through prayer, teaching and pastoral care.",
      yo: "Pásítọ̀ àti Pásítọ̀ (Ìyá) John Adejare Adebayo jọ ń darí TMCREM, wọ́n ń sin ìdílé ìjọ nípa àdúrà, ẹ̀kọ́ àti ìtọ́jú olùṣọ́-àgùntàn." }
  },

  visit: {
    whatToExpect: null, // { en, yo }
    children: null,
    parking: null,
    accessibility: null
  },

  departments: [
    { id: "choir", name: { en: "Choir", yo: "Ẹgbẹ́ Akọrin" }, description: { demo: true, en: "Leads the congregation in worship through songs of praise, hymns and special ministrations at every service.", yo: "Ń darí ìjọ nínú ìjọsìn pẹ̀lú orin ìyìn, orin ìsìn àti ìránṣẹ́ pàtàkì ní gbogbo ìsìn." }, meets: null },
    { id: "media", name: { en: "Media", yo: "Ẹ̀ka Mídíà" }, description: { demo: true, en: "Handles sound, live streaming on YouTube and Facebook, photography and the church's social media.", yo: "Ń bójú tó ohùn, ìgbóhùnsáfẹ́fẹ́ láàyè lórí YouTube àti Facebook, àwòrán àti ìkànnì àjọlò ìjọ." }, meets: null },
    { id: "ushering", name: { en: "Ushering", yo: "Ẹgbẹ́ Olùtọ́ni" }, description: { demo: true, en: "Welcomes everyone at the door, helps people find seats and keeps services orderly.", yo: "Ń kí gbogbo ènìyàn káàbọ̀ ní ẹnu ọ̀nà, ń ran àwọn ènìyàn lọ́wọ́ láti rí ìjókòó, ó sì ń jẹ́ kí ìsìn lọ létòlétò." }, meets: null },
    { id: "hospitality", name: { en: "Hospitality", yo: "Ẹ̀ka Ìtọ́jú Àlejò" }, description: { demo: true, en: "Cares for visitors and members with a warm welcome, refreshments and follow-up after services.", yo: "Ń tọ́jú àwọn àlejò àti ọmọ ìjọ pẹ̀lú ìkíni tọ̀yàyà, ìpanu àti ìbẹ̀wò lẹ́yìn ìsìn." }, meets: null }
  ],

  // Example: { title: {en,yo}, date: "2027-01-03", start: "08:00", end: "11:00",
  //            location: "Church auditorium", description: {en,yo}, registerUrl: "https://..." }
  events: [],

  // Example: { title: "Message title", speaker: "Speaker name", series: "Series name",
  //            date: "2026-12-14", videoUrl: "https://youtu.be/...", audioUrl: null }
  sermons: [],

  // Example: { title: {en,yo}, body: {en,yo}, date: "2026-12-15", until: "2026-12-31" }
  announcements: []
};
