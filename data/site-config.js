/* ==========================================================================
   Default Site Configuration — Sejal's Birthday Website (by Ankush)
   You can edit values via the Admin Panel (/admin.html) and export this file
   for permanent GitHub Pages publishing.
   ========================================================================== */

window.DEFAULT_SITE_CONFIG = {
  adminPasscode: "1402",
  requireChallenges: true,

  names: {
    herName: "Sejal",
    myName: "Ankush",
    brandLogo: "S ♥ A"
  },

  welcome: {
    kicker: "A Special Surprise",
    titlePrefix: "For My Dearest",
    subtitle: "Crafted with all my love — Ankush"
  },

  hero: {
    badge: "Made For Sejal • By Ankush",
    titlePrefix: "Happy Birthday,",
    subtitle:
      "In a universe of endless stars, you are my favorite light. Every moment with you feels like midnight velvet & rose petals."
  },

  countdown: {
    tag: "Counting Every Heartbeat",
    heading: "Birthday Countdown",
    subtitle: "Every second brings us closer to celebrating you, Sejal.",
    month: 12, // 1 = Jan ... 12 = Dec
    day: 25,   // 1 - 31
    hour: 0,
    minute: 0,
    bannerTitle: "It's Your Special Day, Sejal!",
    bannerMessage:
      "Happy Birthday, my love! May today wrap you in as much warmth, laughter, and magic as you bring into my life every single day."
  },

  gallery: {
    tag: "Captured Forever",
    heading: "Our Favorite Memories",
    subtitle: "Click any frame to admire the memory up close.",
    items: [
      {
        id: "mem-1",
        src: "./assets/photos/memory-1.svg",
        date: "Chapter I",
        title: "The Day Everything Changed",
        description: "The moment your smile became my favorite sight in the world."
      },
      {
        id: "mem-2",
        src: "./assets/photos/memory-2.svg",
        date: "Chapter II",
        title: "Midnight Conversations",
        description: "Hours felt like seconds whenever I was listening to your voice."
      },
      {
        id: "mem-3",
        src: "./assets/photos/memory-3.svg",
        date: "Chapter III",
        title: "Golden Hour Glow",
        description: "Even the sunset looks shy next to the way you light up a room."
      },
      {
        id: "mem-4",
        src: "./assets/photos/memory-4.svg",
        date: "Chapter IV",
        title: "Unstoppable Laughter",
        description: "Your laugh is still my favorite melody on repeat."
      },
      {
        id: "mem-5",
        src: "./assets/photos/memory-5.svg",
        date: "Chapter V",
        title: "Hand in Hand",
        description: "Through every quiet night and busy day, right beside you."
      },
      {
        id: "mem-6",
        src: "./assets/photos/memory-6.svg",
        date: "Chapter VI",
        title: "Here's to Forever",
        description: "So many more birthdays, adventures, and dreams ahead of us."
      }
    ]
  },

  letter: {
    tag: "From My Heart",
    heading: "A Letter For Sejal",
    subtitle: "Break the wax seal to unfold my birthday letter to you.",
    headerDate: "With All My Love",
    salutation: "My Dearest Sejal,",
    paragraphs: [
      "Happy Birthday to the girl who turned my ordinary days into my favorite love story. Every time you smile, the entire world softens, and every moment beside you feels like home.",
      "Thank you for your kindness, your patience, your little quirks, and the warmth you bring into my life without even trying. You deserve every ounce of happiness, every dream you whisper about, and a lifetime of reasons to laugh.",
      "No matter how many birthdays pass, I hope I always get to be the one cheering for you the loudest, holding your hand in the dark, and celebrating every version of you."
    ],
    signoff: "Forever yours,",
    signature: "Ankush"
  },

  challenges: {
    slide1TargetHearts: 3,
    slide2Quiz: {
      prompt: "Quick Love Check: What makes Ankush smile the fastest?",
      options: [
        "Sejal's smile",
        "Monday morning traffic",
        "Cold coffee",
        "Waiting in line"
      ],
      correctIndex: 0,
      hint: "Hint: Look at the name on the birthday banner!"
    },
    slide3RequiredViews: 2
  },

  giftBox: {
    tag: "Make A Wish",
    heading: "Your Birthday Surprise",
    subtitle: "Tap the gift box to unwrap what I saved for you.",
    badge: "VIP Birthday Pass",
    surprises: [
      {
        title: "One Magical Date Night",
        message:
          "Good for an entire evening planned just for you — your favorite dinner, dessert, late-night drive, and endless hugs from Ankush."
      },
      {
        title: "A Promise In Every Season",
        message:
          "No matter how busy life gets, I promise to always make time for our laughter, midnight talks, and holding your hand."
      },
      {
        title: "Your Wish, My Command",
        message:
          "Redeem this anytime for any small or big wish you have in mind today — from a cozy movie marathon to a surprise treat."
      },
      {
        title: "A Real Gift Waiting For You",
        message:
          "Look at me right now and smile, Sejal — because the real present from Ankush is waiting to be handed to you in person!"
      }
    ]
  },

  finale: {
    tag: "Chapter Complete",
    heading: "Happy Birthday, My Forever",
    message:
      "You unlocked every chapter, Sejal — just like you unlocked every corner of my heart. Here is to another year of us, brighter and sweeter than ever.",
    footerNote: "Forever & Always"
  },

  music: {
    title: "Our Song",
    subtitle: "Romantic Melody",
    mode: "synth", // "synth" | "custom" | "auto"
    src: ""
  }
};
