/* EmpowerPlus Admin — seed data. Everything here is SAMPLE data for the prototype:
   people, contacts and numbers are generated (example.org e-mails, 90000-series phones).
   Website content (materials, testimonials, key sites, helplines) is the public EmpowerPlus content. */
(function () {
  "use strict";
  var EPA = window.EPA;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var DISTRICTS = {
    "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"],
    "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"]
  };
  EPA.DISTRICTS = DISTRICTS;
  EPA.CATS = ["Legal Aid", "Mental Health", "Vocational Training", "Education", "Livelihoods", "Child Care Institutions", "NGO's and Others", "Juvenile Justice Board", "Police", "Child Welfare Committee", "Health Care", "One Stop Crisis Centre", "Sundarban", "Cottage Home", "Social Welfare", "Swadhar Greh", "Health officials"];
  var TPL = { "Legal Aid": "Legal Aid Clinic", "Mental Health": "Counselling Centre", "Vocational Training": "Skill Training Centre", "Education": "Community Learning Centre", "Livelihoods": "Livelihood Support Centre", "Child Care Institutions": "Children's Home", "NGO's and Others": "Community Organisation", "Juvenile Justice Board": "Juvenile Justice Board", "Police": "Child-Friendly Police Desk", "Child Welfare Committee": "Child Welfare Committee", "Health Care": "Health Centre", "One Stop Crisis Centre": "One Stop Centre", "Sundarban": "Sundarban Support Centre", "Cottage Home": "Cottage Home", "Social Welfare": "Social Welfare Office", "Swadhar Greh": "Swadhar Greh", "Health officials": "Block Health Office" };
  var FIRST = ["Asha", "Ravi", "Sunita", "Amit", "Pooja", "Rahul", "Anjali", "Suresh", "Kavita", "Manoj", "Priyanka", "Deepak", "Rekha", "Sanjay", "Nisha", "Arun", "Geeta", "Vikas", "Lakshmi", "Rohit", "Shabnam", "Imran", "Moumita", "Sourav", "Tanushree", "Biswajit", "Sumitra", "Birsa", "Salomi", "Joseph", "Mary", "Pradip", "Rupa", "Anil", "Champa", "Farhan", "Ishita", "Tapas", "Laxmi", "Dinesh"];
  var LAST = ["Kumari", "Singh", "Mahato", "Oraon", "Munda", "Hansda", "Tudu", "Soren", "Das", "Mondal", "Ghosh", "Roy", "Sarkar", "Biswas", "Khatun", "Ansari", "Prasad", "Gupta", "Kujur", "Toppo", "Hembrom", "Murmu", "Mukherjee", "Banerjee", "Paul", "Kisku", "Yadav", "Sinha", "Chatterjee", "Bage"];
  var ORGS = ["Gram Vikas Samiti", "Sabuj Sathi Sangha", "Nari Shakti Manch", "Bal Adhikar Kendra", "Jan Seva Trust", "Prerna Foundation", "Ujala Welfare Society", "Disha Samiti", "Asha Kiran Trust", "Navjeevan Sangathan"];
  var THEMES = ["Health", "Livelihood", "Education", "Child Protection"];
  var CDN = "https://empowerplus-cdn.s3.amazonaws.com/";
  var VID = function (n) { return CDN + "videos/Climate%20Change%20Videos/Module%20" + n + ".png"; };
  var SB = CDN + "Library/SBCC%20Materials/", PO = CDN + "IEC%20Materials/Poster%20on%20CP/Poster%20on%20";

  window.EPA_SEED = function () {
    var r = rng(20261208), pick = function (a) { return a[Math.floor(r() * a.length)]; }, int = function (a, b) { return a + Math.floor(r() * (b - a + 1)); };
    var NOW = Date.UTC(2026, 11, 8, 10), dayAgo = function (d) { return new Date(NOW - d * 864e5 - int(0, 36e5 * 10)).toISOString(); };
    var personName = function () { return pick(FIRST) + " " + pick(LAST); };
    var S = {};

    /* ---- roles & admin users ---- */
    var ids = function (groups) { var o = []; EPA.MENU.forEach(function (g) { if (groups.indexOf(g.g) > -1) g.items.forEach(function (i) { o.push(i.id); }); }); return o; };
    S.roles = [
      { id: "role-super", name: "Super Admin", desc: "Full access to every part of the admin panel, including roles and users.", locked: true, menus: [], color: "" },
      { id: "role-editor", name: "Content Editor", desc: "Updates website content: homepage, materials, events and media.", menus: ids(["site"]).concat(["an-overview", "an-content"]), color: "lilac" },
      { id: "role-reviewer", name: "Data Reviewer", desc: "Reviews and publishes submitted resources, deletion requests and feedback.", menus: ids(["data"]).concat(["an-overview"]), color: "green" },
      { id: "role-analyst", name: "Analyst", desc: "Reads and exports user and content analytics.", menus: ids(["analytics"]), color: "navy" }
    ];
    var pw = EPA.hash("demo@123");
    S.admins = [
      { id: "adm-1", name: "Ritu Verma", mobile: "9000000001", email: "ritu.verma@example.org", role: "role-super", active: true, demo: true, pw: pw, created: dayAgo(400), lastLogin: dayAgo(0) },
      { id: "adm-2", name: "Arjun Das", mobile: "9000000002", email: "arjun.das@example.org", role: "role-editor", active: true, demo: true, pw: pw, created: dayAgo(300), lastLogin: dayAgo(1) },
      { id: "adm-3", name: "Meera Soren", mobile: "9000000003", email: "meera.soren@example.org", role: "role-reviewer", active: true, demo: true, pw: pw, created: dayAgo(250), lastLogin: dayAgo(2) },
      { id: "adm-4", name: "Kabir Mondal", mobile: "9000000004", email: "kabir.mondal@example.org", role: "role-analyst", active: true, demo: true, pw: pw, created: dayAgo(120), lastLogin: dayAgo(5) },
      { id: "adm-5", name: "Sana Hembrom", mobile: "9000000005", email: "sana.hembrom@example.org", role: "role-editor", active: false, pw: pw, created: dayAgo(200), lastLogin: dayAgo(64) }
    ];

    /* ---- resource directory ---- */
    var states = Object.keys(DISTRICTS), n = 0;
    var mkRes = function (status) {
      n++; var st = r() < 0.56 ? states[0] : states[1], d = pick(DISTRICTS[st]), cat = pick(EPA.CATS), ind = r() < 0.12;
      var tr = r() < 0.55;
      return {
        id: "res-" + n, status: status, state: st, district: d, block: "Block " + int(1, 9), category: cat, entity: ind ? "Individual" : "Institutional",
        name_en: ind ? personName() + " (" + cat + ")" : TPL[cat] + ", " + d, name_hi: tr ? "" : "", name_bn: "",
        designation_en: ind ? "" : pick(["Coordinator", "Programme Officer", "Counsellor", "Chairperson", "Officer in charge"]),
        address_en: "Ward " + int(1, 30) + ", " + d + ", " + st, address_hi: "", address_bn: "",
        services_en: pick(["Free legal advice and representation for children and women.", "Counselling and psychosocial support for children and families.", "Skill training and placement support for young people.", "Shelter and care for children in need of care and protection.", "Health check-ups, referrals and adolescent health services.", "Case management, family tracing and rehabilitation support."]), services_hi: "", services_bn: "",
        phone: "+91 90000 " + String(10000 + n).slice(-5), email: "contact" + n + "@example.org", website: r() < 0.5 ? "https://example.org/r" + n : "",
        lat: +(st === "Jharkhand" ? 22.6 + r() * 2.2 : 21.9 + r() * 4.8).toFixed(4), lng: +(st === "Jharkhand" ? 84.1 + r() * 3.2 : 86.4 + r() * 2.8).toFixed(4),
        submittedBy: personName(), submittedAt: dayAgo(status === "pending" ? int(0, 20) : int(30, 700)), updatedAt: dayAgo(int(0, 120))
      };
    };
    S.resources = [];
    for (var i = 0; i < 72; i++) S.resources.push(mkRes("published"));
    for (i = 0; i < 6; i++) S.resources.push(mkRes("unpublished"));
    for (i = 0; i < 12; i++) S.resources.push(mkRes("pending"));
    S.changes = S.resources.filter(function (x) { return x.status === "published"; }).slice(3, 8).map(function (x, k) {
      var ch = [{ phone: "+91 90000 " + String(40000 + k).slice(-5) }, { services_en: x.services_en + " Now also open on Saturdays." }, { address_en: "Near Block Office, " + x.district + ", " + x.state, website: "https://example.org/new" + k }, { email: "office" + k + "@example.org" }, { designation_en: "District Coordinator", phone: "+91 90000 " + String(50000 + k).slice(-5) }][k];
      return { id: "chg-" + (k + 1), resId: x.id, changes: ch, submittedBy: personName(), at: dayAgo(int(0, 14)), status: "pending" };
    });

    /* ---- registered site users ---- */
    S.siteUsers = [];
    for (i = 0; i < 160; i++) {
      var nm = personName(), org = r() < 0.38, st2 = r() < 0.55 ? states[0] : states[1];
      S.siteUsers.push({ id: "su-" + (i + 1), name: nm, mobile: "90000 1" + String(1000 + i).slice(-4), email: nm.toLowerCase().replace(/[^a-z]+/g, ".") + (i + 1) + "@example.org", type: org ? "Organisation" : "Individual", org: org ? pick(ORGS) : "", themes: THEMES.filter(function () { return r() < 0.4; }), via: r() < 0.34 ? "Google" : "Form", state: st2, district: pick(DISTRICTS[st2]), registered: dayAgo(Math.floor(Math.pow(r(), 0.8) * 365)), lastActive: dayAgo(int(0, 90)), status: "active" });
    }
    S.siteUsers.sort(function (a, b) { return a.registered < b.registered ? 1 : -1; });

    /* ---- knowledge materials (public website content) ---- */
    var CNS = CDN + "videos/Jharkhand%202024/Screenshot%202025-02-17%20130144.png";
    var M = [
      ["E-learning Materials – Module 7: Disaster Preparedness Basics", "Learning", "Video", "Bengali", VID(7), "Climate Protection"],
      ["E-learning Materials – Module 6: Empowering Future Climate Change Champions", "Learning", "Video", "", VID(6), "Climate Protection"],
      ["E-learning Material – Module 5: Solutions for Sustainability", "Learning", "Video", "Bengali", VID(5), "Climate Protection"],
      ["E-learning Material – Module 4: Climate Change Policies and Frameworks", "Learning", "Video", "", VID(4), "Climate Protection"],
      ["E-Learning Material – Module 3: Impacts of Climate Change", "Learning", "Video", "Bengali", VID(3), "Climate Protection"],
      ["E-Learning Material – Module 2: Human Impact on the Environment", "Learning", "Video", "Bengali", VID(2), "Climate Protection"],
      ["E-learning Material – Module 1: Introduction to Climate Change", "Learning", "Video", "Bengali", VID(1), "Climate Protection"],
      ["Basic Counselling Training – Handling Children and Adolescents (Part 1)", "Learning", "Video", "Hindi", CNS, "Mental Health"],
      ["Basic Counselling Training – Handling Children and Adolescents (Part 2)", "Learning", "Video", "Hindi", CNS, "Mental Health"],
      ["Basic Counselling Training – Handling Children and Adolescents (Part 3)", "Learning", "Video", "Hindi", CNS, "Mental Health"],
      ["Child Friendly Handbook on POCSO", "Library", "File", "Hindi", SB + "POCSO%20Act/Screenshot%202023-10-05%20171745.png", "Child protection"],
      ["Child Friendly Handbook on POCSO", "Library", "File", "Bengali", SB + "POCSO%20Act/Screenshot%202023-10-05%20172020.png", "Child protection"],
      ["Child Friendly Handbook on POCSO", "Library", "File", "English", SB + "POCSO%20Act/Screenshot%202023-10-05%20171903.png", "Child protection"],
      ["Child Friendly Handbook on Child Marriage", "Library", "File", "Hindi", SB + "Child%20Marriage%20Act/Screenshot%202023-10-05%20171725.png", "Child protection"],
      ["Child Friendly Handbook on Child Marriage", "Library", "File", "English", SB + "Child%20Marriage%20Act/Screenshot%202023-10-05%20171843.png", "Child protection"],
      ["Child Friendly Handbook on Child Trafficking", "Library", "File", "Hindi", SB + "Child%20Trafficking%20Act/Screenshot%202023-10-05%20171943.png", "Child protection"],
      ["Child Friendly Handbook on Child Trafficking", "Library", "File", "English", SB + "Child%20Trafficking%20Act/Screenshot%202023-10-05%20171927.png", "Child protection"],
      ["Role of Child Welfare Committees in West Bengal Manual", "Library", "File", "English", CDN + "IEC%20Materials/Cover%20photo-CWC%20Manual.png", "Child protection"],
      ["YouCreate Methodology English", "Library", "File", "English", CDN + "Library/YouCreate%20Methodology/YouCreate%20English%20Cover%20Page.png", "Mental Health"],
      ["Endline Evaluation Report – Promoting gender justice and equity", "Library", "File", "English", CDN + "Reports/Cover%20Page.png", "Child protection"],
      ["Handling Disclosure", "IEC Materials", "File", "Hindi", CDN + "IEC%20Materials/Handling%20Disclosure/Screenshot%202023-10-05%20204146.png", "Child protection"],
      ["Sex and Gender Game Card", "IEC Materials", "File", "", SB + "Sex%20and%20Gender%20Game%20Card/Screenshot%202023-10-05%20171813.png", "Child protection"],
      ["Poster on I am Feeling Worried", "IEC Materials", "File", "English", PO + "I%20am%20Feeling%20Worried-English-Photo.png", "Mental Health"],
      ["Poster on I am Feeling Worried", "IEC Materials", "File", "Hindi", PO + "I%20am%20Feeling%20Worried-Hindi-Photo.png", "Mental Health"],
      ["Poster on Consent", "IEC Materials", "File", "English", PO + "Consent-English-Photo.png", "Child protection"],
      ["Poster on Consent", "IEC Materials", "File", "Bengali", PO + "Consent-Bengali-Photo.png", "Child protection"],
      ["Poster on Bullying", "IEC Materials", "File", "English", PO + "Bully-English-Photo.png", "Child protection"],
      ["Poster on Bullying", "IEC Materials", "File", "Hindi", PO + "Bully-Hindi-Photo.png", "Child protection"],
      ["Policy on the Protection from Sexual Exploitation and Abuse (PSEA)", "Key Principles and Policies", "File", "English", "https://empowerplus.co.in/title_picture/29082022192512.jpg", "Child Safeguarding Policy"],
      ["Child Safeguarding policy", "Key Principles and Policies", "File", "English", "https://empowerplus.co.in/title_picture/29082022192505.jpg", "Child Safeguarding Policy"],
      ["Global Code of Conduct (GCC)", "Key Principles and Policies", "File", "English", "https://empowerplus.co.in/title_picture/29082022192431.jpg", "Child Safeguarding Policy"]
    ];
    S.materials = M.map(function (m, k) { return { id: "mat-" + (k + 1), title: m[0], section: m[1], type: m[2], lang: m[3] || "—", cover: m[4], file: m[2] === "Video" ? "https://example.org/videos/module-" + (k + 1) + ".mp4" : "https://example.org/files/material-" + (k + 1) + ".pdf", category: m[5], status: k % 9 === 4 ? "private" : "public", keywords: m[5].toLowerCase() + ", " + m[1].toLowerCase(), updated: dayAgo(int(5, 400)) }; });
    S.matcats = ["Child protection", "Child Safeguarding Policy", "Climate Protection", "Mental Health"].map(function (c, k) { return { id: "mc-" + (k + 1), name: c }; });

    /* ---- deletions, feedback ---- */
    S.deletions = [3, 12, 25, 34].map(function (d, k) { var u = S.siteUsers[20 + k * 7]; return { id: "del-" + (k + 1), userId: u.id, name: u.name, email: u.email, mobile: u.mobile, utype: u.type, org: u.org, registered: u.registered, at: dayAgo(d), reason: ["No longer working in this area", "Created a duplicate account", "Privacy reasons", "Not specified"][k], status: "pending" }; });
    var miss = ["Offline access to videos", "More content in Bengali", "A map view for nearby services", "Push alerts for new trainings", "None", "Search by block", "Downloadable case forms"];
    var topics = ["Online safety for adolescents", "Mental health first aid", "Disaster preparedness for schools", "Child marriage prevention", "Working with Child Welfare Committees"];
    var chal = ["Videos load slowly on mobile data", "Hard to find the right category", "None", "Login with mobile number failed once", "Some pages only in English"];
    S.feedback = [];
    for (i = 0; i < 18; i++) { var fu = pick(S.siteUsers), rr = int(2, 5); S.feedback.push({ id: "fb-" + (i + 1), name: fu.name, userId: fu.id, at: dayAgo(int(0, 220)), q1: rr, q2: rr >= 4 ? "Yes" : rr === 3 ? "Somewhat" : "No", q3: pick(miss), q4: Math.max(2, Math.min(5, rr + int(-1, 1))), q5: pick(topics), q6: pick(chal), q7: Math.min(10, rr * 2 + int(-1, 1)), q8: rr >= 3 ? "Yes — it puts all local services in one place" : "Not yet — needs more local content", q9: pick(["Add more regional language videos", "Keep the directory updated", "Add short how-to guides", "More trainings for frontline workers", "Great work, keep it up"]) }); }
    S.feedback.sort(function (a, b) { return a.at < b.at ? 1 : -1; });

    /* ---- website content (public EmpowerPlus content) ---- */
    S.banner = { head_en: "Help for every child, close to home.", head_hi: "", head_bn: "", text_en: "EmpowerPlus helps frontline workers, community members and local authorities in Jharkhand, Bihar and West Bengal access essential services for vulnerable children, youth, and victims of violence, abuse, or exploitation.", text_hi: "", text_bn: "", status: "published", updated: dayAgo(2), by: "Super Admin" };
    S.find = { title_en: "What you'll find on EmpowerPlus", title_hi: "", title_bn: "", status: "published", updated: dayAgo(2), by: "Super Admin", cards: [
      ["locate", "Digital directory", "Access essential services for vulnerable children, youth, and victims of violence, abuse, or exploitation."],
      ["protect", "Child protection", "Support for frontline workers, community members, and local authorities in addressing child protection issues."],
      ["book", "Learning", "IEC materials, tools, and videos on child protection, mental health and psychosocial wellbeing."],
      ["climate", "Disaster risk & climate", "Awareness of disaster risk management and climate change in Jharkhand and West Bengal."]
    ].map(function (c) { return { icon: c[0], head_en: c[1], head_hi: "", head_bn: "", text_en: c[2], text_hi: "", text_bn: "" }; }) };
    S.intro = { en: "<p>EmpowerPlus is a multilingual, GIS-enabled web and mobile application designed to support frontline workers, community members, and local authorities in addressing child protection issues and enhancing awareness of disaster risk management in Jharkhand and West Bengal. The platform acts as a digital directory, making it easier to access essential services for vulnerable children, youth, and victims of violence, abuse, or exploitation.</p><p>The Learning section offers easy access to IEC materials, tools, and videos on child protection, mental health and psychosocial wellbeing, disaster risk management, and climate change. These resources are designed to support remote grassroots organizations in program delivery and capacity enhancement of staffs.</p>", hi: "", bn: "", status: "published", updated: dayAgo(41), by: "Arjun Das" };
    S.testimonials = [
      ["I was looking for information about female counselors in my small town of Dumka... Thanks to EmpowerPlus, I managed to locate the whereabouts of two of them living so near to my residence", "Sanjeeta Murmu", "Dumka"],
      ["I am Ayesha, I am a youth leader of Sabuj Sathi group. I have received many training as a youth leader. I have received mental support, educational support like books, tuition fees etc. from GGBK. In this year, I have passed my secondary examination. I am very happy to be a part of this youth leadership programme.", "", ""],
      ["Every girl should play to be strong, physically and mentally.", "Shilpi Mondal", ""],
      ["There is a playground in my village in which only boys used to play. There was no place for girls to play with other girls. Once the boy and the girl were given training on gender and leadership by the NGO didi, it could change the mindset and awareness of both the boys and the girls. As a result both the teams have agreed to play on the same field. Now both boys girls are enjoying Kabaddi / Badminton or football game together along with their peers in the same field", "", ""],
      ["Without knowing properly, a person shouldnt be trusted and mainstreaming of trafficked survivors is important. In this regard, parents have very crucial role to play.", "Rupali Halder", ""],
      ["We learnt how to sit together and help each other and express our views after this important intervention in our village and learnt about gender and other child protection concerns and how the harmful social norms are so deeply rooted within our thought process.", "", ""]
    ].map(function (t, k) { return { id: "tm-" + (k + 1), text_en: t[0], text_hi: "", text_bn: "", name_en: t[1], name_hi: "", name_bn: "", place_en: t[2], photo: "", order: k + 1, status: "published" }; });
    S.keysites = [
      ["Register complaints", "अपनी शिकायतें यहां दर्ज़ करें", "যে কোনও অভিযোগ এখানে নিবন্ধন করুন", "Register complaints related to domestic violence, harassment, dowry, torture, desertion, bigamy, rape, refusal to register FIR, cruelty by husband, deprivation, gender discrimination and sexual harassment at work place.", "http://ncwapps.nic.in/onlinecomplaintsv2/frmPubRegistration.aspx"],
      ["eBaalnidan- Register complaints related to violation of child rights", "ई-बालनिदान- बाल अधिकारों के उल्लंघन से संबंधित शिकायतें दर्ज करें", "ই-বাদলনিদান- শিশু অধিকার লঙ্ঘন সম্পর্কিত অভিযোগ নিবন্ধন করুন", "", "https://ncpcr.gov.in/ebaalnidan/main"],
      ["POCSO eBOX", "POCSO ई-बॉक्स", "POCSO ই-বক্স", "", "https://ncpcr.gov.in/pocso/public/"],
      ["SHE-BOX - Sexual Harassment at Workplace Complaints Portal for Women", "SHE-BOX - महिलाओं के लिए कार्यस्थल पर यौन उत्पीड़न शिकायत पोर्टल", "শি-বক্স - মহিলাদের জন্য কর্মক্ষেত্রে যৌন হয়রানি অভিযোগ পোর্টাল", "", "https://shebox.wcd.gov.in"]
    ].map(function (k2, k) { return { id: "ks-" + (k + 1), title_en: k2[0], title_hi: k2[1], title_bn: k2[2], desc_en: k2[3], desc_hi: "", desc_bn: "", url: k2[4], order: k + 1, status: "published" }; });
    S.helplines = [["Police", "100", "siren"], ["Children", "1098", "protect"], ["Women", "1091", "gender"]].map(function (h, k) { return { id: "hl-" + (k + 1), cat_en: h[0], cat_hi: "", cat_bn: "", number: h[1], icon: h[2], order: k + 1, status: "published" }; });
    S.locallink = { image: "assets/img/banner-locallink.png", url: "https://locallink.childhub.org/en/locallink-learning", alt_en: "Access FREE e-learning from LocalLink Hub", alt_hi: "", alt_bn: "", showWeb: true, showApp: true, status: "published", updated: dayAgo(9) };
    S.categories = EPA.CATS.map(function (c, k) { return { id: "cat-" + (k + 1), name_en: c, name_hi: "", name_bn: "", icon: ["legal", "support", "skills", "education", "livelihood", "childcare", "together", "justice", "siren", "protect", "health", "alert", "nature", "participate", "community", "gender", "mother"][k], order: k + 1, status: "published" }; });
    S.events = [
      { id: "ev-1", type: "Webinar", category: "Child protection", title: "Annual Meeting for Child Protection in Humanitarian Action", date: "2023-06-12", venue: "Virtual", mode: "virtual", ownership: "Others", participation: "registration", link: "https://alliancecpha.org/en/annual_meeting_2023", cover: "", desc: "The Alliance for Child Protection in Humanitarian Action (the Alliance) is organising the 2023 Annual Meeting on Child Protection in Humanitarian Action over a virtual platform on the 12th - 15th of June 2023.", status: "published" },
      { id: "ev-2", type: "Webinar", category: "Climate Protection", title: "Asia Regional Dialogue on Climate Justice for Children, Youth and Future Generations", date: "2022-05-28", venue: "Virtual", mode: "virtual", ownership: "Others", participation: "registration", link: "https://bangkok.ohchr.org/registration-adcj2022/", cover: "", desc: "Registrations are open for Children and Youth to attend and participate in the 3 days Asia Regional Dialogue on Climate Justice for Children, Youth and Future Generations.", status: "published" },
      { id: "ev-3", type: "Training", category: "Mental Health", title: "Training on Psychological First Aid and Reflective Listening in Hindi", date: "2023-05-25", venue: "Online workshop", mode: "virtual", ownership: "TDH", participation: "Walk-In/Open", link: "https://teams.microsoft.com/", cover: CDN + "Library/2023-05-22%2011_58_09-PowerPoint%20Slide%20Show%20%20-%20%20PFAExtnd.pptx.png", desc: "To build the capacities of front-line workers of local grass root organisations Tdh is organising online workshop on reflective listening and psychological first aid skills required to support the children in distress.", status: "published" }
    ];
    var folders = ["Learning videos", "Library", "IEC Materials", "Policies", "Raw videos"];
    S.media = [];
    S.materials.forEach(function (m, k) { var f = m.section === "Learning" ? folders[0] : m.section === "Library" ? folders[1] : m.section === "IEC Materials" ? folders[2] : folders[3]; S.media.push({ id: "md-m" + k, folder: f, name: decodeURIComponent(m.cover.split("/").pop()), url: m.cover, kind: "image", size: int(90, 900) + " KB", at: m.updated }); });
    ["climate-module-1-raw.mp4", "climate-module-2-raw.mp4", "counselling-part-1-raw.mp4", "pfa-training-recording.mp4"].forEach(function (v, k) { S.media.push({ id: "md-v" + k, folder: folders[4], name: v, url: "", kind: "video", size: int(120, 900) + " MB", at: dayAgo(int(30, 500)) }); });
    S.folders = folders;

    /* ---- analytics (sample; 12 months Dec 2025 → Nov 2026) ---- */
    /* 24 months (Dec '24 → Nov '26) so every range can be compared with the period before it */
    var MN = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
    var months = [], ks = []; for (var mi = 0; mi < 24; mi++) { months.push(MN[mi % 12] + (mi % 12 === 0 || mi % 12 === 1 ? " '" + (mi < 1 ? "24" : mi < 13 ? "25" : "26") : "")); ks.push(mi - 12); }
    var A = { months: months };
    var yoy = function (cur) { return cur.map(function (v) { return Math.round(v * (0.68 + r() * 0.12)); }).concat(cur); };
    var cur12 = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    A.visitors = yoy(cur12.map(function (k) { return Math.round(2100 + k * 290 + (r() - 0.4) * 520 + (k === 7 ? 650 : 0)); }));
    A.unique = A.visitors.map(function (v) { return Math.round(v * (0.74 + r() * 0.06)); });
    A.newUsers = A.unique.map(function (v, i) { return Math.round(v * (0.66 - i * 0.008)); });
    A.returning = A.unique.map(function (v, k) { return v - A.newUsers[k]; });
    A.regs = yoy(cur12.map(function (k) { return int(8, 14) + k; }));
    A.regsGoogle = A.regs.map(function (v) { return Math.round(v * (0.3 + r() * 0.12)); });
    A.downloads = yoy(cur12.map(function (k) { return Math.round(380 + k * 46 + (r() - 0.5) * 120); }));
    A.videoViews = yoy(cur12.map(function (k) { return Math.round(520 + k * 70 + (r() - 0.5) * 160); }));
    A.searches = yoy(cur12.map(function (k) { return Math.round(900 + k * 120 + (r() - 0.5) * 220); }));
    A.pages = [["Home", 41200], ["Locate Resources", 23850], ["Learning", 14320], ["Library", 9870], ["IEC Materials", 7410], ["Key Principles and Policies", 3920], ["Webinars", 2860], ["Training", 2410], ["Upload Data On Resources", 1740], ["Feedback", 980]].map(function (p) { return { label: p[0], value: p[1], time: int(38, 210), change: +((r() - 0.35) * 30).toFixed(1) }; });
    A.downloadsBy = S.materials.filter(function (m) { return m.type === "File"; }).map(function (m) { return { label: m.title + (m.lang !== "—" ? " (" + m.lang + ")" : ""), section: m.section, value: int(40, 900) }; }).sort(function (a, b) { return b.value - a.value; });
    A.videosBy = S.materials.filter(function (m) { return m.type === "Video"; }).map(function (m) { return { label: m.title, value: int(300, 3400), completion: int(31, 84) }; }).sort(function (a, b) { return b.value - a.value; });
    /* Location = what an analytics tool reports from approximate IP: state + city. No district-level data. */
    A.states = { "Jharkhand": 21400, "West Bengal": 18600, "Bihar": 2350, "Odisha": 1480, "Delhi": 1320, "Uttar Pradesh": 980, "Maharashtra": 860, "Chhattisgarh": 390, "Karnataka": 610, "Assam": 420, "Tamil Nadu": 300, "Madhya Pradesh": 260, "Rajasthan": 240, "Gujarat": 180, "Kerala": 170, "Haryana": 150, "Andhra Pradesh": 140, "Punjab": 120, "Telangana": 210, "Uttarakhand": 95, "Jammu and Kashmir": 70, "Himachal Pradesh": 60, "Meghalaya": 55, "Chandigarh": 48, "Tripura": 45, "Goa": 40, "Sikkim": 35, "Manipur": 30, "Nagaland": 25, "Arunachal Pradesh": 22, "Mizoram": 20, "Puducherry": 18, "Andaman and Nicobar Islands": 12, "Ladakh": 8 };
    A.cities = [["Ranchi", "Jharkhand", 6800], ["Kolkata", "West Bengal", 6200], ["Jamshedpur", "Jharkhand", 2900], ["Dhanbad", "Jharkhand", 2300], ["Howrah", "West Bengal", 1900], ["Bokaro Steel City", "Jharkhand", 1500], ["Siliguri", "West Bengal", 1450], ["Durgapur", "West Bengal", 1300], ["Patna", "Bihar", 1250], ["Asansol", "West Bengal", 1150], ["New Delhi", "Delhi", 1100], ["Hazaribagh", "Jharkhand", 1050], ["Deoghar", "Jharkhand", 900], ["Dumka", "Jharkhand", 820], ["Bhubaneswar", "Odisha", 760], ["Kharagpur", "West Bengal", 700], ["Giridih", "Jharkhand", 640], ["Bardhaman", "West Bengal", 620], ["Mumbai", "Maharashtra", 520], ["Bengaluru", "Karnataka", 430], ["Lucknow", "Uttar Pradesh", 380], ["Raipur", "Chhattisgarh", 300], ["Guwahati", "Assam", 290]].map(function (c) { return { label: c[0], sub: c[1], value: c[2] }; });
    A.devices = [["Mobile", 0.68], ["Desktop", 0.26], ["Tablet", 0.06]];
    A.langs = [["English", 0.47], ["हिंदी Hindi", 0.33], ["বাংলা Bengali", 0.2]];
    A.session = { avg: "3m 42s", bounce: 38.4, pagesPerVisit: 3.1 };
    S.analytics = A;

    /* ---- activity log ---- */
    var acts = [["Ritu Verma", "Updated role", "Content Editor", "Roles & permissions", 1], ["Meera Soren", "Published resource", S.resources[2].name_en, "Resource submissions", 1], ["Arjun Das", "Edited", "Introduction", "Introduction", 2], ["Meera Soren", "Approved change request", S.resources[5].name_en, "Resource submissions", 2], ["Arjun Das", "Added material", "Poster on Bullying (Hindi)", "Knowledge materials", 4], ["Kabir Mondal", "Exported CSV", "Content performance", "Content performance", 5], ["Ritu Verma", "Created admin user", "Sana Hembrom", "Admin users", 9], ["Meera Soren", "Rejected resource", "Duplicate submission", "Resource submissions", 11], ["Arjun Das", "Uploaded file", "consent-poster-bn.png", "Media library", 13], ["Ritu Verma", "Deactivated admin user", "Sana Hembrom", "Admin users", 20]];
    S.activity = acts.map(function (a, k) { return { id: "act-s" + k, at: dayAgo(a[4]), user: a[0], action: a[1], target: a[2], section: a[3] }; });
    return S;
  };
})();
