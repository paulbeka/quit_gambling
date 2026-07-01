import {
  Activity,
  BlockingStep,
  DailyAnchor,
  MoneyDestination,
  MoneyLesson,
  RiskWindow,
} from "@/types/domain";

export const riskWindows: RiskWindow[] = [
  {
    id: "friday-night",
    label: "Friday night",
    day: "Friday",
    startTime: "19:00",
    endTime: "23:00",
    triggerType: "night",
  },
  {
    id: "saturday-sport",
    label: "Saturday football / sport",
    day: "Saturday",
    startTime: "12:00",
    endTime: "17:00",
    triggerType: "sport",
  },
  {
    id: "payday",
    label: "Payday",
    day: "Friday",
    startTime: "17:00",
    endTime: "22:00",
    triggerType: "payday",
  },
  {
    id: "late-night",
    label: "Late at night",
    day: "Saturday",
    startTime: "22:00",
    endTime: "01:00",
    triggerType: "night",
  },
  {
    id: "after-work",
    label: "After work",
    day: "Wednesday",
    startTime: "17:30",
    endTime: "20:00",
    triggerType: "work",
  },
  {
    id: "alone",
    label: "When I feel alone",
    day: "Sunday",
    startTime: "18:00",
    endTime: "21:00",
    triggerType: "alone",
  },
  {
    id: "stressed",
    label: "When I am stressed",
    day: "Thursday",
    startTime: "18:00",
    endTime: "21:00",
    triggerType: "stress",
  },
  {
    id: "custom",
    label: "Custom day and time",
    day: "Monday",
    startTime: "18:00",
    endTime: "20:00",
    triggerType: "custom",
  },
];

export const activities: Activity[] = [
  { id: "gym", name: "Gym", category: "move", approximateTime: "1 hour" },
  { id: "run", name: "Run", category: "move", approximateTime: "30 minutes" },
  { id: "football", name: "Football", category: "move", approximateTime: "1 hour" },
  { id: "climbing", name: "Climbing", category: "move", approximateTime: "90 minutes" },
  { id: "walk", name: "Long walk", category: "move", approximateTime: "45 minutes" },
  { id: "class", name: "Exercise class", category: "move", approximateTime: "1 hour" },
  { id: "call", name: "Call someone", category: "meet", approximateTime: "20 minutes" },
  { id: "dinner", name: "Dinner with a friend", category: "meet", approximateTime: "2 hours" },
  { id: "board-games", name: "Board games", category: "meet", approximateTime: "2 hours" },
  { id: "gaming", name: "Gaming with friends", category: "meet", approximateTime: "90 minutes" },
  { id: "quiz", name: "Pub quiz", category: "meet", approximateTime: "2 hours" },
  {
    id: "language",
    name: "Language exchange",
    category: "meet",
    approximateTime: "1 hour",
  },
  { id: "cooking", name: "Cooking", category: "build", approximateTime: "1 hour" },
  { id: "coding", name: "Coding", category: "build", approximateTime: "1 hour" },
  { id: "music", name: "Music", category: "build", approximateTime: "45 minutes" },
  { id: "learning", name: "Learning", category: "build", approximateTime: "30 minutes" },
  { id: "reading", name: "Reading", category: "build", approximateTime: "30 minutes" },
  { id: "drawing", name: "Drawing", category: "build", approximateTime: "45 minutes" },
  {
    id: "personal-project",
    name: "Personal project",
    category: "build",
    approximateTime: "1 hour",
  },
  {
    id: "decide-later",
    name: "I will decide later",
    category: "build",
    approximateTime: "Before the risky time",
  },
];

export const moneyDestinations: MoneyDestination[] = [
  {
    id: "life_first",
    title: "Life first",
    description: "Rent, food, bills, debt, or something essential.",
  },
  {
    id: "buffer",
    title: "A small buffer",
    description: "Emergency savings for unexpected costs.",
  },
  {
    id: "something_real",
    title: "Something real",
    description: "A hobby, meal, class, trip, or activity that supports your routine.",
  },
  {
    id: "future_money",
    title: "Future money",
    description: "Long-term savings or investing education.",
  },
  {
    id: "debt_support",
    title: "Debt support",
    description: "A practical step toward handling high-cost debt.",
  },
];

export const amountRanges = [
  { id: "under-10", label: "Under GBP 10", amount: 10 },
  { id: "10-25", label: "GBP 10-25", amount: 25 },
  { id: "25-50", label: "GBP 25-50", amount: 50 },
  { id: "50-100", label: "GBP 50-100", amount: 100 },
  { id: "over-100", label: "Over GBP 100", amount: 120 },
  { id: "prefer-not", label: "Prefer not to say", amount: undefined },
];

export const blockingSteps: BlockingStep[] = [
  {
    id: "gamstop",
    title: "GAMSTOP",
    explanation: "A free UK self-exclusion service for gambling websites and apps licensed in Great Britain.",
    helpsWith: "It can stop access to many online gambling accounts once your exclusion is active.",
    limitations: "It may not cover unlicensed websites, retail gambling, or every route to gambling.",
    estimatedSetupTime: "About 10 minutes",
    guidance: [
      "Set aside a calm moment with your personal details ready.",
      "Choose the exclusion length that gives you useful distance.",
      "Keep a note that you have completed it inside Reclaim.",
    ],
    externalLinkLabel: "Open GAMSTOP setup placeholder",
    status: "not_yet",
  },
  {
    id: "bank_block",
    title: "Bank gambling-payment block",
    explanation: "Many UK banks let you block card payments to gambling merchants.",
    helpsWith: "It adds friction when an urge meets your payment card.",
    limitations: "Every bank is different, and some blocks can be turned off after a delay.",
    estimatedSetupTime: "About 5 minutes",
    guidance: [
      "Open your banking app and search for gambling controls.",
      "Turn on the gambling-payment block if your bank offers one.",
      "If you cannot find it, contact your bank or use the generic support link placeholder.",
    ],
    externalLinkLabel: "Open bank guidance placeholder",
    status: "not_yet",
  },
  {
    id: "app_block",
    title: "Gambling-site/app blocker",
    explanation: "Blocking tools can reduce access to gambling websites and apps across your devices.",
    helpsWith: "They add another layer of time and distance.",
    limitations: "No tool is perfect, so pair blockers with a plan for the risky time.",
    estimatedSetupTime: "About 10 minutes",
    guidance: [
      "Choose a blocker such as Gamban, BetBlocker, or another trusted option.",
      "Install it on the devices you normally use.",
      "Check that gambling pages are blocked before your next risky window.",
    ],
    externalLinkLabel: "Open blocker guidance placeholder",
    status: "not_yet",
  },
];

export const dailyAnchors: DailyAnchor[] = [
  { id: "people", label: "Time with family or friends", category: "meet" },
  { id: "movement", label: "Exercise or movement", category: "move" },
  { id: "project", label: "Learning or a personal project", category: "build" },
  { id: "rest", label: "Rest and sleep", category: "rest" },
  { id: "cooking", label: "Cooking or healthy routines", category: "build" },
  { id: "outside", label: "Getting outside", category: "outside" },
  { id: "money", label: "Managing money", category: "money" },
  { id: "creative", label: "A hobby or creative activity", category: "build" },
];

export const dailyPrompts = [
  { id: "people", text: "Make time for someone." },
  { id: "active", text: "Do something active." },
  { id: "build", text: "Spend 20 minutes building something." },
  { id: "buffer", text: "Move a small amount toward your buffer." },
  { id: "plan", text: "Plan tomorrow evening before it plans itself." },
  { id: "body", text: "Have you done one thing for your body today?" },
  { id: "future", text: "Have you done one thing for your future today?" },
  { id: "yours", text: "Did you do something that made your week feel more yours?" },
  { id: "useful", text: "You do not need a perfect day. One useful choice is enough." },
];

export const notificationCopy = [
  "Did you make time for someone important today?",
  "Have you done one thing for your body today?",
  "What is one small thing you can do instead of scrolling tonight?",
  "Did you make space for something you enjoy today?",
  "A short walk still counts.",
  "What would make tonight feel a little better?",
  "Have you done one thing for your future today?",
  "Did you do something that made your week feel more yours?",
  "Your plan for this week is still here when you need it.",
  "You do not need a perfect day. One useful choice is enough.",
];

export const banks = [
  "Monzo",
  "Starling",
  "Barclays",
  "Lloyds",
  "NatWest",
  "HSBC",
  "Santander",
  "Halifax",
  "Nationwide",
  "Other",
];

export const blockers = ["Gamban", "BetBlocker", "Other"];

export const personalReasons = [
  "I want to feel in control again.",
  "I want to stop hiding this from people.",
  "I want money for my future.",
  "I want my evenings back.",
];

export const moneyLessons: MoneyLesson[] = [
  {
    id: "saving-investing",
    title: "Saving and investing are different",
    summary: "Cash protects near-term life. Investing is for money you can leave alone.",
    screens: [
      {
        title: "Cash is for stability",
        body: "Money for rent, bills, food, and short-term surprises belongs somewhere steady and accessible.",
        illustration: "buffer",
      },
      {
        title: "Investing takes time",
        body: "Investing is for long periods. Values can fall, especially over shorter windows.",
        illustration: "clock",
      },
    ],
    question: {
      prompt: "Which money should usually stay in cash first?",
      options: ["Emergency money", "Money to chase losses", "Money needed for bills"],
      correctIndex: 2,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "buffer-first",
    title: "Build a buffer first",
    summary: "A small cash buffer can stop everyday shocks becoming urgent.",
    screens: [
      {
        title: "Start small",
        body: "A buffer does not need to be perfect. Even a small amount can create space.",
        illustration: "coins",
      },
      {
        title: "Use planned redirection",
        body: "A weekly swap can move money toward essentials or a buffer before it becomes available for a bet.",
        illustration: "shield",
      },
    ],
    question: {
      prompt: "What is the role of a small buffer?",
      options: ["Create breathing room", "Guarantee growth", "Make investing exciting"],
      correctIndex: 0,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "do-not-chase",
    title: "Do not chase losses",
    summary: "Investing should never be used as a way to win money back quickly.",
    screens: [
      {
        title: "Urgency is a warning",
        body: "If a money decision feels urgent, exciting, or like a rescue mission, pause.",
        illustration: "warning",
      },
      {
        title: "Protect the next choice",
        body: "A protective action can be checking your block setup, contacting support, or moving money to essentials.",
        illustration: "shield",
      },
    ],
    question: {
      prompt: "What should you do if investing feels like a way to win losses back?",
      options: ["Pause", "Increase risk", "Act before thinking"],
      correctIndex: 0,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "boring-long-term",
    title: "Long-term investing should feel boring",
    summary: "Healthy investing is slow, diversified, and not a thrill.",
    screens: [
      {
        title: "Slow is the point",
        body: "Long-term plans are designed to be left alone, not checked like a score.",
        illustration: "clock",
      },
      {
        title: "Avoid the rush",
        body: "Excitement can pull investing toward gambling-like behaviour.",
        illustration: "warning",
      },
    ],
    question: {
      prompt: "Healthy long-term investing should usually feel...",
      options: ["Urgent", "Slow and boring", "Like a quick win"],
      correctIndex: 1,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "spread-risk",
    title: "Spread risk",
    summary: "Diversification means not depending on one company, sector, or idea.",
    screens: [
      {
        title: "Do not rely on one outcome",
        body: "Spreading risk reduces the chance that one bad outcome dominates your money.",
        illustration: "spread",
      },
      {
        title: "No individual picks here",
        body: "Reclaim does not recommend stocks, funds, crypto, brokers, or trading products.",
        illustration: "shield",
      },
    ],
    question: {
      prompt: "What does spreading risk help avoid?",
      options: ["Depending on one bet", "Guaranteed returns", "Daily trading"],
      correctIndex: 0,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "avoid-high-risk",
    title: "Avoid high-risk trading",
    summary: "Fast trading, leverage, and crypto speculation can feel too much like gambling.",
    screens: [
      {
        title: "Fast can be risky",
        body: "Products designed around speed, leverage, or big swings can recreate the feeling of betting.",
        illustration: "warning",
      },
      {
        title: "Leave room to think",
        body: "A calm money plan should not require constant checking.",
        illustration: "clock",
      },
    ],
    question: {
      prompt: "Which behaviour is a warning sign?",
      options: ["Leaving money alone", "Constant urgent checking", "Paying bills first"],
      correctIndex: 1,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
  {
    id: "watch-scams",
    title: "Watch for scams",
    summary: "Pressure, secrecy, and guaranteed-growth claims are reasons to step back.",
    screens: [
      {
        title: "Guarantees are a warning",
        body: "No legitimate investment can guarantee returns without risk.",
        illustration: "scam",
      },
      {
        title: "Check before acting",
        body: "Use trusted education and regulated sources before making any long-term decision.",
        illustration: "shield",
      },
    ],
    question: {
      prompt: "Which phrase should make you pause?",
      options: ["Values can fall", "Guaranteed returns", "Take your time"],
      correctIndex: 1,
    },
    trustedLinkLabel: "Open trusted education placeholder",
  },
];
