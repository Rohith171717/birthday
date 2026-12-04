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
    { emoji: "🥺", q: "Do you love me?", sub: "Choose wisely…" },
    { emoji: "😳", q: "Please think again!", sub: "Are you sure? Look at my face 🥺" },
    { emoji: "😢", q: "Think once again, {nick}!", sub: "One more chance… choose properly 😤" },
    { emoji: "😭", q: "{name} madam, please say yes!", sub: "The No button is tired now 😂" },
  ],
  loveYes: { emoji: "🥰", q: "I knew it! You love me a lot 🥰", sub: "Same here, {nick}. Always. 💗" },

  // ── Quiz ────────────────────────────────────────────────────
  // Every answer has a "tag": "me" = she picks herself,
  // "you" = she picks you, "us" = the cute / funny option.
  // The result at the end depends on which tag she picked most.
  quiz: [
    {
      emoji: "💘", q: "Who is more romantic?",
      a: [
        { t: "Me 😎", tag: "me" },
        { t: "Obviously you 😂", tag: "you" },
        { t: "Both of us ❤️", tag: "us" },
      ],
    },
    {
      emoji: "😤", q: "Who gets angry first?",
      a: [
        { t: "Me", tag: "me" },
        { t: "You", tag: "you" },
        { t: "Battery low – both 😂", tag: "us" },
      ],
    },
    {
      emoji: "🙏", q: "Who says sorry first?",
      a: [
        { t: "Me, always!", tag: "me" },
        { t: "You (rare event)", tag: "you" },
        { t: "Whoever wants food first 😂", tag: "us" },
      ],
    },
    {
      emoji: "🍕", q: "If I steal your food?",
      a: [
        { t: "I'll forgive you", tag: "you" },
        { t: "I'll fight you", tag: "me" },
        { t: "I'll steal yours next time", tag: "us" },
      ],
    },
    {
      emoji: "💖", q: "How much do you love me?",
      a: [
        { t: "A little", tag: "me" },
        { t: "A lot", tag: "you" },
        { t: "No limit ❤️", tag: "us" },
      ],
    },
  ],

  // Result shown for the tag she picked most. {name} / {nick} become her name / nickname.
  results: {
    me: {
      emoji: "👑",
      title: "Certified Queen",
      text: "{nick}, you think you run this relationship… and honestly? You do. I just live here and bring snacks.",
    },
    you: {
      emoji: "🍯",
      title: "Too Sweet To Handle",
      text: "{nick}, you gave me ALL the credit. Suspicious… but I'll take it. Love you more anyway.",
    },
    us: {
      emoji: "💞",
      title: "Perfect Chaos Couple",
      text: "{nick}, we're equally dramatic, equally hungry and equally in love. Scientists are confused. I'm not.",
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
