export type HouseId = 'gryffindor' | 'ravenclaw' | 'hufflepuff' | 'slytherin';

export interface HogwartsHouse {
  id: HouseId;
  name: string;
  founder: string;
  element: string;
  primaryColor: string;
  accentColor: string;
  glowHex: number;
  motto: string;
  traits: string[];
  newYearBlessing: string;
}

export const HOGWARTS_HOUSES: Record<HouseId, HogwartsHouse> = {
  gryffindor: {
    id: 'gryffindor',
    name: 'Gryffindor',
    founder: 'Godric Gryffindor',
    element: 'Fire',
    primaryColor: '#8b1e1e',
    accentColor: '#f5c451',
    glowHex: 0xff5a36,
    motto: 'Where dwell the brave at heart',
    traits: ['Courage', 'Daring', 'Chivalry'],
    newYearBlessing:
      'May 2027 ignite your boldest ambitions—step into every challenge with lionhearted courage and turn fear into triumph.',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    founder: 'Rowena Ravenclaw',
    element: 'Air',
    primaryColor: '#1a3a6e',
    accentColor: '#7dd3fc',
    glowHex: 0x60a5fa,
    motto: 'Wit beyond measure is man’s greatest treasure',
    traits: ['Wisdom', 'Curiosity', 'Originality'],
    newYearBlessing:
      'May 2027 reward your restless curiosity with breakthroughs, deep mastery, and ideas that light up the sky like starlight.',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    founder: 'Helga Hufflepuff',
    element: 'Earth',
    primaryColor: '#b5891b',
    accentColor: '#fde68a',
    glowHex: 0xfbbf24,
    motto: 'Those patient Hufflepuffs are true and unafraid of toil',
    traits: ['Loyalty', 'Kindness', 'Dedication'],
    newYearBlessing:
      'May 2027 surround you with steadfast friends, peaceful mornings, and the quiet magic of steady, meaningful progress.',
  },
  slytherin: {
    id: 'slytherin',
    name: 'Slytherin',
    founder: 'Salazar Slytherin',
    element: 'Water',
    primaryColor: '#14532d',
    accentColor: '#6ee7b7',
    glowHex: 0x34d399,
    motto: 'Those cunning folks use any means to achieve their ends',
    traits: ['Ambition', 'Resourcefulness', 'Leadership'],
    newYearBlessing:
      'May 2027 sharpen your vision into unstoppable momentum—every calculated move opening doors to greatness.',
  },
};

export interface WishCardItem {
  title: string;
  text: string;
  spell: string;
}

export const WISH_CARD_PILLARS: Record<'beginnings' | 'adventures' | 'dreams', WishCardItem[]> = {
  beginnings: [
    {
      title: 'Fawkes’ Renewal',
      text: 'Rise from every setback of the past year brighter, wiser, and unshakeable in 2027.',
      spell: 'Renovatio',
    },
    {
      title: 'First Light at Hogwarts',
      text: 'Every sunrise in 2027 is an unwritten parchment waiting for your finest ink.',
      spell: 'Lumos Maxima',
    },
    {
      title: 'The Clean Parchment',
      text: 'Close old chapters with grace and step boldly into a year of fresh alliances and wins.',
      spell: 'Evanesco',
    },
    {
      title: 'Platform 9¾ Courage',
      text: 'Run straight at the barrier of doubt—magic waits on the other side.',
      spell: 'Alohomora',
    },
    {
      title: 'Dawn of the Phoenix',
      text: 'Let resilience be your signature spell as you build a stronger, calmer 2027.',
      spell: 'Incendio',
    },
    {
      title: 'A New Marauder’s Map',
      text: 'Every closed door this year only redirects you to a secret passage meant for you.',
      spell: 'Revelio',
    },
    {
      title: 'Awaken Your Craft',
      text: 'Refresh your spirit, sharpen your wand, and trust the quiet power of daily discipline.',
      spell: 'Reparo',
    },
    {
      title: 'Starlight Beginnings',
      text: 'Begin 2027 with wonder in your eyes and a heart ready for extraordinary luck.',
      spell: 'Expecto Patronum',
    },
    {
      title: 'The Sorting Moment',
      text: 'Choose growth over comfort—your greatest house of achievements awaits.',
      spell: 'Ascendio',
    },
    {
      title: 'Fresh Horizons',
      text: 'Leave yesterday’s weight behind and carry only wisdom into the new year.',
      spell: 'Wingardium Leviosa',
    },
    {
      title: 'Midnight Reset',
      text: 'As the clocktower strikes twelve, claim peace, clarity, and renewed purpose.',
      spell: 'Tempus',
    },
    {
      title: 'Spark of Creation',
      text: 'Turn small daily habits into spells that compound into life-changing results.',
      spell: 'Geminio',
    },
    {
      title: 'Uncharted Corridors',
      text: 'Discover talents you haven’t even unlocked yet in the twelve months ahead.',
      spell: 'Aparecium',
    },
    {
      title: 'Pure Intentions',
      text: 'Root your 2027 goals in joy, curiosity, and generosity—and watch them multiply.',
      spell: 'Aguamenti',
    },
    {
      title: 'Grand Opening',
      text: 'Unlock doors to opportunities that once felt locked behind ancient stone.',
      spell: 'Colloportus Break',
    },
  ],
  adventures: [
    {
      title: 'The Golden Snitch Chase',
      text: 'Move swiftly when opportunity glimmers—2027 rewards those who dare to reach.',
      spell: 'Accio Victory',
    },
    {
      title: 'Beyond the Forbidden Forest',
      text: 'Step outside your comfort zone; the rarest magic lives beyond familiar borders.',
      spell: 'Apparate',
    },
    {
      title: 'Knight Bus Escapades',
      text: 'Embrace the unexpected detours—they become the stories you tell for a decade.',
      spell: 'Mobilicorpus',
    },
    {
      title: 'Triwizard Boldness',
      text: 'Face every big goal with steady breath, sharp strategy, and fearless heart.',
      spell: 'Protego',
    },
    {
      title: 'Hogwarts Express',
      text: 'Pack curiosity, leave hesitation at the station, and enjoy the scenic ride of 2027.',
      spell: 'Locomotor',
    },
    {
      title: 'Map of the Unseen',
      text: 'Explore new cities, new skills, and new friendships with open-hearted wonder.',
      spell: 'Point Me',
    },
    {
      title: 'Weasleys’ Wildfire',
      text: 'Break free from dull routines and paint your calendar with unforgettable moments.',
      spell: 'Verdimillious',
    },
    {
      title: 'Broomstick Horizons',
      text: 'Rise above small noise and see the sweeping landscape of what’s possible.',
      spell: 'Volare',
    },
    {
      title: 'Treasure in Unexpected Rooms',
      text: 'Seek adventure in everyday mornings, late-night builds, and spontaneous trips.',
      spell: 'Specialis Revelio',
    },
    {
      title: 'Uncharted Waters',
      text: 'Navigate change with calm mastery and a sense of humor when waves rise.',
      spell: 'Impervius',
    },
    {
      title: 'Midnight Duels of Wit',
      text: 'Collaborate with brilliant minds who challenge you to level up every week.',
      spell: 'Expelliarmus',
    },
    {
      title: 'Dragon-Hearted Quests',
      text: 'Chase projects and experiences that set your soul ablaze with purpose.',
      spell: 'Confringo',
    },
    {
      title: 'The Room of Requirement',
      text: 'Whatever you truly need to grow in 2027 will appear right when you are ready.',
      spell: 'Portus',
    },
    {
      title: 'Wandering Star',
      text: 'Collect memories over things and courage over perfection all year long.',
      spell: 'Lumos Solem',
    },
    {
      title: 'Epic Chapters',
      text: 'Make 2027 the year people ask how you pulled off so much magic.',
      spell: 'Periculum',
    },
  ],
  dreams: [
    {
      title: 'Felix Felicis Fortune',
      text: 'May luck meet your relentless preparation at every crossroads of 2027.',
      spell: 'Fortuna Major',
    },
    {
      title: 'The Mirror of Erised',
      text: 'Don’t just admire your deepest dream—build the daily steps that make it real.',
      spell: 'Expecto Future',
    },
    {
      title: 'Astral Ambitions',
      text: 'Aim for stars you once thought out of reach; your ceiling is higher than you know.',
      spell: 'Arresto Momentum',
    },
    {
      title: 'Alchemist’s Focus',
      text: 'Transform raw imagination into shipped projects, thriving health, and lasting wealth.',
      spell: 'Transfiguro',
    },
    {
      title: 'Patronus of Joy',
      text: 'Anchor your year in a memory so bright it keeps every shadow at bay.',
      spell: 'Expecto Patronum',
    },
    {
      title: 'Shatter the Glass Ceiling',
      text: 'Redefine what’s possible for your career, your craft, and your peace of mind.',
      spell: 'Reducto',
    },
    {
      title: 'Milestones in Gold',
      text: 'Celebrate every small win along the way—momentum is built one brick at a time.',
      spell: 'Flagrate',
    },
    {
      title: 'Order of Excellence',
      text: 'Stay consistent when nobody is watching; that’s where real mastery is forged.',
      spell: 'Finite',
    },
    {
      title: 'Crystal Ball Clarity',
      text: 'See the future you want with crystal precision and walk toward it daily.',
      spell: 'Legilimens',
    },
    {
      title: 'Triumphs Big & Small',
      text: 'May every late night of effort bloom into proud, joyful celebration.',
      spell: 'Orchideous',
    },
    {
      title: 'Unstoppable Vision',
      text: 'Protect your focus like a prized horcrux of time—spend it on what truly matters.',
      spell: 'Salvio Hexia',
    },
    {
      title: 'Boundless Possibilities',
      text: 'Your 2027 potential is larger than every doubt you’ve ever entertained.',
      spell: 'Engorgio',
    },
    {
      title: 'Master of Your Craft',
      text: 'Turn curiosity into skill, skill into impact, and impact into freedom.',
      spell: 'Piertotum Locomotor',
    },
    {
      title: 'Golden Legacy',
      text: 'Build things this year that still make you smile five years from now.',
      spell: 'Aeternum',
    },
    {
      title: 'The Great Hall Toast',
      text: 'Here’s to 365 days of magic, resilience, laughter, and dreams fulfilled.',
      spell: 'Sonorus 2027',
    },
  ],
};

export type WishCategory = 'all' | 'courage' | 'wisdom' | 'prosperity' | 'magic' | 'gratitude';

export interface OwlWish {
  text: string;
  category: Exclude<WishCategory, 'all'>;
}

export const OWL_POST_WISHES: OwlWish[] = [
  { text: 'May 2027 unfold like your finest chapter yet—rich with quiet joy, bold wins, and Felix Felicis luck.', category: 'magic' },
  { text: 'Wishing you Platform 9¾ courage to run straight through every barrier standing between you and your dreams.', category: 'courage' },
  { text: 'May every morning of 2027 bring clarity of mind, warmth of heart, and the energy to build what matters.', category: 'wisdom' },
  { text: 'Here’s to 365 days of turning wild ideas into real-world magic and proud milestones.', category: 'magic' },
  { text: 'May your hard work compound quietly and burst into undeniable success like midnight fireworks over the Great Hall.', category: 'prosperity' },
  { text: 'Wishing you a year where good health, deep focus, and genuine laughter never run short.', category: 'gratitude' },
  { text: 'May 2027 surprise you with unexpected breakthroughs, loyal allies, and doors opening at just the right moment.', category: 'magic' },
  { text: 'Like Fawkes rising from the embers, may you leave every past struggle behind and soar higher than ever.', category: 'courage' },
  { text: 'Wishing you Ravenclaw clarity to learn fast, adapt wisely, and solve problems others walk past.', category: 'wisdom' },
  { text: 'May your bank account, your skillset, and your peace of mind all grow steadily across all twelve months of 2027.', category: 'prosperity' },
  { text: 'May you find magic in ordinary Tuesdays, courage in uncertain Fridays, and gratitude every Sunday night.', category: 'gratitude' },
  { text: 'Here’s to shipping bold projects, catching your Golden Snitch opportunities, and celebrating every win!', category: 'courage' },
  { text: 'May your home be warm, your circle be true, and your 2027 calendar be filled with moments worth remembering.', category: 'gratitude' },
  { text: 'Wishing you the patience to master hard things and the boldness to share your work with the world.', category: 'wisdom' },
  { text: 'May 2027 reward your consistency with abundance, career breakthroughs, and financial freedom.', category: 'prosperity' },
  { text: 'Cast Lumos on your biggest goals—2027 is ready to illuminate everything you’ve been preparing for.', category: 'magic' },
  { text: 'Wishing you Gryffindor heart when stakes are high and Hufflepuff calm when the storm passes.', category: 'courage' },
  { text: 'May every book you read, every line of code you write, and every risk you take pay off tenfold in 2027.', category: 'wisdom' },
  { text: 'Here’s to saying yes to adventures that scare you a little and no to anything that dims your spark.', category: 'courage' },
  { text: 'May abundance find you in health, in friendships, in creativity, and in every endeavor you touch.', category: 'prosperity' },
  { text: 'Wishing you an enchanted 2027—where your Patronus of joy shines brighter than any challenge.', category: 'magic' },
  { text: 'May you look back on December 31, 2027 with zero regrets and a heart overflowing with pride.', category: 'gratitude' },
  { text: 'Smart choices, steady habits, and fearless execution—may that be your winning formula for 2027.', category: 'prosperity' },
  { text: 'May wisdom guide your decisions, kindness shape your words, and wonder keep your spirit young.', category: 'wisdom' },
  { text: 'Cheers to new horizons, late-night breakthroughs, and celebrations that echo through the Great Hall!', category: 'magic' },
  { text: 'Thankful for the lessons of 2026, ready for the triumphs of 2027—may your best days lie ahead.', category: 'gratitude' },
  { text: 'May your curiosity never fade and your courage never waver throughout this brand-new year.', category: 'courage' },
  { text: 'Wishing you prosperous ventures, meaningful collaborations, and rewards worthy of your dedication.', category: 'prosperity' },
  { text: 'May every challenge in 2027 reveal a hidden strength you didn’t know you possessed.', category: 'wisdom' },
  { text: 'Sending you an Owl Post sealed in gold: may 2027 be your most magical, healthy, and fulfilling year yet!', category: 'gratitude' },
];

export interface SortingRule {
  keywords: string[];
  house: HouseId;
  prophecy: string;
  actionStep: string;
}

export const SORTING_RULES: SortingRule[] = [
  {
    keywords: ['fit', 'gym', 'exercise', 'workout', 'health', 'weight', 'run', 'train', 'marathon', 'muscle', 'yoga'],
    house: 'gryffindor',
    prophecy:
      'The Sorting Hat senses fierce physical resolve! Gryffindor claims you—not for one heroic workout, but for showing up on the days your bed feels enchanted.',
    actionStep: 'Lock in 3 non-negotiable training sessions a week and track every streak.',
  },
  {
    keywords: ['learn', 'study', 'skill', 'course', 'read', 'book', 'code', 'coding', 'ai', 'degree', 'exam', 'build', 'tech'],
    house: 'ravenclaw',
    prophecy:
      '“Ah, a mind hungry for mastery!” Ravenclaw welcomes your quest. By December 2027, the skills you practice 30 minutes a day will feel like pure sorcery to others.',
    actionStep: 'Ship one small real-world project or finish one chapter every single week.',
  },
  {
    keywords: ['save', 'money', 'financial', 'budget', 'invest', 'debt', 'wealth', 'income', 'salary', 'rich'],
    house: 'slytherin',
    prophecy:
      'Shrewd vision and long-term strategy—Slytherin applauds your ambition! Wealth in 2027 isn’t luck; it’s deliberate systems compounding in your favor.',
    actionStep: 'Automate your savings on payday and review your numbers every Sunday.',
  },
  {
    keywords: ['career', 'job', 'promotion', 'business', 'work', 'startup', 'company', 'interview', 'freelance', 'linkedin'],
    house: 'slytherin',
    prophecy:
      'The Hat sees unstoppable momentum! Slytherin’s banner rises for your career leap—pair bold outreach with undeniable proof of your craft.',
    actionStep: 'Showcase your work publicly every month and reach out to two mentors.',
  },
  {
    keywords: ['happy', 'happiness', 'joy', 'positive', 'mental', 'peace', 'calm', 'sleep', 'stress', 'family', 'friend'],
    house: 'hufflepuff',
    prophecy:
      'Warm, steady, and deeply wise—Hufflepuff embraces your 2027 intention. Protecting your peace is the highest form of everyday magic.',
    actionStep: 'Guard a 20-minute screen-free ritual every morning and evening.',
  },
  {
    keywords: ['travel', 'adventure', 'explore', 'trip', 'country', 'mountain', 'flight', 'world'],
    house: 'gryffindor',
    prophecy:
      'Restless spirit detected! Gryffindor sends you beyond the horizon—2027 has stamps waiting for your passport and stories waiting for your voice.',
    actionStep: 'Book one concrete trip on the calendar this month before life fills the dates.',
  },
  {
    keywords: ['art', 'music', 'write', 'writing', 'design', 'video', 'create', 'creative', 'youtube', 'paint'],
    house: 'ravenclaw',
    prophecy:
      'A creator’s spark! Ravenclaw places the silver diadem upon your goal—don’t wait for perfection; publish, iterate, and let your voice echo.',
    actionStep: 'Publish 12 creative pieces in 2027—one per month, no excuses.',
  },
];

export function sortResolution(text: string): {
  house: HogwartsHouse;
  prophecy: string;
  actionStep: string;
} {
  const lower = text.toLowerCase();
  for (const rule of SORTING_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return {
        house: HOGWARTS_HOUSES[rule.house],
        prophecy: rule.prophecy,
        actionStep: rule.actionStep,
      };
    }
  }
  const houses: HouseId[] = ['gryffindor', 'ravenclaw', 'hufflepuff', 'slytherin'];
  const hash = Array.from(lower).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const chosen = houses[hash % houses.length];
  const house = HOGWARTS_HOUSES[chosen];
  return {
    house,
    prophecy: `The Sorting Hat deliberates... and calls out "${house.name.toUpperCase()}!" Your 2027 intention carries true magic—break it into weekly spells and watch it unfold.`,
    actionStep: 'Write down your next 15-minute step and complete it within 24 hours.',
  };
}
