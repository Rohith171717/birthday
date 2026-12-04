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

  // How many candles on the cake (1–12 looks best).
  candles: 5,

  // ── After the cake: the big "once again" wish under the heart tree ──
  treeLine: "my lovely {name} madam 💗",

  // ── "Do you love me?" – every No brings the next stage; on the last one the No button runs away ──
  love: [
    { emoji: "🥺", q: "Do you love me? Unmaiya mattum sollu! 😂", sub: "Olunga yosichu click pannu…" },
    { emoji: "😳", q: "Ennadhu, No-va?! 😳", sub: "Innoru thadavai yosi… en moonjiya paaru 🥺" },
    { emoji: "😢", q: "{nick}, olunga yosichu sollu!", sub: "Last chance… correct-a choose pannu 😤" },
    { emoji: "😭", q: "{name} madam, please Yes sollunga!", sub: "No button-ae tired aagiduchu 😂" },
  ],
  loveYes: { emoji: "🥰", q: "Theriyum! Nee ennai romba love pannura 🥰", sub: "Naanum thaan {nick}, eppovume 💗" },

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
        { t: "Favourite illa… ore person nee thaan ❤️", tag: "us", react: "Aiyo, vetkam varudhu 🙈" },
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
        [100, "100%! Naan thaan world-oda lucky person 🥰"],
      ],
    },
    {
      emoji: "🎂", q: "Un Birthday wish-la naan irukkena?",
      a: [
        { t: "Aamaa, first wish-ae nee thaan 🥰", tag: "us", react: "Ayyo, enakku birthday illama ae gift kedachiduchu 🎁" },
        { t: "Illa, wish-la biryani thaan 🍗", tag: "me", react: "Biryani-kku naan second place-ah? 😭" },
        { t: "Secret! Sonna wish nadakkaadhu 🤫", tag: "you", react: "Sari sari, aana kandippa naan thaan irupen 😏" },
      ],
    },
    {
      emoji: "😤", q: "Yaaru first kovapaduva?",
      a: [
        { t: "Naan thaan 🙋‍♀️", tag: "me", react: "Unmaiya othukittadhukku oru chocolate 🍫" },
        { t: "Nee thaan 👉", tag: "you", react: "Naan kovapadala… konjam sound jaasthi, avlo thaan 😂" },
        { t: "Battery low aana rendu perum 😂", tag: "us", react: "100% correct. Charger-ae namma peace-maker 🔌" },
      ],
    },
    {
      emoji: "🍕", q: "Naan un food-a thirudina?",
      a: [
        { t: "Mannichuduven 🥺", tag: "you", react: "Appo daily thiruduven, ok-va? 😋" },
        { t: "Sanda poduven 😤", tag: "me", react: "Food-kku sanda… ennakku illa, food-kku 😂" },
        { t: "Adutha thadavai unnodadha naan thiruduven 😏", tag: "us", react: "Perfect couple = food thieves 🍟" },
      ],
    },
    {
      emoji: "🎁", q: "Unakku gift venuma illa naan venuma?",
      a: [
        { t: "Gift thaan 🎁", tag: "me", react: "Sari gift tharen… aana naan free-a pack-la varuven 😎" },
        { t: "Nee thaan venum ❤️", tag: "you", react: "Gift saved! Naan thaan un gift 🥳" },
        { t: "Rendum venum, greedy queen 👑", tag: "us", react: "Queen kekkum podhu illa nu solla mudiyuma? 👑" },
      ],
    },
    {
      emoji: "🤔", q: "Kadaisiya oru kelvi… naan unakku Special Person-ah illa saadharana Person-ah? 😂❤️",
      a: [
        { t: "Special Person ❤️", tag: "us", react: "Correct answer! 100 marks 💯" },
        { t: "Saadharana Person 😏", tag: "me", retry: true, react: "Wrong answer! Thirumba sollu 😤" },
        { t: "Romba romba Special, ithu kooda theriyaadha? 🙄", tag: "you", react: "Theriyum, sumaa kettu sandhosa pattukitten 😌" },
      ],
    },
  ],

  // Result shown for the tag she picked most. {name} / {nick} become her name / nickname.
  results: {
    me: {
      emoji: "👑",
      title: "Certified Queen",
      text: "{nick}, indha relationship-a nee thaan run panra… naan just snacks vaangittu varra assistant 😂",
    },
    you: {
      emoji: "🍯",
      title: "Too Sweet To Handle",
      text: "{nick}, ellaa credit-um enakke kuduthutta. Konjam suspicious-a irukku… but ok, love you more 😘",
    },
    us: {
      emoji: "💞",
      title: "Perfect Chaos Couple",
      text: "{nick}, naama rendu perum same drama, same pasi, same love. Scientists confused, naan illa 😌",
    },
  },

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
