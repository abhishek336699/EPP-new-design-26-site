/* EmpowerPlus — Android app concept (Material 3). Vanilla JS, no dependencies. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var app = $("#app"), host = $("#host"), nav = $("#navbar"), device = $("#device");
  var mi = function (n, f) { return '<span class="mi' + (f ? " fill" : "") + '">' + n + "</span>"; };
  var ti = function (n) { return '<svg class="ti" aria-hidden="true"><use href="#t-' + n + '"/></svg>'; };
  var dr = function (n) { var d = (window.DRAW || {})[n]; return d ? '<svg class="tdraw" viewBox="' + d[0] + '" aria-hidden="true">' + d[1] + "</svg>" : ""; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var EM = "cubic-bezier(.2,0,0,1)", DEC = "cubic-bezier(.05,.7,.1,1)", ACC = "cubic-bezier(.3,0,.8,.15)";

  /* =========================== CONTENT (same as the website) =========================== */
  var CDN = "https://empowerplus-cdn.s3.amazonaws.com/";
  var VID = function (n) { return CDN + "videos/Climate%20Change%20Videos/Module%20" + n + ".png"; };
  var CNS = CDN + "videos/Jharkhand%202024/Screenshot%202025-02-17%20130144.png";
  var SB = CDN + "Library/SBCC%20Materials/", PO = CDN + "IEC%20Materials/Poster%20on%20CP/Poster%20on%20";
  var LANG = { en: "English", hi: "Hindi", bn: "Bengali" };
  var RES = {
    learning: { sub: "Learning Videos on Various Subjects and Demonstration Videos of Different Tools", type: "Video", items: [
      ["E-learning Materials – Module 7: Disaster Preparedness Basics", "bn", "climate", VID(7)],
      ["E-learning Materials – Module 6: Empowering Future Climate Change Champ…", "", "climate", VID(6)],
      ["E-learning Material – Module 5: Solutions for Sustainability", "bn", "climate", VID(5)],
      ["E-learning Material – Module 4: Climate Change Policies and Frameworks", "", "climate", VID(4)],
      ["E-Learning Material – Module 3: Impacts of Climate Change", "bn", "climate", VID(3)],
      ["E-Learning Material – Module 2: Human Impact on the Environment", "bn", "climate", VID(2)],
      ["E-learning Material – Module 1: Introduction to Climate Change", "bn", "climate", VID(1)],
      ["Basic Counselling Training – Handling Children and Adolescents in… (1)", "hi", "counselling", CNS],
      ["Basic Counselling Training – Handling Children and Adolescents in… (2)", "hi", "counselling", CNS],
      ["Basic Counselling Training – Handling Children and Adolescents in… (3)", "hi", "counselling", CNS],
      ["Basic Counselling Training – Handling Children and Adolescents in… (4)", "hi", "counselling", CNS],
      ["Basic Counselling Training – Handling Children and Adolescents in… (5)", "hi", "counselling", CNS]] },
    library: { sub: "Useful Tools, Reports, Studies, Methodologies can be accessed from here", type: "Library", items: [
      ["Child Friendly Handbook on POCSO", "hi", "", SB + "POCSO%20Act/Screenshot%202023-10-05%20171745.png"],
      ["Child Friendly Handbook on POCSO", "bn", "", SB + "POCSO%20Act/Screenshot%202023-10-05%20172020.png"],
      ["Child Friendly Handbook on POCSO", "en", "", SB + "POCSO%20Act/Screenshot%202023-10-05%20171903.png"],
      ["Child Friendly Handbook on Child Marriage", "hi", "", SB + "Child%20Marriage%20Act/Screenshot%202023-10-05%20171725.png"],
      ["Child Friendly Handbook on Child Marriage", "bn", "", SB + "Child%20Marriage%20Act/Screenshot%202023-10-05%20172001.png"],
      ["Child Friendly Handbook on Child Marriage", "en", "", SB + "Child%20Marriage%20Act/Screenshot%202023-10-05%20171843.png"],
      ["Child Friendly Handbook on Child Trafficking", "hi", "", SB + "Child%20Trafficking%20Act/Screenshot%202023-10-05%20171943.png"],
      ["Child Friendly Handbook on Child Trafficking", "bn", "", SB + "Child%20Trafficking%20Act/Screenshot%202023-10-05%20172037.png"],
      ["Child Friendly Handbook on Child Trafficking", "en", "", SB + "Child%20Trafficking%20Act/Screenshot%202023-10-05%20171927.png"],
      ["Role of Child Welfare Committees in West Bengal Manual", "en", "", CDN + "IEC%20Materials/Cover%20photo-CWC%20Manual.png"],
      ["YouCreate Methodology English", "en", "", CDN + "Library/YouCreate%20Methodology/YouCreate%20English%20Cover%20Page.png"],
      ["Endline Evaluation Report – Promoting gender justice and equity using t…", "en", "", CDN + "Reports/Cover%20Page.png"]] },
    iec: { sub: "Useful Posters and Information, Education and Communication Materials are available here", type: "IEC Material", items: [
      ["Handling Disclosure", "hi", "", CDN + "IEC%20Materials/Handling%20Disclosure/Screenshot%202023-10-05%20204146.png"],
      ["Sex and Gender Game Card", "", "", SB + "Sex%20and%20Gender%20Game%20Card/Screenshot%202023-10-05%20171813.png"],
      ["Poster on I am Feeling Worried", "en", "", PO + "I%20am%20Feeling%20Worried-English-Photo.png"],
      ["Poster on I am Feeling Worried", "hi", "", PO + "I%20am%20Feeling%20Worried-Hindi-Photo.png"],
      ["Poster on I am Feeling Worried", "bn", "", PO + "I%20am%20Feeling%20Worried-Bengali-Photo.png"],
      ["Poster on Consent", "en", "", PO + "Consent-English-Photo.png"],
      ["Poster on Consent", "hi", "", PO + "Consent-Hindi-Photo.png"],
      ["Poster on Consent", "bn", "", PO + "Consent-Bengali-Photo.png"],
      ["Poster on Bullying", "en", "", PO + "Bully-English-Photo.png"],
      ["Poster on Bullying", "hi", "", PO + "Bully-Hindi-Photo.png"],
      ["Poster on Bullying", "bn", "", PO + "Bully-Bengali-Photo.png"],
      ["Handling Disclosure", "bn", "", CDN + "Library/2023-03-22%2012_13_01-Bengali-%20Handling%20Disclosure.pdf%20-%20Adobe%20Acrobat%20Reader%20(32-bit).png"]] }
  };
  var EVENTS = [
    { id: "cpha", type: "webinar", d: "12", m: "Jun", y: "2023", title: "Annual Meeting for Child Protection in Humanitarian Action", when: "12th - 15th June 2023", where: "Virtual", link: "https://alliancecpha.org/en/annual_meeting_2023", cta: "Register",
      text: "The Alliance for Child Protection in Humanitarian Action (the Alliance) is organising the 2023 Annual Meeting on Child Protection in Humanitarian Action over a virtual platform on the 12th - 15th of June 2023. This includes four days dedicated to the theme of the meeting, Children and their Protection at the Centre of Humanitarian Action: Research, Policy and Practice." },
    { id: "adcj", type: "webinar", d: "28", m: "May", y: "2022", title: "Asia Regional Dialogue on Climate Justice for Children, Youth and Future Generations", when: "28th to 30th May 2022", where: "Virtual · 9 Asian Languages", link: "https://bangkok.ohchr.org/registration-adcj2022/", cta: "Register",
      text: "Registrations are open for Children and Youth to attend and participate in the 3 days Asia Regional Dialogue on Climate Justice for Children, Youth and Future Generations. The event will take place virtually from 28th to 30th of May 2022. There will be interpretation in 9 Asian Languages." },
    { id: "pfa", type: "training", d: "25", m: "May", y: "2023", title: "Training on Psychological First Aid and Reflective Listening in Hindi", when: "25 May 2023", where: "Online workshop · Open To All", cta: "Meeting Link",
      link: "https://teams.microsoft.com/l/meetup-join/19%3ameeting_ZjM5MGNmMGItYjE5NC00MWRiLTkwNDUtZjI3NTI0OGE0ZGE5%40thread.v2/0?context=%7b%22Tid%22%3a%22756a3885-940a-4467-ae89-0249a54a41a5%22%2c%22Oid%22%3a%22a52505b3-d1c6-402b-920b-f4fee62cbd9a%22%7d",
      text: "To build the capacities of front-line workers of local grass root organisations Tdh is organising online workshop on reflective listening and psychological first aid skills required to support the children in distress." }
  ];
  var POLICIES = [
    ["Policy on the Protection from Sexual Exploitation and Abuse (PSEA)", "https://empowerplus.co.in/title_picture/29082022192512.jpg", "protect"],
    ["Child Safeguarding policy", "https://empowerplus.co.in/title_picture/29082022192505.jpg", "childcare"],
    ["Global Code of Conduct (GCC)", "https://empowerplus.co.in/title_picture/29082022192431.jpg", "globe"]
  ];
  var VOICES = [
    ["Sanjeeta Murmu", "Dumka", "I was looking for information about female counselors in my small town of Dumka... Thanks to EmpowerPlus, I managed to locate the whereabouts of two of them living so near to my residence"],
    ["", "", "I am Ayesha, I am a youth leader of Sabuj Sathi group. I have received many training as a youth leader. I have received mental support, educational support like books, tuition fees etc. from GGBK. In this year, I have passed my secondary examination. I am very happy to be a part of this youth leadership programme."],
    ["Shilpi Mondal", "", "Every girl should play to be strong, physically and mentally."],
    ["", "", "There is a playground in my village in which only boys used to play. There was no place for girls to play with other girls. Once the boy and the girl were given training on gender and leadership by the NGO didi, it could change the mindset and awareness of both the boys and the girls. As a result both the teams have agreed to play on the same field. Now both boys girls are enjoying Kabaddi / Badminton or football game together along with their peers in the same field"],
    ["Rupali Halder", "", "Without knowing properly, a person shouldnt be trusted and mainstreaming of trafficked survivors is important. In this regard, parents have very crucial role to play."],
    ["", "", "We learnt how to sit together and help each other and express our views after this important intervention in our village and learnt about gender and other child protection concerns and how the harmful social norms are so deeply rooted within our thought process."]
  ];
  var KEYSITES = [
    ["Register complaints", "Register complaints related to domestic violence, harassment, dowry, torture, desertion, bigamy, rape, refusal to register FIR, cruelty by husband, deprivation, gender discrimination and sexual harassment at work place.", "http://ncwapps.nic.in/onlinecomplaintsv2/frmPubRegistration.aspx", "legal"],
    ["eBaalnidan", "Register complaints related to violation of child rights", "https://ncpcr.gov.in/ebaalnidan/main", "justice"],
    ["POCSO eBOX", "", "https://ncpcr.gov.in/pocso/public/", "protect"],
    ["SHE-BOX", "Sexual Harassment at Workplace Complaints Portal for Women", "https://shebox.wcd.gov.in", "gender"]
  ];
  var HELP = [["Police", "100", "siren"], ["Children", "1098", "protect"], ["Women", "1091", "gender"]];
  var CATS = [["Legal Aid", "legal"], ["Mental Health", "support"], ["Health Care", "health"], ["One Stop Crisis Centre", "alert"], ["Child Welfare Committee", "protect"], ["Juvenile Justice Board", "justice"], ["Police", "siren"], ["Child Care Institutions", "childcare"], ["Swadhar Greh", "gender"], ["Cottage Home", "participate"], ["Education", "education"], ["Vocational Training", "skills"], ["Livelihoods", "livelihood"], ["Social Welfare", "community"], ["Health officials", "mother"], ["NGO's and Others", "together"], ["Sundarban", "nature"]];
  var DISTRICTS = {
    "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"],
    "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"]
  };
  var SHAPES = {
    "Jharkhand": "M34 200c10-30 50-36 80-50 30-14 50-6 76 4 22 8 36 26 40 50 4 30-10 46-16 70-6 26-30 40-58 50-30 10-62 0-82-22-24-26-50-62-40-102z",
    "West Bengal": "M286 24c22 2 34 18 30 40-4 20-26 22-34 40-6 16 14 26 18 46 6 26-14 44-8 70 6 24 30 34 34 62 4 30-6 60-24 82-14 18-44 24-64 10-18-12-20-34-10-54 10-22 2-42-6-64-8-22 0-40 14-56 12-14 6-36 0-56-8-28 10-60 34-70z"
  };

  /* =========================== STATE =========================== */
  var store = { get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var S = {
    tab: "home", stacks: { home: [], find: [], learn: [], events: [], me: [] }, started: false, scale: 1,
    user: store.get("epa-user", null), lang: store.get("epa-lang", "en"), dark: store.get("epa-dark", false), notify: true,
    find: { state: "", district: "", cat: "Legal Aid", shown: false }, learnTab: "learning", learnFilter: "all", evTab: "webinar", up: 0
  };
  var initials = function (n) { return String(n || "?").split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase(); };
  var DIALOGS = ["login", "register", "reset"];

  /* =========================== SCREENS =========================== */
  var R = {};

  R.home = function () {
    /* enabler mosaic: one big feature tile, wide tiles, tall tiles and small squares */
    var T = [
      ["lrn", "video", "Learning", "Videos and e-modules on climate change, disaster preparedness and counselling.", 'data-learn="learning"', "Start learning"],
      ["res", "locate", "Resources", "Services across 47 districts.", 'data-tab="find"'],
      ["lib", "book", "Library", "", 'data-learn="library"'],
      ["iec", "doclist", "IEC Materials", "", 'data-learn="iec"'],
      ["pol", "shieldcheck", "Principles &amp; Policies", "PSEA, safeguarding, code of conduct.", 'data-go="policies"'],
      ["evt", "calendar", "Events", "Webinars and trainings for frontline workers.", 'data-tab="events"'],
      ["fbk", "message", "Your feedback", "Tell us what to improve and read community voices.", 'data-go="feedback"'],
      ["reg", "legal", "Links to register", "Official complaint portals.", 'data-go="keysites"']
    ];
    var tile = function (t, i) {
      return '<button class="tile t-' + t[0] + ' rp" style="--i:' + i + '" ' + t[4] + '><svg class="wm" aria-hidden="true"><use href="#t-' + t[1] + '"/></svg>' +
        '<span class="tile-top"><span class="ic">' + ti(t[1]) + "</span>" + mi("arrow_outward") + '</span><span class="tile-txt"><b>' + t[2] + "</b>" + (t[3] ? "<small>" + t[3] + "</small>" : "") +
        (t[5] ? '<span class="tile-cta">' + t[5] + mi("arrow_forward") + "</span>" : "") + "</span></button>";
    };
    return {
      logo: true,
      actions: '<button class="ibtn rp" data-langsheet aria-label="Language">' + mi("translate") + '</button><button class="ibtn rp" data-tab="me" aria-label="Me"><span class="avatar">' + (S.user ? initials(S.user.name) : mi("person")) + "</span></button>",
      html:
        '<div class="hero"><span class="tag">An enabler for child protection</span>' +
        '<h2>Enabling<br><span class="rot" data-rot><span class="on">frontline workers</span><span>community members</span><span>local authorities</span><span>grassroots NGOs</span></span><br>to protect every child.</h2>' +
        "<p>Knowledge, resources, policies and the right contacts — in English, हिंदी and বাংলা.</p>" +
        '<button class="btn navy rp" data-tab="find">' + mi("location_on") + "Find a service</button>" + dr("family") + "</div>" +
        '<div class="sec"><div class="sec-h"><h2>EmpowerPlus enables you with</h2></div><p class="sec-intro">Everything a frontline worker, family or local authority needs to act for a child — in one app.</p>' +
        '<div class="bento">' + T.map(tile).join("") + "</div></div>" +
        '<div class="sec"><div class="sec-h"><h2>LocalLink Hub</h2></div><p class="sec-intro">Access FREE e-learning on child protection from LocalLink Hub.</p></div>' +
        '<a class="banner ll rp" href="https://locallink.childhub.org/en/locallink-learning" target="_blank" rel="noopener"><img src="assets/img/banner-locallink.png" alt="Access FREE e-learning from LocalLink Hub" loading="lazy"><span class="go">Start learning' + mi("open_in_new") + "</span></a>" +
        '<div class="initiative">An Initiative Of<img src="assets/img/tdh-logo.png" alt="Terre des hommes"></div>',
      mount: function (el) { rotate($("[data-rot]", el), 2600); }
    };
  };

  R.find = function () {
    var f = S.find;
    return {
      large: 1, title: "Find services", sub: "Locate Resource — essential services for vulnerable children, youth, and victims of violence, abuse, or exploitation.",
      html:
        '<div class="searchfield">' + mi("search") + '<input data-catq placeholder="Search a category" aria-label="Search a category"></div>' +
        '<span class="lbl">Select State</span><div class="seg" data-seg="state">' + Object.keys(DISTRICTS).map(function (s) { return '<button class="rp' + (f.state === s ? " on" : "") + '" data-state="' + s + '">' + s + "</button>"; }).join("") + "</div>" +
        '<span class="lbl">Select District</span><button class="picker rp" data-district' + (f.state ? "" : " disabled") + "><span><small>District</small><span data-dname>" + (f.district || (f.state ? "Select" : "Select a state first")) + "</span></span>" + mi("arrow_drop_down") + "</button>" +
        '<span class="lbl">Select Category</span><div class="cats">' + CATS.map(function (c) { return '<button class="cat rp' + (f.cat === c[0] ? " on" : "") + '" data-cat="' + esc(c[0]) + '">' + ti(c[1]) + "<span>" + esc(c[0]) + "</span></button>"; }).join("") + "</div>" +
        '<div class="mapcard"><svg viewBox="0 0 420 480" data-map><path id="m-jh" d="' + SHAPES.Jharkhand + '" fill="none"/><path id="m-wb" d="' + SHAPES["West Bengal"] + '" fill="none"/><g class="st" data-st="Jharkhand" data-from="m-jh"></g><g class="st" data-st="West Bengal" data-from="m-wb"></g></svg><div class="cap"><span data-capstate>' + (f.state || "Jharkhand &amp; West Bengal") + "</span><span>47 districts</span></div></div>" +
        '<div class="sec"><button class="btn big block rp" data-findgo>' + mi("search") + "Search</button></div>" +
        '<div data-results>' + (f.shown ? results() : "") + "</div>",
      fab: '<button class="fab rp" data-go="upload">' + mi("add_location_alt") + '<span class="lbl">Upload Data On Resources</span></button>',
      mount: function (el) { dotmap($("[data-map]", el)); paintMap(el); }
    };
  };
  function results() {
    var f = S.find, ic = (CATS.filter(function (c) { return c[0] === f.cat; })[0] || ["", "locate"])[1];
    return '<div class="sec"><div class="sec-h"><h2>' + esc(f.cat) + " in " + esc(f.district || f.state) + "</h2></div></div>" +
      '<div class="result"><span class="lead">' + ti(ic) + '</span><div><span class="tagline">Sample layout — connects to the live EmpowerPlus directory</span><b>Name Of Institution / Individual</b><small>' + esc(f.cat) + " · Name Of Block · " + esc(f.district || "District") + ", " + esc(f.state) + "</small><br><small>Postal Address · Telephone / Mobile</small>" +
      '<div class="acts"><a class="btn rp" href="tel:1098">' + mi("call") + 'Call</a><button class="btn tonal rp" data-snack="Directions open in Maps">' + mi("directions") + "Directions</button></div></div></div>" +
      '<div class="empty"><span>' + dr("clinic") + "</span><div><b>Know a service that is missing?</b><small>Add it to the map so others can find it.</small><br><button class=\"btn text rp\" data-go=\"upload\" style=\"padding:0;margin-top:6px\">Upload Data On Resources</button></div></div>";
  }

  R.learn = function () {
    var tabs = [["learning", "Learning"], ["library", "Library"], ["iec", "IEC Materials"]];
    return {
      large: 1, title: "Gain Knowledge",
      html: '<div class="tabs" data-ltabs>' + tabs.map(function (t) { return '<button class="rp' + (S.learnTab === t[0] ? " on" : "") + '" data-ltab="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '<span class="ind"></span></div><div data-lbody>' + learnBody() + "</div>",
      mount: function (el) { placeInd(el); }
    };
  };
  function learnBody() {
    var k = S.learnTab, g = RES[k], f = S.learnFilter;
    var chips = k === "learning" ? [["all", "All"], ["climate", "Climate Change"], ["counselling", "Counselling"], ["bn", "বাংলা"], ["hi", "हिंदी"]] : [["all", "All"], ["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]];
    var list = g.items.map(function (it, i) { return [it, i]; }).filter(function (p) { return f === "all" || p[0][1] === f || p[0][2] === f; });
    var card = function (p, n) {
      var it = p[0];
      return '<button class="res rp' + (k === "learning" ? " wide" : "") + '" style="--i:' + n + '" data-res="' + k + '" data-i="' + p[1] + '"><span class="th"><img src="' + it[3] + '" alt="" loading="lazy">' + (it[1] ? '<span class="lg">' + LANG[it[1]] + "</span>" : "") + (k === "learning" ? '<span class="pl">' + mi("play_arrow") + "</span>" : "") + '</span><span class="tt">' + esc(it[0]) + "</span></button>";
    };
    return '<p class="subtitle">' + g.sub + "</p>" +
      '<div class="chips" data-lchips>' + chips.map(function (c) { return '<button class="chip rp' + (f === c[0] ? " on" : "") + '" data-lf="' + c[0] + '">' + c[1] + "</button>"; }).join("") + "</div>" +
      (list.length ? '<div class="' + (k === "learning" ? "vlist" : "grid2") + '">' + list.map(card).join("") + "</div>" : '<div class="empty">' + dr("book") + "<div><b>Nothing here yet</b><small>Try another filter.</small></div></div>") +
      (k === "learning" ? '<div class="sec"><div class="sec-h"><h2>Keep learning</h2></div></div><a class="banner rp" href="https://locallink.childhub.org/en/locallink-learning" target="_blank" rel="noopener"><img src="assets/img/banner-locallink.png" alt="Access FREE e-learning from LocalLink Hub" loading="lazy"><span class="go">locallink.childhub.org' + mi("open_in_new") + "</span></a>" : "");
  }

  R.events = function () {
    return {
      large: 1, title: "Upcoming Events",
      html: '<div class="seg" data-seg="ev"><button class="rp' + (S.evTab === "webinar" ? " on" : "") + '" data-evtab="webinar">Webinars</button><button class="rp' + (S.evTab === "training" ? " on" : "") + '" data-evtab="training">Training</button></div><div data-evbody>' + evBody() + "</div>"
    };
  };
  function evBody() {
    var t = S.evTab, label = t === "webinar" ? "webinars" : "trainings";
    return '<div class="empty">' + dr("sun") + "<div><b>No upcoming " + label + " right now</b><small>Turn on notifications in Me to hear about the next one. Past " + label + " are below.</small></div></div>" +
      EVENTS.filter(function (e) { return e.type === t; }).map(function (e, n) {
        return '<button class="card filled ev rp" style="animation:cardIn .45s ' + n * 60 + 'ms both" data-go="event" data-id="' + e.id + '"><span class="dt"><b>' + e.d + "</b><small>" + e.m + " " + e.y + '</small></span><span><span class="tagline">Past event · ' + e.where + "</span><h3>" + esc(e.title) + "</h3><p>" + esc(e.text) + "</p></span></button>";
      }).join("");
  }
  R.event = function (p) {
    var e = EVENTS.filter(function (x) { return x.id === p.id; })[0] || EVENTS[0];
    return {
      title: e.type === "webinar" ? "Webinar" : "Training",
      actions: '<button class="ibtn rp" data-share aria-label="Share">' + mi("share") + "</button>",
      html: '<div class="detail-hero"><span class="tagline" style="background:rgba(255,255,255,.16);color:inherit">Past event</span><h2>' + esc(e.title) + '</h2><div class="when"><span>' + mi("calendar_month") + e.when + "</span><span>" + mi("public") + e.where + '</span></div></div><div class="prose">' + esc(e.text) + "</div>",
      after: '<div class="bottom-action"><button class="btn tonal rp" data-share>' + mi("share") + 'Share</button><a class="btn rp" href="' + e.link + '" target="_blank" rel="noopener">' + mi("open_in_new") + e.cta + "</a></div>"
    };
  };

  R.me = function () {
    var u = S.user;
    var li = function (ic, cls, title, sub, attr, trail) { return '<button class="li rp" ' + attr + '><span class="lead ' + cls + '">' + ti(ic) + '</span><span class="txt"><b>' + title + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + '</span><span class="trail">' + (trail || mi("chevron_right")) + "</span></button>"; };
    return {
      large: 1, title: "Me",
      html:
        '<div class="profile">' + (u
          ? '<span class="pa">' + initials(u.name) + "</span><div><h2>" + esc(u.name) + "</h2><p>" + esc(u.mobile || "") + (u.email ? " · " + esc(u.email) : "") + '</p></div><div class="row"><button class="btn rp" data-go="profile">' + mi("edit") + 'Edit profile</button><button class="btn outlined rp" data-logout>Logout</button></div>'
          : '<span class="pa">' + ti("user") + '</span><div><h2>Welcome to EmpowerPlus</h2><p>Login to request resources and share your feedback.</p></div><div class="row"><button class="btn rp" data-go="login">Login</button><button class="btn outlined rp" data-go="register">Register</button></div>') + "</div>" +
        '<p class="overline">Contribute</p>' + li("doclist", "", "Upload Data On Resources", "Add a service to the map", 'data-go="upload"') + li("message", "", "Feedback", u ? "Tell us what to improve" : "Please Login to fill the Feedback form", 'data-go="feedback"') +
        '<p class="overline">Know</p>' + li("shieldcheck", "navy", "Key Principles and Policies", "PSEA · Child Safeguarding · GCC", 'data-go="policies"') + li("legal", "navy", "Links To Key Sites", "Register complaints with the authorities", 'data-go="keysites"') + li("siren", "red", "Helpline Numbers", "1098 · 1091 · 100 · 112", 'data-go="helplines"') + li("chats", "green", "Testimonials", "Voices from the community", 'data-go="voices"') +
        '<a class="li rp" href="https://locallink.childhub.org/en/locallink-learning" target="_blank" rel="noopener"><span class="lead">' + ti("education") + '</span><span class="txt"><b>LocalLink Hub</b><small>Access FREE e-learning from LocalLink Hub</small></span><span class="trail">' + mi("open_in_new") + "</span></a>" +
        '<p class="overline">Settings</p>' + li("globe", "green", "Language", { en: "English", hi: "हिंदी", bn: "বাংলা" }[S.lang], "data-langsheet") +
        li("calendar", "green", "Event notifications", "Webinars and trainings", "data-toggle=notify", '<span class="switch' + (S.notify ? " on" : "") + '"></span>') +
        '<button class="li rp" data-toggle="dark"><span class="lead green">' + mi("dark_mode") + '</span><span class="txt"><b>Dark theme</b></span><span class="switch' + (S.dark ? " on" : "") + '"></span></button>' +
        '<p class="overline">About</p><a class="li rp" href="https://www.empowerplus.co.in/privacy.html" target="_blank" rel="noopener"><span class="lead navy">' + mi("privacy_tip") + '</span><span class="txt"><b>Privacy Policy</b></span><span class="trail">' + mi("open_in_new") + "</span></a>" +
        '<p class="overline">Follow Us</p><div class="social"><a class="rp" href="https://www.facebook.com/terredeshommesIndia/" target="_blank" rel="noopener" aria-label="Facebook">' + ti("facebook") + '</a><a class="rp" href="https://www.linkedin.com/showcase/terre-des-hommes-india/" target="_blank" rel="noopener" aria-label="LinkedIn">' + ti("linkedin") + '</a><a class="rp" href="https://twitter.com/Tdh_Asia" target="_blank" rel="noopener" aria-label="Twitter">' + ti("twitter") + '</a><a class="rp" href="https://www.instagram.com/tdh.india/" target="_blank" rel="noopener" aria-label="Instagram">' + ti("instagram") + '</a><a class="rp" href="https://www.youtube.com/@TerredeshommesFoundationIndia" target="_blank" rel="noopener" aria-label="YouTube">' + mi("smart_display") + "</a></div>" +
        '<div class="initiative">An Initiative Of<img src="assets/img/tdh-logo.png" alt="Terre des hommes"><br>EmpowerPlus © 2021-2026 All Rights Reserved</div>'
    };
  };
  R.profile = function () {
    var u = S.user || {};
    return { title: "Edit profile", html: '<form class="form" data-form="profile" novalidate>' + fld("Name", "name", "text", u.name, 1) + fld("Mobile", "mobile", "tel", u.mobile, 1) + fld("Email", "email", "email", u.email) + fld("Organisation Name", "org", "text", u.org) + '<span class="lbl" style="margin:0 4px 10px">Theme</span><div class="chips wrap" style="padding:0 0 16px">' + ["Health", "Livelihood", "Education", "Child Protection"].map(function (t) { return '<button type="button" class="chip rp' + ((u.themes || []).indexOf(t) > -1 ? " on" : "") + '" data-multi>' + t + "</button>"; }).join("") + '</div><button class="btn big block rp" type="submit">Save</button></form>' };
  };

  R.policies = function () {
    return { large: 1, title: "Key Principles and Policies", html: POLICIES.map(function (p, i) { return '<button class="card filled pol rp" style="animation:cardIn .45s ' + i * 70 + 'ms both" data-pol="' + i + '"><img src="' + p[1] + '" alt="" loading="lazy"><span><span class="tagline">Policy</span><b>' + esc(p[0]) + '</b><span class="btn tonal" style="height:32px;padding:0 14px">View</span></span></button>'; }).join("") };
  };
  R.helplines = function () {
    return {
      large: 1, title: "Helpline Numbers",
      html: '<div class="warn">' + mi("warning", 1) + "<span>USE OF THIS SERVICES IS NOT FOR EMERGENCIES. FOR EMERGENCIES PLEASE CONTACT THE NUMBERS BELOW.</span></div>" +
        HELP.map(function (h, i) { return '<a class="call rp" style="animation:cardIn .45s ' + i * 70 + 'ms both" href="tel:' + h[1] + '"><span class="ic">' + ti(h[2]) + '</span><span><small>' + h[0] + '</small><span class="n">' + h[1] + '</span></span><span class="ph">' + mi("call", 1) + "</span></a>"; }).join("") +
        '<div class="note112"><a href="tel:112">112</a><span>Child Helpline (1098) and Women Helpline Number (1091) integrated with Emergency Response Support System (ERSS) with telephonic short code 112</span></div>'
    };
  };
  R.keysites = function () {
    return { large: 1, title: "Links To Key Sites", html: KEYSITES.map(function (k, i) { return '<a class="card filled ks rp" style="animation:cardIn .45s ' + i * 60 + 'ms both" href="' + k[2] + '" target="_blank" rel="noopener"><span class="lead">' + ti(k[3]) + "</span><span><b>" + esc(k[0]) + mi("open_in_new") + "</b>" + (k[1] ? "<small>" + esc(k[1]) + "</small>" : "") + '<span class="url">' + k[2].replace(/^https?:\/\//, "").split("/")[0] + "</span></span></a>"; }).join("") };
  };
  R.voices = function () {
    return { large: 1, title: "Testimonials", sub: "Voices from the community", html: VOICES.map(function (v, i) { return '<div class="quote-card" style="animation:cardIn .45s ' + i * 60 + 'ms both"><q>' + esc(v[2]) + '</q><div class="who"><span class="avatar">' + (v[0] ? initials(v[0]) : mi("person")) + "</span>" + (v[0] ? esc(v[0]) + (v[1] ? ", " + v[1] : "") : "Community voice") + "</div></div>"; }).join("") };
  };
  R.feedback = function () {
    var voices = '<div class="sec"><div class="sec-h"><h2>Voices from the community</h2></div></div>' + VOICES.map(function (v, i) { return '<div class="quote-card" style="animation:cardIn .45s ' + i * 60 + 'ms both"><q>' + esc(v[2]) + '</q><div class="who"><span class="avatar">' + (v[0] ? initials(v[0]) : mi("person")) + "</span>" + (v[0] ? esc(v[0]) + (v[1] ? ", " + v[1] : "") : "Community voice") + "</div></div>"; }).join("");
    if (!S.user) return { large: 1, title: "Feedback", html: '<div class="gate">' + dr("speech") + '<b>Please Login to fill the Feedback form</b><button class="btn rp" data-go="login">Login</button></div>' + voices };
    return { large: 1, title: "Feedback", html: '<form class="form" data-form="feedback" novalidate><span class="lbl" style="margin:0 4px 6px">Rating</span><div class="stars" style="margin:0 0 18px" data-stars>' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-star="' + n + '" aria-label="' + n + ' stars">' + mi("star") + "</button>"; }).join("") + "</div>" + fld("Feedback", "message", "textarea", "", 1) + '<button class="btn big block rp" type="submit">Submit</button></form>' + voices };
  };
  R.upload = function () {
    S.up = 0;
    var cats = CATS.map(function (c) { return c[0]; });
    return {
      large: 1, title: "Upload Data On Resources", sub: "Submit Resources",
      html: '<div class="steps" data-steps><span class="s on"><i>1</i>Location</span><span class="ln"></span><span class="s"><i>2</i>Resource</span><span class="ln"></span><span class="s"><i>3</i>Contact</span></div>' +
        '<form class="form" data-form="upload" novalidate>' +
        '<div class="pane" data-pane="0">' + sel("Select State", "state", Object.keys(DISTRICTS), 1) + sel("Select District", "district", [], 1) + fld("Name Of Block", "block", "text", "", 1) + sel("Category Of Resources", "category", cats, 1) +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + fld("Latitude", "lat", "text") + fld("Longitude", "lng", "text") + '</div><button type="button" class="btn tonal rp" data-geo style="margin-bottom:8px">' + mi("my_location") + "Use my current location</button></div>" +
        '<div class="pane" data-pane="1" hidden><span class="lbl" style="margin:0 4px 10px">Type Of Entity</span><div class="seg" style="margin:0 0 18px" data-seg="entity"><button type="button" class="rp on" data-entity>Institutional</button><button type="button" class="rp" data-entity>Individual</button></div>' + fld("Name Of Institution / Individual", "name", "text", "", 1) + fld("Key services", "services", "textarea", "", 1) + "</div>" +
        '<div class="pane" data-pane="2" hidden>' + fld("Postal Address", "address", "textarea", "", 1) + fld("Telephone / Mobile", "phone", "tel", "", 1) + fld("Email", "email", "email") + fld("Website of the resource, if available", "web", "url") + "</div></form>",
      after: '<div class="bottom-action"><button class="btn outlined rp" data-upprev hidden>Back</button><button class="btn rp" data-upnext>Next' + mi("arrow_forward") + "</button></div>"
    };
  };
  R.done = function (p) { return { title: p.title || "Done", custom: 0, html: '<div class="success" style="min-height:560px"><div>' + dr(p.draw || "smile") + "<h2>" + esc(p.h) + "</h2><p>" + esc(p.t || "") + '</p><button class="btn big rp" data-home>' + mi("home") + "Back to home</button></div></div>" }; };

  R.login = function () {
    return { title: "Login", html: '<div class="auth-art">' + dr("smile") + "<b>Welcome back to EmpowerPlus</b></div><form class=\"form\" data-form=\"login\" novalidate>" + fld("Mobile", "mobile", "tel", "", 1) + fld("Password", "password", "password", "", 1) + '<button class="btn big block rp" type="submit">Login</button><p class="linkline">Not Registered? <button type="button" data-swap="register">Register Now</button></p><p class="linkline"><button type="button" data-swap="reset">Reset Password</button></p></form>' };
  };
  R.register = function () {
    var g = S.reg, d = g.d, google = g.via === "google";
    var steps = '<div class="steps"><span class="s ' + (g.step === 1 ? "on" : "done") + '"><i>1</i>Your details</span><span class="ln' + (g.step === 2 ? " done" : "") + '"></span><span class="s' + (g.step === 2 ? " on" : "") + '"><i>2</i>' + (google ? "Password" : "Security") + "</span></div>";
    if (g.step === 1) {
      return {
        title: "Registration",
        html: steps +
          (google
            ? '<div class="gchip">' + gmark() + '<span>Signed in with Google<small>' + esc(d.email) + '</small></span><button type="button" class="btn text rp" data-gswitch>Change</button></div>'
            : '<div class="form" style="padding-bottom:0"><button type="button" class="gbtn rp" data-google>' + gmark() + 'Continue with Google</button><div class="or"><span>or register with your details</span></div></div>') +
          '<form class="form" data-form="reg1" novalidate>' +
          fld("Name", "name", "text", d.name, 1, google) + fld("Mobile", "mobile", "tel", d.mobile, 1) + fld("Email", "email", "email", d.email, 1, google) +
          '<span class="lbl" style="margin:0 4px 10px">Type</span><div class="seg" style="margin:0 0 18px"><button type="button" class="rp' + (d.type !== "Organisation" ? " on" : "") + '" data-regtype="Individual">Individual</button><button type="button" class="rp' + (d.type === "Organisation" ? " on" : "") + '" data-regtype="Organisation">Organisation</button></div>' +
          '<div data-orgwrap' + (d.type === "Organisation" ? "" : " hidden") + ">" + fld("Organisation Name", "org", "text", d.org, 0) + "</div>" +
          '<span class="lbl" style="margin:0 4px 10px">Theme</span><div class="chips wrap" style="padding:0 0 18px">' + ["Health", "Livelihood", "Education", "Child Protection"].map(function (t) { return '<button type="button" class="chip rp' + ((d.themes || []).indexOf(t) > -1 ? " on" : "") + '" data-multi>' + t + "</button>"; }).join("") + "</div>" +
          '<button class="btn big block rp" type="submit">Next' + mi("arrow_forward") + '</button><p class="linkline">Already registered? <button type="button" data-swap="login">Login</button></p></form>'
      };
    }
    return {
      title: "Registration",
      html: steps + '<form class="form" data-form="reg2" novalidate>' +
        (google
          ? '<p class="hint">Your Google account is already verified, so no security questions are needed. Set a password for EmpowerPlus.</p>'
          : '<p class="hint">Choose two security questions. You will need these answers if you ever reset your password.</p>' + [1, 2].map(function (n) { return sel("Security question " + n, "q" + n, QUESTIONS, 1) + fld("Your answer", "a" + n, "text", "", 1); }).join("")) +
        fld("Password", "password", "password", "", 1) + fld("Confirm password", "confirm", "password", "", 1) +
        '<p class="hint">At least 8 characters.</p><div class="row2"><button type="button" class="btn outlined rp" data-regback>Back</button><button class="btn rp" type="submit">Register</button></div></form>'
    };
  };

  R.reset = function () {
    var r = S.rs, d = r.d;
    var nav2 = function (label) { return '<div class="row2"><button type="button" class="btn outlined rp" data-rsback>Back</button><button class="btn rp" type="submit">' + label + "</button></div>"; };
    if (r.step === "choose") return {
      title: "Reset Password",
      html: '<div class="auth-art">' + dr("house") + "<b>We'll help you get back in</b></div><p class=\"hint\" style=\"margin:0 20px 12px\">Choose how you want to reset your password.</p>" +
        '<button class="opt rp" data-rsmode="email"><span class="lead">' + mi("mail") + "</span><span><b>Reset with Gmail ID</b><small>We'll send a one-time password (OTP) to your email.</small></span>" + mi("chevron_right") + "</button>" +
        '<button class="opt rp" data-rsmode="secq"><span class="lead navy">' + mi("quiz") + "</span><span><b>Reset with security questions</b><small>Answer the questions you chose when you registered.</small></span>" + mi("chevron_right") + "</button>"
    };
    if (r.step === "email") return { title: "Reset with Gmail ID", html: '<form class="form" data-form="rs-email" novalidate><p class="hint">Enter the Gmail ID linked to your EmpowerPlus account.</p>' + fld("Gmail ID", "email", "email", d.email, 1) + nav2("Send OTP") + "</form>" };
    if (r.step === "otp") return {
      title: "Enter OTP",
      html: '<form class="form" data-form="rs-otp" novalidate><p class="hint">We sent a 6-digit code to <b>' + esc(d.email) + '</b>.</p><div class="otp" data-otp>' + [1, 2, 3, 4, 5, 6].map(function (i) { return '<input inputmode="numeric" maxlength="1" autocomplete="one-time-code" aria-label="Digit ' + i + '">'; }).join("") + '</div><p class="hint">Didn\'t get it? <button type="button" class="linkbtn" data-resend>Resend OTP</button><br><i>Prototype: any 6 digits will work.</i></p>' + nav2("Verify") + "</form>"
    };
    if (r.step === "secq") {
      var qs = S.user && S.user.secq ? S.user.secq.map(function (x) { return x[0]; }) : QUESTIONS.slice(0, 2);
      return { title: "Security questions", html: '<form class="form" data-form="rs-secq" novalidate><p class="hint">Enter your registered mobile number and answer your security questions.</p>' + fld("Mobile", "mobile", "tel", d.mobile, 1) + qs.map(function (q, i) { return '<p class="q-lbl">' + esc(q) + "</p>" + fld("Your answer", "a" + (i + 1), "text", "", 1); }).join("") + nav2("Verify") + "</form>" };
    }
    return {
      title: "New password",
      html: '<form class="form" data-form="rs-new" novalidate><div class="verified">' + mi("verified", 1) + "<span>" + (r.mode === "email" ? "OTP verified" : "Answers verified") + " — now set a new password.</span></div>" + fld("Password", "password", "password", "", 1) + fld("Confirm password", "confirm", "password", "", 1) + '<p class="hint">At least 8 characters.</p><button class="btn big block rp" type="submit">Reset Password</button></form>'
    };
  };
  var QUESTIONS = ["What is the name of your first school?", "In which village or town were you born?", "What is your mother's first name?", "What was the name of your first pet?", "What is your favourite food?"];
  var gmark = function () { return '<span class="gmark" aria-hidden="true">G</span>'; };

  function fld(label, name, type, val, req, ro) {
    var id = "f-" + name + "-" + Math.random().toString(36).slice(2, 7);
    var inp = type === "textarea" ? '<textarea id="' + id + '" name="' + name + '" placeholder=" "' + (req ? " required" : "") + ">" + esc(val || "") + "</textarea>"
      : '<input id="' + id + '" name="' + name + '" type="' + type + '" placeholder=" " value="' + esc(val || "") + '"' + (req ? " required" : "") + (ro ? " readonly" : "") + (type === "tel" ? ' inputmode="tel"' : "") + ">";
    return '<div class="field' + (ro ? " ro" : "") + '">' + inp + '<label for="' + id + '">' + label + (req ? "" : " (optional)") + '</label><div class="sup" hidden>Required</div></div>';
  }
  function sel(label, name, opts, req) {
    var id = "s-" + name + "-" + Math.random().toString(36).slice(2, 7);
    return '<div class="field"><select id="' + id + '" name="' + name + '"' + (req ? " required" : "") + '><option value="">Select</option>' + opts.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + '</select><label for="' + id + '">' + label + '</label><span class="trail">' + mi("arrow_drop_down") + '</span><div class="sup" hidden>Required</div></div>';
  }

  /* =========================== NAVIGATION + MOTION =========================== */
  function build(name, p, kind) {
    var r = R[name](p || {}), el = document.createElement("section");
    el.className = "screen" + (kind === "root" ? " root" : "") + " scr-" + name;
    var top;
    if (kind === "dialog") top = '<div class="dialog-top"><button class="ibtn rp" data-back aria-label="Close">' + mi("close") + "</button><h1>" + r.title + "</h1></div>";
    else top = '<header class="topbar' + (r.large ? " lg" : "") + '">' + (kind === "root" ? "" : '<button class="ibtn rp" data-back aria-label="Back">' + mi("arrow_back") + "</button>") +
      (r.logo ? '<div class="logo"><img src="assets/img/empowerplus-icon.png" alt=""><img src="assets/img/empowerplus-text.png" alt="EmpowerPlus"></div>' : "<h1>" + r.title + "</h1>") + (r.actions || "") + "</header>";
    el.innerHTML = top + '<div class="scroll">' + (r.large ? '<h1 class="lg-title">' + r.title + "</h1>" + (r.sub ? '<p class="lg-sub">' + r.sub + "</p>" : "") : "") + r.html + "</div>" + (r.after || "") + (r.fab || "");
    var sc = $(".scroll", el), tb = $(".topbar", el), fab = $(".fab", el);
    if (sc) sc.addEventListener("scroll", function () {
      var y = sc.scrollTop;
      if (tb) { tb.classList.toggle("raised", y > 4); if (r.large) tb.style.setProperty("--tp", Math.min(1, Math.max(0, (y - 24) / 36)).toFixed(2)); }
      if (fab) fab.classList.toggle("shrink", y > 80);
    }, { passive: true });
    el._r = r; el._name = name;
    return el;
  }
  function mount(el) { if (el && el._r && el._r.mount && !el._m) { el._m = 1; el._r.mount(el); } }
  function transition(oldEl, newEl, mode) {
    if (mode === "down" && oldEl) host.insertBefore(newEl, oldEl); else host.appendChild(newEl);
    mount(newEl);
    if (!oldEl || oldEl === newEl) return;
    if (mode === "none") { oldEl.remove(); return; }
    var a, o = { fill: "forwards" };
    if (mode === "push") { newEl.animate([{ transform: "translateX(72px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: DEC }); a = oldEl.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(-72px)", opacity: 0 }], { duration: 220, easing: ACC, fill: "forwards" }); }
    else if (mode === "pop") { newEl.animate([{ transform: "translateX(-72px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340, easing: DEC }); a = oldEl.animate([{ transform: oldEl.style.transform || "none", opacity: 1 }, { transform: "translateX(72px)", opacity: 0 }], { duration: 220, easing: ACC, fill: "forwards" }); }
    else if (mode === "tab") { a = oldEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: "forwards" }); newEl.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 0, transform: "scale(.94)", offset: .3 }, { opacity: 1, transform: "none" }], { duration: 320, easing: DEC }); }
    else if (mode === "up") { newEl.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 440, easing: DEC }); a = oldEl.animate([{ opacity: 1 }, { opacity: .5 }], { duration: 440, fill: "forwards" }); }
    else if (mode === "down") { a = oldEl.animate([{ transform: "none" }, { transform: "translateY(100%)" }], { duration: 300, easing: ACC, fill: "forwards" }); }
    var cleaned = false, clean = function () {
      if (cleaned) return; cleaned = true;
      if (a) a.cancel();
      oldEl.style.transform = "";
      var cur = top(); if (!cur || cur.el !== oldEl) oldEl.remove();
    };
    if (a) { a.finished.then(clean); setTimeout(clean, 700); /* safety net if the page is throttled */ } else clean();
  }
  var top = function () { var st = S.stacks[S.tab]; return st[st.length - 1]; };
  function save(e) { var sc = e && e.el && $(".scroll", e.el); if (sc) e.y = sc.scrollTop; }
  function restore(e) { var sc = $(".scroll", e.el); if (sc) requestAnimationFrame(function () { sc.scrollTop = e.y || 0; }); }
  function after() {
    var st = S.stacks[S.tab], e = st[st.length - 1], show = S.started && st.length === 1;
    nav.classList.toggle("hide", !show); app.classList.toggle("has-nav", show);
    $$("button", nav).forEach(function (b) { b.classList.toggle("on", b.dataset.tab === S.tab); });
    $("#statusbar").classList.remove("on-brand");
    syncJump(st.length === 1 ? S.tab : e.n);
  }
  function root(t) { return { n: t, p: {}, kind: "root", el: build(t, {}, "root") }; }
  function resetFlows(name) {
    if (name === "register") S.reg = { step: 1, via: "form", d: { type: "Individual" } };
    if (name === "reset") S.rs = { mode: "", step: "choose", d: {} };
  }
  function rerender(dir) {
    var e = top(), r = R[e.n](e.p), sc = $(".scroll", e.el), h = $(".dialog-top h1, .topbar h1", e.el);
    sc.innerHTML = r.html; sc.scrollTop = 0; if (h) h.textContent = r.title;
    $$(":scope > *", sc).forEach(function (n) { n.animate([{ opacity: 0, transform: "translateX(" + 48 * (dir || 1) + "px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: DEC }); });
  }
  function go(name, p) {
    resetFlows(name);
    var kind = DIALOGS.indexOf(name) > -1 ? "dialog" : "sub", cur = top();
    save(cur);
    var e = { n: name, p: p || {}, kind: kind, el: build(name, p, kind) };
    S.stacks[S.tab].push(e);
    transition(cur.el, e.el, kind === "dialog" ? "up" : "push"); after();
  }
  function replaceTop(name, p) {
    resetFlows(name);
    var st = S.stacks[S.tab], old = st.pop(), kind = DIALOGS.indexOf(name) > -1 ? "dialog" : "sub";
    var e = { n: name, p: p || {}, kind: kind, el: build(name, p, kind) };
    st.push(e); transition(old.el, e.el, "tab"); after();
  }
  function back() {
    if (sheetOpen) return closeSheet();
    var st = S.stacks[S.tab];
    if (!S.started) return;
    if (st.length <= 1) { if (S.tab !== "home") return tab("home"); return snack("You're on the home screen"); }
    var e = st.pop(), prev = st[st.length - 1];
    transition(e.el, prev.el, e.kind === "dialog" ? "down" : "pop"); restore(prev); after();
  }
  function tab(t) {
    if (!S.started) return;
    var st = S.stacks[t];
    if (t === S.tab) {
      if (st.length > 1) { var e = st[st.length - 1]; S.stacks[t] = [st[0]]; transition(e.el, st[0].el, "pop"); restore(st[0]); after(); }
      else { var sc = $(".scroll", st[0].el); if (sc) sc.scrollTo({ top: 0, behavior: "smooth" }); }
      return;
    }
    var oe = top(); save(oe);
    S.tab = t; if (!st.length) st.push(root(t));
    var ne = st[st.length - 1];
    transition(oe.el, ne.el, "tab"); restore(ne); after();
  }
  function refreshAll() { /* re-render every screen except the visible one (e.g. after login) */
    var vis = top();
    Object.keys(S.stacks).forEach(function (k) { S.stacks[k].forEach(function (e) { if (e !== vis) e.el = build(e.n, e.p, e.kind); }); });
  }
  function refreshTop() { var e = top(); save(e); var ne = build(e.n, e.p, e.kind); host.replaceChild(ne, e.el); e.el = ne; mount(ne); restore(e); }

  /* =========================== SPLASH + ONBOARDING =========================== */
  function splash(next) {
    S.started = false; nav.classList.add("hide"); app.classList.remove("has-nav");
    $$(".splash", app).forEach(function (x) { x.remove(); });
    var s = document.createElement("div"); s.className = "splash";
    s.innerHTML = '<div class="mark"><img src="assets/img/empowerplus-icon.png" alt=""></div><div class="word"><img src="assets/img/empowerplus-text.png" alt="EmpowerPlus"><small>An enabler for child protection</small></div>';
    app.appendChild(s); $("#statusbar").classList.add("on-brand"); syncJump("splash");
    setTimeout(function () { s.classList.add("out"); (next || start)(); setTimeout(function () { s.remove(); }, 650); }, 1700);
  }
  function onboarding() {
    S.started = false; nav.classList.add("hide"); app.classList.remove("has-nav");
    var el = document.createElement("section"); el.className = "screen onb";
    var pg = function (d, h, t, extra) { return '<div class="pg"><div class="art">' + dr(d) + "</div><h2>" + h + "</h2><p>" + t + "</p>" + (extra || "") + "</div>"; };
    el.innerHTML = '<button class="btn text skip rp" data-onbdone>Skip</button><div class="pages" data-pages>' +
      pg("clinic", "Find help nearby", "Locate legal aid, counselling, health care, shelters and Child Welfare Committees across 47 districts of Jharkhand and West Bengal.") +
      pg("book", "Learn and share", "Videos, handbooks and posters on child protection, mental health, disaster risk and climate change.") +
      pg("family", "Stand by every child", "Know the policies, the helplines and where to report — and tell us how we can do better.",
        '<div class="langs" data-langs>' + [["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]].map(function (l) { return '<button class="rp' + (S.lang === l[0] ? " on" : "") + '" data-lang="' + l[0] + '">' + l[1] + "</button>"; }).join("") + "</div>") +
      '</div><div class="foot"><div class="dots" data-dots><i class="on"></i><i></i><i></i></div><button class="btn big rp" data-onbnext>Next' + mi("arrow_forward") + "</button></div>";
    var old = host.lastElementChild; host.innerHTML = ""; if (old) host.appendChild(old);
    transition(old, el, old ? "tab" : "none");
    $("#statusbar").classList.add("on-brand"); syncJump("onboarding");
    var pages = $("[data-pages]", el), dots = $$("[data-dots] i", el), nextBtn = $("[data-onbnext]", el);
    pages.addEventListener("scroll", function () {
      var i = Math.round(pages.scrollLeft / pages.clientWidth);
      dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
      nextBtn.innerHTML = i === 2 ? "Get started" + mi("arrow_forward") : "Next" + mi("arrow_forward");
    }, { passive: true });
    nextBtn.addEventListener("click", function () {
      var i = Math.round(pages.scrollLeft / pages.clientWidth);
      if (i < 2) pages.scrollTo({ left: (i + 1) * pages.clientWidth, behavior: "smooth" }); else start();
    });
  }
  function start(t) {
    store.set("epa-onb", true);
    var old = host.lastElementChild;
    S.started = true; S.tab = t || "home";
    S.stacks = { home: [], find: [], learn: [], events: [], me: [] }; S.stacks[S.tab].push(root(S.tab));
    host.innerHTML = ""; if (old) host.appendChild(old);
    transition(old, top().el, old ? "tab" : "none"); after();
  }

  /* =========================== SHEETS, SNACKBAR, RIPPLE =========================== */
  var sheet = $("#sheet"), sheetBody = $("#sheetBody"), scrim = $("#scrim"), sheetOpen = false;
  function openSheet(html, onMount) { sheetBody.innerHTML = html; sheetBody.scrollTop = 0; sheet.style.transform = ""; scrim.classList.add("on"); sheet.classList.add("on"); sheetOpen = true; if (onMount) onMount(sheetBody); }
  function closeSheet() { scrim.classList.remove("on"); sheet.classList.remove("on"); sheet.style.transform = ""; sheetOpen = false; }
  scrim.addEventListener("click", closeSheet);
  (function dragSheet() {
    var y0 = null, dy = 0;
    sheet.addEventListener("pointerdown", function (e) { if (!e.target.closest(".handle, h3") && sheetBody.scrollTop > 0) return; if (e.target.closest("button, a, input, select, textarea")) return; y0 = e.clientY; dy = 0; sheet.classList.add("drag"); sheet.setPointerCapture(e.pointerId); });
    sheet.addEventListener("pointermove", function (e) { if (y0 === null) return; dy = Math.max(0, (e.clientY - y0) / S.scale); sheet.style.transform = "translateY(" + dy + "px)"; });
    var end = function () { if (y0 === null) return; y0 = null; sheet.classList.remove("drag"); if (dy > 110) closeSheet(); else sheet.style.transform = ""; };
    sheet.addEventListener("pointerup", end); sheet.addEventListener("pointercancel", end);
  })();
  var snackT;
  function snack(text, act, fn) {
    var s = $("#snack"), b = $("#snackAct");
    $("#snackText").textContent = text; b.hidden = !act; b.textContent = act || ""; b.onclick = function () { s.classList.remove("on"); if (fn) fn(); };
    s.classList.add("on"); clearTimeout(snackT); snackT = setTimeout(function () { s.classList.remove("on"); }, 3200);
  }
  app.addEventListener("pointerdown", function (e) {
    var nb = e.target.closest(".navbar button");
    var t = nb ? $(".pill", nb) : e.target.closest(".rp, .btn, .li, .chip, .cat, .q, .res, .ibtn, .fab, .seg button, .tabs button");
    if (!t) return;
    var r = t.getBoundingClientRect(), s = S.scale || 1, size = Math.max(r.width, r.height) / s * 2.2;
    var x = (e.clientX - r.left) / s - size / 2, y = (e.clientY - r.top) / s - size / 2;
    var rip = document.createElement("span"); rip.className = "ripple"; rip.style.cssText = "width:" + size + "px;height:" + size + "px;left:" + x + "px;top:" + y + "px";
    if (getComputedStyle(t).position === "static") t.style.position = "relative";
    t.style.overflow = "hidden"; t.appendChild(rip); setTimeout(function () { rip.remove(); }, 600);
  });

  /* =========================== WIDGETS =========================== */
  function rotate(slot, ms) {
    if (!slot) return; var w = $$("span", slot), i = 0;
    setInterval(function () { if (!document.body.contains(slot)) return; var c = w[i]; i = (i + 1) % w.length; var n = w[i]; c.classList.remove("on"); c.classList.add("out"); n.classList.remove("out"); n.classList.add("on"); setTimeout(function () { c.classList.remove("out"); }, 520); }, ms);
  }
  function dotmap(svg) {
    if (!svg) return; var NS = "http://www.w3.org/2000/svg";
    $$(".st", svg).forEach(function (g) {
      var sh = svg.querySelector("#" + g.dataset.from); if (!sh || !sh.isPointInFill) return;
      var b = sh.getBBox(), pt = svg.createSVGPoint();
      for (var y = b.y; y < b.y + b.height; y += 12) for (var x = b.x + ((y / 12) % 2 ? 6 : 0); x < b.x + b.width; x += 12) {
        pt.x = x; pt.y = y; if (!sh.isPointInFill(pt)) continue;
        var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1)); c.setAttribute("r", "4.2");
        c.style.setProperty("--d", Math.round((x - b.x) * 5 + (y - b.y) * 3)); g.appendChild(c);
      }
    });
  }
  function paintMap(el) { $$(".st", el).forEach(function (g) { g.classList.toggle("on", !S.find.state || g.dataset.st === S.find.state); }); }
  function placeInd(el) {
    var tabs = $("[data-ltabs]", el); if (!tabs) return; var on = $("button.on", tabs), ind = $(".ind", tabs);
    requestAnimationFrame(function () { var w = on.offsetWidth * .55; ind.style.width = w + "px"; ind.style.left = on.offsetLeft + (on.offsetWidth - w) / 2 + "px"; });
  }
  function openResource(k, i) {
    var it = RES[k].items[i];
    openSheet('<div class="preview"><img src="' + it[3] + '" alt=""></div><h3>' + esc(it[0]) + '</h3><p class="sub">' + RES[k].type + (it[1] ? " · " + LANG[it[1]] : "") + "</p>" +
      '<p class="sub" style="margin-bottom:6px;font-family:\'UN Bold\'">Yours Rating</p><div class="stars" data-stars>' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-star="' + n + '" aria-label="' + n + ' stars">' + mi("star") + "</button>"; }).join("") + "</div>" +
      '<div class="acts">' + (S.user ? '<button class="btn tonal rp" data-share>' + mi("share") + 'Share</button><button class="btn rp" data-request>' + mi("download") + "Request Resource</button>" : '<button class="btn rp" data-sheetlogin>' + mi("login") + "Login to request this resource</button>") + "</div>");
  }
  function langSheet() {
    openSheet("<h3>Language</h3><p class=\"sub\">EmpowerPlus is available in three languages.</p>" + [["en", "English"], ["hi", "हिंदी"], ["bn", "বাংলা"]].map(function (l) { return '<button class="li rp" data-lang="' + l[0] + '"><span class="lead green">' + mi("translate") + '</span><span class="txt"><b>' + l[1] + '</b></span><span class="trail">' + mi(S.lang === l[0] ? "radio_button_checked" : "radio_button_unchecked", S.lang === l[0]) + "</span></button>"; }).join(""));
  }
  function districtSheet() {
    var list = DISTRICTS[S.find.state] || [];
    openSheet("<h3>Select District</h3><p class=\"sub\">" + S.find.state + " · " + list.length + ' districts</p><div class="searchfield" style="margin:0 16px 8px">' + mi("search") + '<input data-dq placeholder="Search district" aria-label="Search district"></div><div data-dlist>' +
      list.map(function (d) { return '<button class="li rp" data-pickd="' + esc(d) + '"><span class="lead navy">' + mi("location_on") + '</span><span class="txt"><b>' + esc(d) + '</b></span><span class="trail">' + (S.find.district === d ? mi("check") : "") + "</span></button>"; }).join("") + "</div>");
  }
  function setTheme(dark) {
    S.dark = dark; store.set("epa-dark", dark); app.classList.toggle("dark", dark);
    $$("[data-theme]").forEach(function (b) { b.classList.toggle("on", (b.dataset.theme === "dark") === dark); });
    $$("[data-toggle=dark] .switch", app).forEach(function (s) { s.classList.toggle("on", dark); });
  }
  function validate(form) {
    var ok = true;
    $$("input, select, textarea", form).forEach(function (f) {
      if (f.closest("[hidden]")) return;
      var bad = f.required && !String(f.value).trim() || (f.type === "email" && f.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)) || (f.type === "tel" && f.value && !/^[0-9 +-]{6,15}$/.test(f.value));
      var w = f.closest(".field"); if (w) { w.classList.toggle("err", !!bad); var sup = $(".sup", w); if (sup) { sup.hidden = !bad; sup.textContent = f.value ? "Please check this value" : "Required"; } }
      if (bad) ok = false;
    });
    if (!ok) snack("Please fill the highlighted fields");
    return ok;
  }

  function markErr(input, msg) { var w = input.closest(".field"); if (!w) return; w.classList.add("err"); var s = $(".sup", w); if (s) { s.hidden = false; s.textContent = msg; } }
  function pwOk(f) {
    if (f.password.value.length < 8) { markErr(f.password, "Use at least 8 characters"); snack("Password must be at least 8 characters"); return false; }
    if (f.confirm.value !== f.password.value) { markErr(f.confirm, "Passwords don't match"); snack("Passwords don't match"); return false; }
    return true;
  }

  /* =========================== EVENTS =========================== */
  app.addEventListener("click", function (e) {
    var t = e.target.closest("button, a, [data-res]"); if (!t || !app.contains(t)) return;
    var d = t.dataset;
    if (d.tab) return tab(d.tab);
    if ("back" in d) return back();
    if (d.go) { closeSheet(); return go(d.go, { id: d.id }); }
    if ("home" in d) { var st = S.stacks[S.tab]; var e2 = st[st.length - 1]; S.stacks[S.tab] = [st[0]]; transition(e2.el, st[0].el, "pop"); after(); if (S.tab !== "home") tab("home"); return; }
    if (d.learn) { S.learnTab = d.learn; S.learnFilter = "all"; S.stacks.learn = [root("learn")]; return tab("learn"); }
    if ("langsheet" in d) return langSheet();
    if (d.lang) {
      S.lang = d.lang; store.set("epa-lang", d.lang);
      $$("[data-lang]", t.parentNode).forEach(function (b) { b.classList.toggle("on", b === t); });
      if (sheetOpen) { closeSheet(); if (top().n === "me") refreshTop(); }
      if (d.lang !== "en") snack({ hi: "हिंदी", bn: "বাংলা" }[d.lang] + " — translations connect to the CMS");
      return;
    }
    if ("onbdone" in d) return start();
    if (d.state) {
      S.find.state = d.state; S.find.district = "";
      var scr = t.closest(".screen");
      $$("[data-state]", scr).forEach(function (b) { b.classList.toggle("on", b === t); });
      var pk = $("[data-district]", scr); pk.disabled = false; $("[data-dname]", scr).textContent = "Select";
      $("[data-capstate]", scr).textContent = d.state; paintMap(scr); return;
    }
    if ("district" in d && d.district === "") return districtSheet();
    if (d.pickd) { S.find.district = d.pickd; closeSheet(); var fs = top().el; $("[data-dname]", fs).textContent = d.pickd; return; }
    if (d.cat) { S.find.cat = d.cat; $$("[data-cat]", t.closest(".cats")).forEach(function (b) { b.classList.toggle("on", b === t); }); return; }
    if ("findgo" in d) {
      if (!S.find.state) return snack("Select a state first");
      S.find.shown = true; var box = $("[data-results]", t.closest(".screen")); box.innerHTML = results();
      box.firstElementChild.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: DEC });
      var sc2 = box.closest(".scroll"); setTimeout(function () { sc2.scrollTo({ top: box.offsetTop - 112, behavior: "smooth" }); }, 60); return;
    }
    if (d.ltab) {
      S.learnTab = d.ltab; S.learnFilter = "all"; var ls = t.closest(".screen");
      $$("[data-ltab]", ls).forEach(function (b) { b.classList.toggle("on", b === t); }); placeInd(ls);
      var body = $("[data-lbody]", ls); body.innerHTML = learnBody(); return;
    }
    if (d.lf) { S.learnFilter = d.lf; var lb = $("[data-lbody]", t.closest(".screen")); lb.innerHTML = learnBody(); return; }
    if (d.res) return openResource(d.res, +d.i);
    if (d.evtab) { S.evTab = d.evtab; var es = t.closest(".screen"); $$("[data-evtab]", es).forEach(function (b) { b.classList.toggle("on", b === t); }); $("[data-evbody]", es).innerHTML = evBody(); return; }
    if (d.pol) {
      var p = POLICIES[+d.pol];
      return openSheet('<div class="preview"><img src="' + p[1] + '" alt=""></div><h3>' + esc(p[0]) + '</h3><p class="sub">Key Principles and Policies</p><div class="acts">' + (S.user ? '<button class="btn rp" data-request>' + mi("description") + "View policy</button>" : '<button class="btn rp" data-sheetlogin>' + mi("login") + "Login to view this policy</button>") + "</div>");
    }
    if (d.star) { var n = +d.star; $$("[data-star]", t.parentNode).forEach(function (b) { b.classList.toggle("on", +b.dataset.star <= n); }); t.parentNode.dataset.val = n; return; }
    if ("request" in d) { closeSheet(); return snack("Request sent — we'll share it with you"); }
    if ("sheetlogin" in d) { closeSheet(); return go("login"); }
    if ("share" in d) { return snack("Share sheet opens on the phone"); }
    if (d.snack) return snack(d.snack);
    if ("logout" in d) { S.user = null; store.set("epa-user", null); refreshAll(); refreshTop(); return snack("You have logged out"); }
    if (d.toggle) {
      var sw = $(".switch", t);
      if (d.toggle === "dark") setTheme(!S.dark);
      else { S.notify = !S.notify; sw.classList.toggle("on", S.notify); snack(S.notify ? "We'll notify you about new events" : "Event notifications off"); }
      return;
    }
    if ("multi" in d) { t.classList.toggle("on"); return; }
    if (d.swap) return replaceTop(d.swap);
    if ("entity" in d) { $$("[data-entity]", t.parentNode).forEach(function (b) { b.classList.toggle("on", b === t); }); return; }
    if ("google" in d) return openSheet('<h3>Continue with Google</h3><p class="sub">In the app, Google\'s own secure sign-in opens here. EmpowerPlus receives only your name and email address — never your Google password.</p><p class="sub"><i>Prototype — no real Google account is used.</i></p><div class="acts"><button class="btn tonal rp" data-closesheet>Cancel</button><button class="btn rp" data-gdemo>Continue (demo)</button></div>');
    if ("closesheet" in d) return closeSheet();
    if ("gdemo" in d) { S.reg.via = "google"; S.reg.d.name = "Demo User"; S.reg.d.email = "demo.user@gmail.com"; closeSheet(); rerender(1); return snack("Name and email filled from Google"); }
    if ("gswitch" in d) { S.reg.via = "form"; S.reg.d.name = ""; S.reg.d.email = ""; return rerender(-1); }
    if (d.regtype) { S.reg.d.type = d.regtype; $$("[data-regtype]", t.parentNode).forEach(function (b) { b.classList.toggle("on", b === t); }); var ow = $("[data-orgwrap]", t.closest("form")); ow.hidden = d.regtype !== "Organisation"; if (!ow.hidden) ow.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: DEC }); return; }
    if ("regback" in d) { S.reg.step = 1; return rerender(-1); }
    if (d.rsmode) { S.rs.mode = d.rsmode; S.rs.step = d.rsmode === "email" ? "email" : "secq"; return rerender(1); }
    if ("rsback" in d) { S.rs.step = S.rs.step === "otp" ? "email" : "choose"; return rerender(-1); }
    if ("resend" in d) return snack("A new OTP has been sent to " + S.rs.d.email);
    if ("geo" in d) {
      var f = t.closest("form");
      if (!navigator.geolocation) return snack("Location is not available");
      t.disabled = true;
      navigator.geolocation.getCurrentPosition(function (pos) { f.lat.value = pos.coords.latitude.toFixed(6); f.lng.value = pos.coords.longitude.toFixed(6); t.disabled = false; snack("Location added"); }, function () { t.disabled = false; snack("Couldn't get your location — please type it"); });
      return;
    }
    if ("upnext" in d || "upprev" in d) return uploadStep(t.closest(".screen"), "upnext" in d ? 1 : -1);
  });
  app.addEventListener("input", function (e) {
    var t = e.target;
    if (t.closest("[data-otp]")) { t.value = t.value.replace(/\D/g, "").slice(-1); if (t.value && t.nextElementSibling) t.nextElementSibling.focus(); return; }
    if (t.matches("[data-catq]")) { var q = t.value.toLowerCase(); $$("[data-cat]", t.closest(".screen")).forEach(function (b) { b.hidden = q && b.dataset.cat.toLowerCase().indexOf(q) < 0; }); }
    if (t.matches("[data-dq]")) { var q2 = t.value.toLowerCase(); $$("[data-pickd]", sheetBody).forEach(function (b) { b.hidden = q2 && b.dataset.pickd.toLowerCase().indexOf(q2) < 0; }); }
    var w = t.closest(".field.err"); if (w && t.value) { w.classList.remove("err"); $(".sup", w).hidden = true; }
  });
  app.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "state" && t.closest("[data-form=upload]")) {
      var ds = t.form.district; ds.innerHTML = '<option value="">Select</option>' + (DISTRICTS[t.value] || []).map(function (x) { return "<option>" + x + "</option>"; }).join("");
    }
  });
  function uploadStep(scr, dir) {
    var form = $("form", scr), panes = $$("[data-pane]", scr), steps = $$(".steps .s", scr), lines = $$(".steps .ln", scr);
    if (dir > 0 && !validate(panes[S.up])) return;
    if (dir > 0 && S.up === 2) { S.up = 0; return replaceTop("done", { title: "Upload Data On Resources", h: "Resource Successfully Submitted", t: "Thank you. It will appear on the map once our team has checked it.", draw: "house" }); }
    S.up = Math.max(0, Math.min(2, S.up + dir));
    panes.forEach(function (p, i) { p.hidden = i !== S.up; if (i === S.up) p.animate([{ opacity: 0, transform: "translateX(" + 40 * dir + "px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: DEC }); });
    steps.forEach(function (s, i) { s.classList.toggle("on", i === S.up); s.classList.toggle("done", i < S.up); });
    lines.forEach(function (l, i) { l.classList.toggle("done", i < S.up); });
    $("[data-upprev]", scr).hidden = S.up === 0;
    $("[data-upnext]", scr).innerHTML = S.up === 2 ? "Submit" + mi("check") : "Next" + mi("arrow_forward");
    $(".scroll", scr).scrollTo({ top: 0, behavior: "smooth" });
  }
  app.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault(); if (!validate(f)) return;
    var kind = f.dataset.form, val = function (n) { return f[n] ? f[n].value.trim() : ""; };
    if (kind === "login") {
      S.user = { name: val("name") || "EmpowerPlus user", mobile: val("mobile"), email: val("email"), org: val("org"), themes: $$("[data-multi].on", f).map(function (c) { return c.textContent; }) };
      store.set("epa-user", S.user); refreshAll(); back();
      return snack(kind === "login" ? "You are logged in" : "Registration successful");
    }
    if (kind === "reg1") {
      var g = S.reg.d; g.name = val("name"); g.mobile = val("mobile"); g.email = val("email"); g.org = g.type === "Organisation" ? val("org") : "";
      g.themes = $$("[data-multi].on", f).map(function (c) { return c.textContent; }); S.reg.step = 2; return rerender(1);
    }
    if (kind === "reg2" || kind === "rs-new") {
      if (!pwOk(f)) return;
      if (kind === "rs-new") { back(); return snack("Password reset. Please login with your new password."); }
      var secq = null;
      if (S.reg.via !== "google") {
        if (f.q1.value === f.q2.value) { markErr(f.q2, "Choose a different question"); return snack("Please choose two different questions"); }
        secq = [[f.q1.value, val("a1")], [f.q2.value, val("a2")]];
      }
      S.user = Object.assign({}, S.reg.d, { via: S.reg.via, secq: secq });
      store.set("epa-user", S.user); refreshAll(); back();
      return snack("Profile created — welcome to EmpowerPlus!");
    }
    if (kind === "rs-email") { S.rs.d.email = val("email"); S.rs.step = "otp"; rerender(1); setTimeout(function () { var o = $("[data-otp] input", top().el); if (o) o.focus(); }, 350); return snack("OTP sent to " + S.rs.d.email); }
    if (kind === "rs-otp") {
      var code = $$("[data-otp] input", f).map(function (i) { return i.value; }).join("");
      if (code.length < 6) return snack("Enter the 6-digit OTP");
      S.rs.step = "new"; return rerender(1);
    }
    if (kind === "rs-secq") {
      if (S.user && S.user.secq) {
        var bad = S.user.secq.some(function (q, i) { return q[1].trim().toLowerCase() !== val("a" + (i + 1)).toLowerCase(); });
        if (bad) { markErr(f.a1, "Answers don't match"); return snack("Those answers don't match. Please try again."); }
      }
      S.rs.d.mobile = val("mobile"); S.rs.step = "new"; return rerender(1);
    }
    if (kind === "profile") { S.user = Object.assign({}, S.user, { name: val("name"), mobile: val("mobile"), email: val("email"), org: val("org"), themes: $$("[data-multi].on", f).map(function (c) { return c.textContent; }) }); store.set("epa-user", S.user); refreshAll(); back(); return snack("Profile saved"); }
    if (kind === "feedback") {
      if (!$("[data-stars]", f).dataset.val) return snack("Please choose a rating");
      return replaceTop("done", { title: "Feedback", h: "Thank you!", t: "Your feedback helps make EmpowerPlus better for everyone.", draw: "smile" });
    }
  });

  /* predictive back: swipe from the left edge */
  (function edgeBack() {
    var x0 = null, dx = 0, el = null, peek = $("#peek");
    host.addEventListener("pointerdown", function (e) {
      var r = app.getBoundingClientRect(); if ((e.clientX - r.left) / S.scale > 22) return;
      if (!S.started || S.stacks[S.tab].length < 2 || sheetOpen) return;
      x0 = e.clientX; dx = 0; el = top().el; host.setPointerCapture(e.pointerId);
    });
    host.addEventListener("pointermove", function (e) {
      if (x0 === null) return; dx = Math.max(0, (e.clientX - x0) / S.scale); var k = Math.min(1, dx / 160);
      el.style.transform = "translateX(" + dx * .25 + "px) scale(" + (1 - k * .08) + ")"; el.style.borderRadius = 28 * k + "px"; el.style.overflow = "hidden";
      peek.style.opacity = k; peek.style.transform = "translateX(" + (k * 30 - 30) + "px)";
    });
    var end = function () {
      if (x0 === null) return; x0 = null; peek.style.opacity = 0; peek.style.transform = "";
      var cur = el; el = null;
      if (dx > 100) { back(); setTimeout(function () { cur.style.borderRadius = ""; }, 400); }
      else { cur.animate([{ transform: cur.style.transform }, { transform: "none" }], { duration: 250, easing: EM }); cur.style.transform = ""; cur.style.borderRadius = ""; }
    };
    host.addEventListener("pointerup", end); host.addEventListener("pointercancel", end);
  })();
  app.addEventListener("keydown", function (e) {
    var t = e.target;
    if (e.key === "Backspace" && t.closest && t.closest("[data-otp]") && !t.value && t.previousElementSibling) { e.stopPropagation(); t.previousElementSibling.focus(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" || (e.key === "Backspace" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); back(); } });

  /* =========================== CANVAS PANEL =========================== */
  function syncJump(name) { $$("[data-j]").forEach(function (b) { b.classList.toggle("on", b.dataset.j === name); }); }
  function jump(name) {
    closeSheet();
    if (name === "splash") return splash(function () { start(); });
    if (name === "onboarding") return splash(onboarding);
    var tabsMap = { home: 1, find: 1, learn: 1, events: 1, me: 1 };
    var where = { resource: "learn", event: "events", policies: "me", upload: "me", feedback: "me", helplines: "home", keysites: "me", voices: "home", login: "me", register: "me", reset: "me" };
    var t = tabsMap[name] ? name : where[name];
    if (!S.started) start(t);
    S.stacks[t] = [root(t)];
    if (S.tab !== t) tab(t); else { var old = host.lastElementChild; transition(old, S.stacks[t][0].el, "tab"); after(); }
    if (name === "resource") { S.learnTab = "library"; S.stacks.learn = [root("learn")]; var o2 = host.lastElementChild; transition(o2, S.stacks.learn[0].el, "none"); after(); setTimeout(function () { openResource("library", 2); }, 380); }
    else if (name === "event") setTimeout(function () { go("event", { id: "cpha" }); }, 200);
    else if (!tabsMap[name]) setTimeout(function () { go(name); }, 200); /* go() resets register/reset flows */
  }
  $$("[data-j]").forEach(function (b) { b.addEventListener("click", function () { jump(b.dataset.j); }); });
  $$("[data-theme]").forEach(function (b) { b.addEventListener("click", function () { setTheme(b.dataset.theme === "dark"); }); });

  /* =========================== BOOT =========================== */
  function fit() {
    if (innerWidth <= 600) { S.scale = 1; device.style.cssText = ""; return; }
    var W = 436, H = 916, s = Math.min(1, (innerHeight - 32) / H);
    S.scale = s; device.style.setProperty("--s", s.toFixed(3));
    device.style.margin = (-(H * (1 - s)) / 2) + "px " + (-(W * (1 - s)) / 2) + "px";
  }
  function clock() { var d = new Date(); $("#clock").textContent = d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }
  /* the frame must never scroll itself (focus / scrollIntoView could shift it) */
  [app, app.parentNode, host].forEach(function (n) { n.addEventListener("scroll", function () { if (n.scrollTop || n.scrollLeft) { n.scrollTop = 0; n.scrollLeft = 0; } }); });
  window.addEventListener("resize", fit); fit(); clock(); setInterval(clock, 20000);
  setTheme(S.dark);
  splash(store.get("epa-onb", false) ? function () { start(); } : onboarding);
  window.EPApp = { go: go, tab: tab, back: back, jump: jump, state: S };
})();
