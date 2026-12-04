// ─────────────────────────────────────────────────────────────
//  EDIT ONLY THIS FILE to personalise the birthday surprise.
// ─────────────────────────────────────────────────────────────

export const CONFIG = {
  // Her name – shown on the cake and the card.
  name: "Sneka",

  // Her nickname – used in the greetings, the quiz result and the letter.
  nick: "Gundu",

  // How you sign the letter.
  from: "Your favourite troublemaker",

  // ── Opening lock: she must tell YOUR birthday (day + month) ──
  myBirthday: { day: 7, month: 1 }, // 7 January

  // ── Countdown to HER birthday (India time) ──
  herBirthday: "2026-12-10T00:00:00+05:30", // 10 December, 12:00 AM India time
  countdownMsg: "Marakkaama intha countdown mudiyumbodhu inga vandhu paaru… unakkaga oru gift vechirukken 🎁",

  // Her answers are mailed to you when she opens the letter (Web3Forms, free). The key is public by design:
  // it can only send mail to your address. Empty = no mail.
  notifyKey: "6370a8ba-a714-4812-bbaa-723be40ff988",

  // Testing only: shows a Skip button on the countdown. Set to false before she sees it.
  showSkip: true,

  // How many candles on the cake (1–12 looks best).
  candles: 5,

  // ── After the cake: the big "once again" wish under the heart tree ──
  treeLine: "en {name} madam 💗",

  // ── After the candles: the knife cuts a slice, then this popup ──
  // Each No goes to the next stage; on the last stage the No button says yes 😌
  piece: {
    emoji: "🍰",
    q: "First piece enakku tharuviya, thara maattiya? 🥺",
    sub: "Birthday girl kaiyaala first piece… adhu romba special",
    yes: "Tharuven 🥰",
    no: "Tara maatten 😄",
    noStages: [
      { emoji: "😤", q: "Ennadhu?! Tara maattiya? 😤", sub: "Birthday girl oru cake kuda thara maattiya? Half piece aavadhu kudu 🥺", no: "Mudiyaadhu 😄" },
      { emoji: "😭", q: "Please… oru chinna piece mattum 🥺", sub: "Illana inga ukkaandhu azhuven 😭", no: "Azhu, paravaala 😂" },
      { emoji: "🐍", q: "Snake nu sariyaa dhaan peru vechirukken 🐍", sub: "Seri deal: en birthday ku unakku 2 piece tharen 🤝", no: "Appavum mudiyaadhu 😄" },
      { emoji: "🥲", q: "Sari, cake full ah nee ye saapidu…", sub: "Naan inga paathukitte irukken 🥲", no: "Sari sari, tharuven 😌" },
    ],
    // after a few No-s she finally gives it
    thanksAfterNo: { emoji: "😂", q: "Ha! Kadaisila kuduthutta… Thank you {name} madam 💖", sub: "Ivlo build up ku apram kidacha piece, romba special 😄" },
    thanks: { emoji: "🥹", q: "Thank you {name} madam… 💖", sub: "Un kaiyaala first piece kudu enaku… idhuvae enakku periya gift mathiri 💗" },
  },

  // ── "Do you love me?" – the REAL final question, after the quiz.
  // Every No brings the next stage; on the last one the No button runs away.
  love: [
    { emoji: "🥺", q: "Do you love me? Unmaiya mattum sollu! 😂", sub: "Sorry, adhu kadaisi kelvi illa… IDHU dhaan real final kelvi 😏" },
    { emoji: "😳", q: "Ennadhu, No va?! 😳", sub: "Kai thavari click aayiduchu nu theriyum… innoru thadavai yosi 🥺" },
    { emoji: "😢", q: "Snake, olunga yosichu sollu!", sub: "Paaru, Yes button evlo perusa aagiruchu nu 😂" },
    { emoji: "😏", q: "Sari, No va click pannu paappom!", sub: "Mudinja pidi 😄" },
  ],
  // the No button says these while it runs away
  noLabels: ["Pakka va? 🤨", "Sure ah? 😏", "Yosi 🤔", "Venaam 😭", "Please 🥺", "Tired 😩"],
  // little bubbles left behind where the No button was
  taunts: ["Confirm ah No va? 😄", "No na sollura? Again itha pidi paappom 😂", "Too slow snake 🐢", "Nope 🙅‍♀️", "Aiyo 🤭", "Innum try pannu 😆", "Mudiyaadhu 😄"],
  loveYes: { emoji: "🥰", q: "I know rii {nick}, unakku enna pidikkum nu theriyum 😊", sub: "" },

  // ── Funny questions (Tanglish) ──────────────────────────────
  // tag: "me" = she picks herself, "you" = she picks you, "us" = the cute option (decides the result)
  // react: the funny reply shown after she taps. retry: true = "wrong answer", she has to pick again 😂
  // type: "meter" = swipe love meter 0–100%
  quiz: [
    {
      emoji: "🥹", q: "Naan unakku Favourite Person ah?",
      a: [
        { t: "Aamaa, obviously 😎", tag: "you", react: "Theriyum theriyum, sumaa confirm panninen 😌" },
        { t: "Konjam doubtu 🤔", tag: "me", react: "Doubt ah?! Birthday nu paakama sanda poduven 😤" },
        { t: "Favourite illa… ore person nee thaan ❤️", tag: "us", react: "Aiyo, Thanks ❤️" },
      ],
    },
    {
      emoji: "💘", q: "Naan unakku evlo pidikkum? 1–100%", type: "meter",
      hint: "Heart ah swipe panni score podu 👉",
      comments: [
        [0, "Enna?! 0%-ah? Naan ippove azhuven 😭"],
        [1, "Itha vida en phone battery ae adhigam 😤"],
        [21, "Hmm… konjam thaan pidikkuma? 🥲"],
        [41, "Paravaala, pass mark vaangitten 😅"],
        [61, "Ooh nalla score! 😍"],
        [81, "Almost full! Innum konjam mela 🥹"],
        [100, "100%! Avlo paasam ah en mela… 🥹"],
      ],
    },
    {
      emoji: "🎂", q: "Un Birthday wish la naan irukkena?",
      a: [
        { t: "Aamaa, first wish ae nee thaan 🥰", tag: "us", react: "Ayyo, cha… thank you 🥹" },
        { t: "Illa, wish la ni ila", tag: "me", react: "Edhu, wish la na ila ya? 😭" },
        { t: "Secret! Sonna wish nadakkaadhu 🤫", tag: "you", react: "Sari sari, aana kandippa naan thaan irupen 😏" },
      ],
    },
    {
      emoji: "🎁", q: "Unakku gift venuma illa naan venuma?",
      a: [
        { t: "Gift thaan 🎁", tag: "me", react: "Sari gift tharen… aana adha naan dhaan nerla vandhu kudupen 😎" },
        { t: "Nee thaan venum ❤️", tag: "you", react: "Gift saved! Naan thaan un gift 🥳" },
        { t: "Rendum venum 😌", tag: "us", react: "Sneka madam kekkum podhu illa nu solla mudiyuma? 👑" },
      ],
    },
    {
      emoji: "🤔", q: "Kadaisiya oru kelvi… na unakku Special Person ah illa saadharana Person ah? 😂❤️",
      a: [
        { t: "Special Person ❤️", tag: "us", react: "Correct answer! 100 marks 💯" },
        { t: "Saadharana Person 😏", tag: "me", retry: true, react: "Wrong answer! Thirumba sollu 😤" },
        { t: "Romba romba Special? 🙄", tag: "you", react: "Unmaiya va? 🥹" },
      ],
    },
  ],

  // Result shown for the tag she picked most. {name} / {nick} become her name / nickname.
  // Quiz result: the same card for every answer
  result: { emoji: "💞", title: "Best Friend + Best Partner" },
  resultHeart: "Intha konja varushama nee enakku ellamae va irundhirukka… nalla friend ah, eppavum en kooda irundha. Enakku kidaicha best friend nee thaan {name}… naan unna eppavum maraka maatten 💗",
  resultAll: {
    title: "Enakku ellamae nee dhaan 💗",
    text: "Snake, un ella answer layum naan iruppen nu ninaikkiren… en life la nee irukka maadhiriyae. Ellathukkum thanks… un kooda irundha appo dhaan en life oda best memory ah irukkum, eppovum 🥹",
  },
  resultSorry: "Naan kovathula edhaachu solli irundha… adhu kovathula sonnadhu mattum thaan, manasula irundhu sonnadhu illa. Naan edhaachu thappu pannirundha, sorry ellathukum 🥺🙏",

  // ── Official birthday report (big number + finding) ─────────
  report: [
    { big: "100%", text: "En life ah care panni, enna purinjukitta friend. Ithula doubt ae illa 😊" },
    { big: "∞", text: "Ethana sanda, ethana vaati kochukittom… aana oruthara oruthar vittu kuduthadhe illa ❤️" },
    { big: "1", text: "Enakku kidacha best friend. Athu nee dhaan, snake 😄" },
  ],

  // ── Final card ──────────────────────────────────────────────
  // Each string is one paragraph of the love letter. {nick} becomes her nickname.
  letter: [
    "En life la nee irukkurathukku romba thanks. Enakku neraya friends irukkanga... Aana enakku nu en life ah care panni, enna purinjukittu, enakku support ah irukkura friend na adhu nee dhaan. Eppovume! ♥️",
    "Namma rendu perum neraya sanda pottiruppom, neraya vaati kochukittu pesama kooda irundhiruppom. Aana evlo sanda vandhaalum namma rendu perum oruthara oruthar vittu kuduthadhu illa. Adhu dhaan namma...",
    "Nee en life ku kidacha oru gift. En feelings ellathayum perfect ah express panna enakku theriyama irukkalam. Aana onnu mattum solluren... Enakku unaya romba romba pidikkum! ❤️",
    "Eppovume ini unakku naan support ah iruppen, un kooda sanda poduven, unna kalaippen, un mela care ah iruppen. Ippadiye unakku torture kuduthuttu innum neraya birthdays un kooda celebrate pannanum! 😂",
    "Idhellam nadakkuma nu theriyala... Aana adhukaga naan kandippa try pannuven.",
    "Yen sandaiyum nee dhaan, yen love um nee dhaan... ♥️",
    "Once again Happy Birthday snake! 🥳❤️ Eppovume happy ah iru, nalla sirichukitte iru.",
  ],

  // Shown after the letter, when she taps “One more thing…”.
  finalSurprise: "Again, Happy Birthday 🤗",
};
