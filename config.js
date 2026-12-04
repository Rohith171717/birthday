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

  // Testing only: shows a Skip button on the countdown. Set to false before she sees it.
  showSkip: true,

  // How many candles on the cake (1–12 looks best).
  candles: 5,

  // ── After the cake: the big "once again" wish under the heart tree ──
  treeLine: "en lovely {name} madam 💗",

  // ── After the candles: the knife cuts a slice, then this popup ──
  // Each No goes to the next stage; on the last stage the No button says yes 😌
  piece: {
    emoji: "🍰",
    q: "First piece enakku tharuviya, tara maattiya? 🥺",
    sub: "Birthday girl kaiyaala first piece… adhu romba special",
    yes: "Tharuven 🥰",
    no: "Tara maatten 😜",
    noStages: [
      { emoji: "😤", q: "Ennadhu?! Tara maattiya? 😤", sub: "Birthday girl oru cake kuda thara maattiya? Half piece-aavadhu kudu 🥺", no: "Mudiyaadhu 😝" },
      { emoji: "😭", q: "Please… oru chinna piece mattum 🥺", sub: "Illana inga ukkaandhu azhuven 😭", no: "Sari, tharuven 😌" },
    ],
    thanks: { emoji: "🥹", q: "Aww! Thank you {name} madam… 💖", sub: "Un kaiyaala first piece… idhuvae enakku periya gift 💗" },
  },

  // ── "Do you love me?" – the REAL final question, after the quiz.
  // Every No brings the next stage; on the last one the No button runs away.
  love: [
    { emoji: "🥺", q: "Do you love me? Unmaiya mattum sollu! 😂", sub: "Sorry, adhu kadaisi kelvi illa… IDHU dhaan real final kelvi 😏" },
    { emoji: "😳", q: "Ennadhu, No-va?! 😳", sub: "Kai thavari click aayiduchu-nu theriyum… innoru thadavai yosi 🥺" },
    { emoji: "😢", q: "{nick}, olunga yosichu sollu!", sub: "Paaru, Yes button evlo periya-aagiduchu 😂" },
    { emoji: "😏", q: "Sari, No-va click pannu paappom!", sub: "Mudinja pidi 😜" },
  ],
  // the No button says these while it runs away
  noLabels: ["Pakka-va? 🤨", "Sure-a? 😏", "Yosi 🤔", "Venaam 😭", "Please 🥺", "Tired 😩"],
  // little bubbles left behind where the No button was
  taunts: ["Hehe 😜", "Pidi paappom 😂", "Too slow 🐢", "Nope 🙅‍♀️", "Aiyo 🤭", "Innum try pannu 😆", "Mudiyaadhu 😝"],
  loveYes: { emoji: "🥰", q: "Theriyum! Unakku enna pidikkum-nu 🥰", sub: "Naanum thaan {nick}, eppovume 💗" },

  // ── Funny questions (Tanglish) ──────────────────────────────
  // tag: "me" = she picks herself, "you" = she picks you, "us" = the cute option (decides the result)
  // react: the funny reply shown after she taps. retry: true = "wrong answer", she has to pick again 😂
  // type: "meter" = swipe love meter 0–100%
  quiz: [
    {
      emoji: "🥹", q: "Naan unakku Favourite Person-ah?",
      a: [
        { t: "Aamaa, obviously 😎", tag: "you", react: "Theriyum theriyum, sumaa confirm panninen 😌" },
        { t: "Konjam doubt-u 🤔", tag: "me", react: "Doubt-ah?! Birthday-nu paakama sanda poduven 😤" },
        { t: "Favourite illa… ore person nee thaan ❤️", tag: "us", react: "Aiyo, Thanks 🙈" },
      ],
    },
    {
      emoji: "💘", q: "Naan unakku evlo pidikkum? 1–100%", type: "meter",
      hint: "Heart-a swipe panni score podu 👉",
      comments: [
        [0, "Enna?! 0%-ah? Naan ippove azhuven 😭"],
        [1, "Itha vida en phone battery-ae adhigam 😤"],
        [21, "Hmm… konjam thaan pidikkuma? 🥲"],
        [41, "Paravaala, pass mark vaangitten 😅"],
        [61, "Ooh nalla score! 😍"],
        [81, "Almost full! Innum konjam mela 🥹"],
        [100, "100%! Avlo paasam-ah en mela… 🥹"],
      ],
    },
    {
      emoji: "🎂", q: "Un Birthday wish-la naan irukkena?",
      a: [
        { t: "Aamaa, first wish-ae nee thaan 🥰", tag: "us", react: "Ayyo, cha… thank you 🥹" },
        { t: "Illa, wish-la ni ila", tag: "me", react: "Edhu, wish la na ila ya? 😭" },
        { t: "Secret! Sonna wish nadakkaadhu 🤫", tag: "you", react: "Sari sari, aana kandippa naan thaan irupen 😏" },
      ],
    },
    {
      emoji: "🎁", q: "Unakku gift venuma illa naan venuma?",
      a: [
        { t: "Gift thaan 🎁", tag: "me", react: "Sari gift tharen… aana adha naan dhaan nerla vandhu kudupen 😎" },
        { t: "Nee thaan venum ❤️", tag: "you", react: "Gift saved! Naan thaan un gift 🥳" },
        { t: "Rendum venum 😌", tag: "us", react: "Sneka madam kekkum podhu illa-nu solla mudiyuma? 👑" },
      ],
    },
    {
      emoji: "🤔", q: "Kadaisiya oru kelvi… na unakku Special Person-ah illa saadharana Person-ah? 😂❤️",
      a: [
        { t: "Special Person ❤️", tag: "us", react: "Correct answer! 100 marks 💯" },
        { t: "Saadharana Person 😏", tag: "me", retry: true, react: "Wrong answer! Thirumba sollu 😤" },
        { t: "Romba romba Special? 🙄", tag: "you", react: "Unmaiya va? 🥹" },
      ],
    },
  ],

  // Result shown for the tag she picked most. {name} / {nick} become her name / nickname.
  // text = the opening line for that result; resultHeart + resultSorry are added under every result.
  results: {
    me: {
      emoji: "😜",
      title: "Kalaai Best Friend",
      text: "{nick}, nee kalaaichaalum, sanda pottaalum… nee thaan en best friend 😂",
    },
    you: {
      emoji: "🥰",
      title: "En Ellamae Nee Thaan",
      text: "{nick}, un ella answer-layum naan irukken… en life-la nee irukka maadhiriyae 💗",
    },
    us: {
      emoji: "💞",
      title: "Best Friend + Best Partner",
      text: "{nick}, un answers ellam paartha… naama rendu perum eppavum oru semma team-nu theriyudhu 💞",
    },
  },
  resultHeart: "Intha konja varushama nee enakku ellamae-va irundhirukka… nalla friend-a, nalla partner-a, eppavum en kooda irundha. Enakku kidaicha best friend nee thaan {nick}. Unna naan eppavum maraka maatten 💗",
  resultSorry: "Naan kovathula edhaachu sonnirundha… adhu kovathula sonnadhu mattum thaan, manasula irundhu sonnadhu illa. Naan edhaachu thappu pannirundha, sorry {nick} 🥺🙏",

  // ── Official birthday report (big number + finding) ─────────
  report: [
    { big: "100%", text: "Beautiful. Even when you say, “I look terrible.”" },
    { big: "∞", text: "Times you can steal my food. Still not breaking up." },
    { big: "1", text: "Person who can make my day better just by texting “hey”. You." },
  ],

  // ── Final card ──────────────────────────────────────────────
  // Each string is one paragraph of the love letter. {nick} becomes her nickname.
  letter: [
    "Happy Birthday, my favourite person — my {nick}! ❤️",
    "I hope this year brings you happiness, good health, big smiles and everything your heart is wishing for.",
    "Thank you for being you — for your smile, your silly moments, your little dramas and all the memories we keep making.",
    "I may not be perfect at expressing everything, but one thing is certain: you are very special to me. I want to keep making you smile, supporting your dreams and annoying you for many birthdays to come. 😜",
    "Today is your day. Eat your favourite food, take lots of pictures, enjoy every second and remember how loved you are.",
    "Happy Birthday, my girl. I love you! 💕",
  ],

  // Shown after the letter, when she taps “One more thing…”.
  finalSurprise: "P.S. Your birthday gift includes unlimited hugs. Terms and conditions: no expiry. 🤗",
};
