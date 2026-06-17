/* =================================================================
   💖  DEFAULT SETTINGS  💖
   You can edit these here, OR use the in-website settings menu
   (the ⚙ button on the title screen) which saves to the device
   and is remembered next time.
   ================================================================= */

const DEFAULT_CONFIG = {

  /* --- Basic details ------------------------------------------- */
  herName: "Maariyah",          // her name (used in speech & messages)
  yourName: "Me",               // your name
  birthdayAge: "22",            // e.g. "23" — leave "" to hide

  // The little message on the very first (title) screen
  titleSubtitle: "Press START for your birthday adventure 💝",

  /* --- YOU: the pixel boy character ---------------------------- */
  npc: {
    skin:      "#e8b98c",   // light asian skin tone
    skinShade: "#d49e72",
    hair:      "#3a2417",   // wavy hair
    hairShade: "#2a1810",
    shirt:     "#5b8dd6",
    shirtShade:"#3f6cb0",
  },

  /* --- HER: the pixel girl character (Maariyah) ---------------- */
  girl: {
    skin:      "#f0c9a0",
    skinShade: "#dcb084",
    hair:      "#241712",   // long dark hair
    hairShade: "#160d0a",
    shirt:     "#ff7aa8",   // pink top
    shirtShade:"#e2588c",
  },

  /* =================================================================
     LEVEL 1 — "The Memory Match" (Trivia about your relationship)
       - q: the question
       - options: a list of 4 answers
       - answer: position of the CORRECT answer (0,1,2 or 3)
     ================================================================= */
  trivia: {
    intro: "Hey Maariyah! Answer these about us 😏",
    thinkMin: 2,        // boy "thinks" for a random number of seconds
    thinkMax: 8,        // between thinkMin and thinkMax before reacting
    thinkingLine: "Hmm... let me think 🤔",
    correctLine: "You're correct {name}!",   // {name} becomes her name
    wrongLine: "Aw... that's not it 💔",
    // tip: answer: -1 means EVERY option is accepted as correct
    questions: [
      {
        q: "Where did we first meet?",
        options: ["Cat Cafe", "Westfield", "Black Car", "Ilford Station"],
        answer: 2,
      },
      {
        q: "What food do I absolutely hate?",
        options: ["Sushi", "Ice cream", "Pizza", "Ravioli"],
        answer: 3,
      },
      {
        q: "What's the first movie we watched?",
        options: ["Five Nights at Freddy's", "Barbie", "Puss In Boots", "Spiderman"],
        answer: 2,
      },
      {
        q: "What's my favourite cuisine?",
        options: ["Turkish", "English", "Indian", "Chinese"],
        answer: 3,
      },
      {
        q: "Where was our first kiss?",
        options: ["Westfield", "Ilford", "Outside Goldsmiths", "In car near Westfield"],
        answer: 2,
      },
      {
        q: "Where do I want to travel the most with you?",
        options: ["Japan", "LA", "Croatia", "Switzerland"],
        answer: 0,
      },
      {
        q: "What's my favourite story game?",
        options: ["Paper Mario", "Mario 64", "Zelda", "Pokemon"],
        answer: 0,
      },
      {
        q: "What's my most annoying habit? (I'll see this and try my best to fix)",
        options: [
          "Farting on voicenotes",
          "Pushing it too far with play fights",
          "Teasing you too much",
          "Calling you slow",
        ],
        answer: -1, // any answer is accepted — I just want to know which 😅
      },
      {
        q: "What age did we first get together?",
        options: ["17", "18", "19", "20"],
        answer: 1,
      },
      {
        q: "If you're having the worst day, everyone hates you and you're left alone with no one to turn to, who will be there for you?",
        options: ["Me", "Me", "Me", "Me"],
        answer: -1, // every option is correct 💖
      },
    ],
  },

  /* =================================================================
     LEVEL 2 — "Matching Hearts" (match the PHOTOS)
     Each entry is one image that appears on TWO cards — match them!
       - img: a link to a photo (replace these with your own photos!)
       - memory: message shown when she matches the pair (optional)
     Tip: upload photos to https://imgur.com or https://postimages.org
     and paste the direct image links here. Pick 6 for a 4x3 board.
     ================================================================= */
  matching: {
    intro: "Flip the cards and match our photos together! 💞",
    pairs: [
      { img: "https://i.ibb.co/whHFr06s/2.png", memory: "" },
      { img: "https://i.ibb.co/vxSZ54bm/3.png", memory: "" },
      { img: "https://i.ibb.co/TxNx7qwt/4.png", memory: "" },
      { img: "https://i.ibb.co/BK21XZjb/5.png", memory: "" },
      { img: "https://i.ibb.co/93h7xXRt/6.png", memory: "" },
      { img: "https://i.ibb.co/ycCrLLMq/Untitled.png", memory: "" },
    ],
  },

  /* =================================================================
     LEVEL 3 — "Catch My Love" (catch falling hearts)
     ================================================================= */
  catch: {
    intro: "Move the basket and catch my hearts! Catch 15 to win 💘 (avoid the broken ones!)",
    goal: 15,
    lives: 3,
  },

  /* =================================================================
     THE FINALE — the love letter she unlocks at the end
     Use \n for a new line. Write from your heart 💌
     ================================================================= */
  finale: {
    title: "Happy 22nd Birthday 🎂",
    letter:
      "I'm sorry you're going through so much stress, I hope in the middle of " +
      "the fire you know that there's always someone who will hold your hand. " +
      "I believe in you, and you are always allowed to call me when it's too much.\n\n" +
      "We're both the fire of each other's loins but we will be there for each " +
      "other until the end of the world.\n\n" +
      "I love you. Happy 22nd birthday. 💖",
    signoff: "— Forever yours",
  },

};
