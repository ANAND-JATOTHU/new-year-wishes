export type HouseId = 'gryffindor' | 'ravenclaw' | 'hufflepuff' | 'slytherin';

export interface HogwartsHouse {
  id: HouseId;
  name: string;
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
    element: 'Fire',
    primaryColor: '#7f1d1d',
    accentColor: '#f6c453',
    glowHex: 0xf6c453,
    motto: 'Where dwell the brave at heart',
    traits: ['Courage', 'Daring', 'Chivalry'],
    newYearBlessing:
      'May 2027 ignite your boldest ambitions — step into every new chapter with lionhearted courage, steady grace, and unforgettable triumphs.',
  },
  ravenclaw: {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    element: 'Air',
    primaryColor: '#1e3a8a',
    accentColor: '#7dd3fc',
    glowHex: 0x7dd3fc,
    motto: 'Wit beyond measure is man’s greatest treasure',
    traits: ['Wisdom', 'Curiosity', 'Originality'],
    newYearBlessing:
      'May 2027 reward your curious spirit with radiant breakthroughs, deep mastery, and moments of clarity bright as starlight over the tower.',
  },
  hufflepuff: {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    element: 'Earth',
    primaryColor: '#a16207',
    accentColor: '#fde68a',
    glowHex: 0xfbbf24,
    motto: 'Patient, loyal, and unafraid of toil',
    traits: ['Loyalty', 'Kindness', 'Dedication'],
    newYearBlessing:
      'May 2027 surround your home with steadfast friends, warm hearths, quiet peace, and the lasting joy that steady hearts always earn.',
  },
  slytherin: {
    id: 'slytherin',
    name: 'Slytherin',
    element: 'Water',
    primaryColor: '#14532d',
    accentColor: '#6ee7b7',
    glowHex: 0x34d399,
    motto: 'Ambition sharpened into destiny',
    traits: ['Ambition', 'Vision', 'Leadership'],
    newYearBlessing:
      'May 2027 sharpen your vision into unstoppable momentum — every bold choice opening grand doors to excellence and lasting legacy.',
  },
};

export interface WishCardItem {
  title: string;
  text: string;
  blessing: string;
}

export const WISH_CARD_PILLARS: Record<'beginnings' | 'adventures' | 'dreams', WishCardItem[]> = {
  beginnings: [
    { title: 'Fawkes’ Renewal', text: 'Rise from every setback of the past year brighter, wiser, and unshakeable in 2027.', blessing: 'Renewal' },
    { title: 'First Light at the Castle', text: 'Every sunrise in 2027 is a fresh parchment waiting for your finest ink.', blessing: 'Clarity' },
    { title: 'The Clean Slate', text: 'Close old chapters with grace and step boldly into new alliances and peaceful mornings.', blessing: 'Grace' },
    { title: 'Platform 9¾ Courage', text: 'Run straight through the barrier of hesitation — magic waits just on the other side.', blessing: 'Courage' },
    { title: 'Dawn of the Phoenix', text: 'Let patience and resilience guide every habit you build across the year ahead.', blessing: 'Strength' },
    { title: 'Secret Passages', text: 'Every closed door this year only steers you toward a warmer room meant for you.', blessing: 'Hope' },
    { title: 'Mended & Stronger', text: 'Carry forward the wisdom of 2026 and leave every unnecessary weight behind.', blessing: 'Healing' },
    { title: 'Starlight Beginnings', text: 'Open 2027 with wonder in your eyes and room for extraordinary kindness.', blessing: 'Wonder' },
    { title: 'A Worthy Chapter', text: 'Choose steady growth over rush — your finest work is still ahead of you.', blessing: 'Patience' },
    { title: 'Midnight Reset', text: 'As the clocktower chimes twelve, welcome calm focus and renewed purpose.', blessing: 'Peace' },
    { title: 'Small Daily Sparks', text: 'Tiny consistent choices quietly turn into life-changing magic by December.', blessing: 'Discipline' },
    { title: 'Uncharted Corridors', text: 'Discover strengths and talents you haven’t even unwrapped yet in 2027.', blessing: 'Discovery' },
    { title: 'Open Windows', text: 'Let fresh air, laughter, and honest conversation fill every room you enter.', blessing: 'Joy' },
    { title: 'Warmth of Home', text: 'Begin the year grounded in the people and rituals that steady your heart.', blessing: 'Love' },
    { title: 'The Grand Opening', text: 'May doors you once thought bolted swing wide with welcoming light.', blessing: 'Fortune' },
  ],
  adventures: [
    { title: 'Chasing Golden Skies', text: 'Move boldly when rare opportunities glimmer — 2027 rewards those who reach.', blessing: 'Daring' },
    { title: 'Beyond Familiar Borders', text: 'Step past the edge of routine; unforgettable memories live beyond the map.', blessing: 'Exploration' },
    { title: 'Midnight Express', text: 'Pack curiosity, release fear, and savor the breathtaking journey of 2027.', blessing: 'Journey' },
    { title: 'Brave Horizons', text: 'Meet every great challenge with steady breath, sharp wit, and open courage.', blessing: 'Bravery' },
    { title: 'Unexpected Detours', text: 'Embrace the surprises — they often become your favorite stories years from now.', blessing: 'Spontaneity' },
    { title: 'Lanterns in the Dark', text: 'Be the friend who brings light, laughter, and warmth to every table.', blessing: 'Friendship' },
    { title: 'Wildfire Nights', text: 'Celebrate life’s milestones loudly and make ordinary weekends sparkle.', blessing: 'Celebration' },
    { title: 'Above the Clouds', text: 'Rise above small distractions and take in the sweeping beauty of what’s possible.', blessing: 'Perspective' },
    { title: 'Hidden Treasures', text: 'Spot beauty in quiet train rides, morning coffee, and late-night conversations.', blessing: 'Presence' },
    { title: 'Steady Compass', text: 'Navigate change with calm mastery and a generous sense of humor.', blessing: 'Balance' },
    { title: 'Brilliant Company', text: 'Walk alongside people who challenge your mind and guard your peace.', blessing: 'Alliance' },
    { title: 'Dragon-Hearted Quests', text: 'Chase projects and travels that make you wake up eager for the day.', blessing: 'Passion' },
    { title: 'The Right Moment', text: 'Everything you genuinely need to grow arrives right when your heart is ready.', blessing: 'Timing' },
    { title: 'Stargazer’s Path', text: 'Collect honest memories over clutter and courage over perfection all year.', blessing: 'Freedom' },
    { title: 'Stories Worth Telling', text: 'Make 2027 the chapter you still smile about around the fire ten winters from now.', blessing: 'Legacy' },
  ],
  dreams: [
    { title: 'Liquid Gold Luck', text: 'May serendipity meet your quiet preparation at every crossroads of 2027.', blessing: 'Luck' },
    { title: 'Built From Vision', text: 'Turn the dreams in your journal into real memories you can hold in your hands.', blessing: 'Achievement' },
    { title: 'Astral Ambitions', text: 'Reach for stars you once thought distant — your horizon is wider than you know.', blessing: 'Ambition' },
    { title: 'Alchemist’s Focus', text: 'Transform imagination into finished work, vibrant health, and lasting security.', blessing: 'Focus' },
    { title: 'Patronus of Joy', text: 'Hold close one luminous memory bright enough to outshine every wintry evening.', blessing: 'Radiance' },
    { title: 'New Heights', text: 'Redefine what is possible for your craft, your energy, and your happiness.', blessing: 'Breakthrough' },
    { title: 'Milestones in Gold', text: 'Celebrate every small step forward — momentum grows from honoring progress.', blessing: 'Progress' },
    { title: 'Quiet Mastery', text: 'Stay faithful to your craft when nobody is clapping; the applause always follows.', blessing: 'Mastery' },
    { title: 'Clear Vision', text: 'See the life you are shaping with calm precision and walk toward it daily.', blessing: 'Purpose' },
    { title: 'Blooming Efforts', text: 'May every late evening of effort blossom into proud, heartfelt triumph.', blessing: 'Harvest' },
    { title: 'Guarded Time', text: 'Protect your attention like treasure — spend it on what lifts your soul.', blessing: 'Wisdom' },
    { title: 'Boundless Promise', text: 'Your 2027 potential towers far above every old doubt.', blessing: 'Belief' },
    { title: 'Crafted With Heart', text: 'Turn curiosity into skill, skill into generosity, and work into freedom.', blessing: 'Impact' },
    { title: 'Golden Legacy', text: 'Create warmth, kindness, and achievements that outlast the calendar.', blessing: 'Endurance' },
    { title: 'Midnight Toast', text: 'Raise a glass to 365 days of wonder, laughter, health, and dreams fulfilled.', blessing: 'Cheer' },
  ],
};

export type WishCategory =
  | 'all'
  | 'family'
  | 'friends'
  | 'love'
  | 'career'
  | 'peace'
  | 'magical'
  | 'toasts';

export const WISH_CATEGORIES: { id: WishCategory; label: string }[] = [
  { id: 'all', label: 'All Wishes (70)' },
  { id: 'family', label: 'Family & Home' },
  { id: 'friends', label: 'Close Friends' },
  { id: 'love', label: 'Love & Partner' },
  { id: 'career', label: 'Career & Success' },
  { id: 'peace', label: 'Wisdom & Peace' },
  { id: 'magical', label: 'Wizarding & Magical' },
  { id: 'toasts', label: 'Short Toasts' },
];

export interface LibraryWish {
  id: string;
  text: string;
  category: Exclude<WishCategory, 'all'>;
}

export const WISH_LIBRARY: LibraryWish[] = [
  // Family & Home (10)
  { id: 'fam-1', category: 'family', text: 'Wishing our home endless warmth, healthy mornings, shared meals, and loud laughter all through 2027.' },
  { id: 'fam-2', category: 'family', text: 'Thank you for being my safest harbor in 2026 — may 2027 return every bit of love you gave tenfold.' },
  { id: 'fam-3', category: 'family', text: 'May our family table stay full of stories, forgiveness, good health, and joyful celebrations this new year.' },
  { id: 'fam-4', category: 'family', text: 'Sending heartfelt prayers of safety, peace, and quiet blessings to every member of our family in 2027.' },
  { id: 'fam-5', category: 'family', text: 'No matter how far life takes us, home is wherever you are. Happy New Year 2027 to my favorite people!' },
  { id: 'fam-6', category: 'family', text: 'May 2027 bring Mom and Dad restful days, proud smiles, glowing health, and carefree adventures.' },
  { id: 'fam-7', category: 'family', text: 'To my siblings: thank you for the teasing, the loyalty, and the lifelong bond. Cheers to an epic 2027!' },
  { id: 'fam-8', category: 'family', text: 'May our walls echo with music, gratitude, and bright news every single season of the coming year.' },
  { id: 'fam-9', category: 'family', text: 'Grateful for another year together — may 2027 gift us fresh photographs, road trips, and golden memories.' },
  { id: 'fam-10', category: 'family', text: 'Happy New Year 2027! May kindness lead our words, patience shape our days, and love hold us steady.' },

  // Close Friends (10)
  { id: 'frd-1', category: 'friends', text: 'Here’s to another year of laughing until we cry, unplanned coffee runs, and showing up when it counts. Happy 2027!' },
  { id: 'frd-2', category: 'friends', text: 'True friends make ordinary years unforgettable — thank you for making 2026 brighter, and bring on 2027!' },
  { id: 'frd-3', category: 'friends', text: 'May 2027 bring you bold promotions, passport stamps, great playlists, and zero Monday-morning dread.' },
  { id: 'frd-4', category: 'friends', text: 'Cheers to the friends who felt like family this year — may every wish on your midnight list come true.' },
  { id: 'frd-5', category: 'friends', text: 'New year, same unstoppable crew! Let’s make 2027 full of late-night talks and proud milestones.' },
  { id: 'frd-6', category: 'friends', text: 'Wishing you fewer doubts, bigger dreams, stronger coffee, and adventures we’ll laugh about forever.' },
  { id: 'frd-7', category: 'friends', text: 'May 2027 surprise you with unexpected wins and remind you every week how deeply valued you are.' },
  { id: 'frd-8', category: 'friends', text: 'Even when life gets busy, our friendship stays golden. Sending huge hugs and bright wishes for 2027!' },
  { id: 'frd-9', category: 'friends', text: 'Here’s to forgiving faster, celebrating louder, and turning every wild plan into a real trip in 2027.' },
  { id: 'frd-10', category: 'friends', text: 'May your 2027 be light on stress, rich in laughter, and overflowing with loyal people who cheer for you.' },

  // Love & Partner (10)
  { id: 'lov-1', category: 'love', text: 'Every countdown feels magical when I’m holding your hand. Here’s to writing our favorite chapter yet in 2027.' },
  { id: 'lov-2', category: 'love', text: 'Thank you for turning ordinary evenings into warmth and chaos into calm. Happy New Year, my love.' },
  { id: 'lov-3', category: 'love', text: 'If I had to choose a million times over, I’d still choose walking into 2027 right beside you.' },
  { id: 'lov-4', category: 'love', text: 'May our new year be filled with slow Sunday mornings, honest laughter, tight hugs, and dreams built together.' },
  { id: 'lov-5', category: 'love', text: 'With you, every season feels warmer and every dream feels closer. Cheers to us in 2027!' },
  { id: 'lov-6', category: 'love', text: 'Here’s to 365 more days of inside jokes, shared desserts, quiet comfort, and falling for you all over again.' },
  { id: 'lov-7', category: 'love', text: 'You were the brightest part of my 2026 — I can’t wait to see all the magic 2027 holds for us.' },
  { id: 'lov-8', category: 'love', text: 'May we always protect our kindness, celebrate each other’s wins, and keep choosing love every day.' },
  { id: 'lov-9', category: 'love', text: 'As fireworks light the midnight sky, my only wish is simple: more life, more adventures, and more time with you.' },
  { id: 'lov-10', category: 'love', text: 'Happy New Year 2027 to my safest place, my brightest smile, and my greatest adventure.' },

  // Career & Success (10)
  { id: 'car-1', category: 'career', text: 'May 2027 reward your late nights and quiet grit with remarkable breakthroughs and abundant opportunity.' },
  { id: 'car-2', category: 'career', text: 'Wishing you bold launches, inspiring teammates, fair rewards, and work that fills you with genuine pride.' },
  { id: 'car-3', category: 'career', text: 'Step into 2027 knowing your craft matters — keep building, keep shipping, and let excellence speak.' },
  { id: 'car-4', category: 'career', text: 'May every goal on your desk turn into a checked box and every pitch open a bigger door in 2027.' },
  { id: 'car-5', category: 'career', text: 'Here’s to smart investments, steady savings, expanding skills, and financial freedom blooming all year.' },
  { id: 'car-6', category: 'career', text: 'Wishing you mentors who champion your name in rooms you haven’t even entered yet. Happy 2027!' },
  { id: 'car-7', category: 'career', text: 'May courage beat impostor syndrome and curiosity lead every project you touch this new year.' },
  { id: 'car-8', category: 'career', text: 'Success isn’t rushed — it’s built daily. May your 2027 habits compound into extraordinary milestones.' },
  { id: 'car-9', category: 'career', text: 'Cheers to learning faster, thinking bigger, leading with empathy, and owning your wins proudly in 2027.' },
  { id: 'car-10', category: 'career', text: 'May this year bring rewarding growth, meaningful collaborations, and prosperity built on lasting integrity.' },

  // Wisdom & Peace (10)
  { id: 'pea-1', category: 'peace', text: 'May 2027 teach you to move gently with yourself, release what you cannot control, and savor what blooms.' },
  { id: 'pea-2', category: 'peace', text: 'Wishing you deep sleep, unhurried mornings, clear boundaries, and a mind free of yesterday’s noise.' },
  { id: 'pea-3', category: 'peace', text: 'Peace is the truest wealth — may 2027 surround you with calm spaces, honest hearts, and steady joy.' },
  { id: 'pea-4', category: 'peace', text: 'Let go of deadlines that steal your breath; you are allowed to grow at the pace of a healthy season.' },
  { id: 'pea-5', category: 'peace', text: 'May gratitude sharpen your eyes to the quiet blessings already waiting at your doorstep each morning.' },
  { id: 'pea-6', category: 'peace', text: 'Wishing you courage to say yes to rest, no to burnout, and always to the things that keep you glowing.' },
  { id: 'pea-7', category: 'peace', text: 'Every storm of 2026 shaped a steadier soul — walk into 2027 proud of how far you have come.' },
  { id: 'pea-8', category: 'peace', text: 'May curiosity replace worry, compassion soften hard days, and quiet confidence guide every step.' },
  { id: 'pea-9', category: 'peace', text: 'Health in body, calm in mind, warmth in spirit — may all three flourish abundantly in 2027.' },
  { id: 'pea-10', category: 'peace', text: 'Here’s to less rushing, deeper listening, longer walks under the stars, and a genuinely peaceful year.' },

  // Wizarding & Magical (10)
  { id: 'mag-1', category: 'magical', text: 'Sending you an owl post sealed in crimson wax: may 2027 overflow with wonder, courage, and golden luck.' },
  { id: 'mag-2', category: 'magical', text: 'May your 2027 carry a splash of liquid gold luck, the courage of a lion, and the wisdom of the tallest tower.' },
  { id: 'mag-3', category: 'magical', text: 'Cast light into every new hallway — 2027 is ready to reveal miracles you never imagined possible.' },
  { id: 'mag-4', category: 'magical', text: 'Like a bright silver Patronus in winter, may your happiest memories light up every single month ahead.' },
  { id: 'mag-5', category: 'magical', text: 'May your days shine bright as floating candles in the Great Hall and your nights sparkle with peace.' },
  { id: 'mag-6', category: 'magical', text: 'Wishing you Platform 9¾ bravery whenever life asks you to trust the leap into something brand new.' },
  { id: 'mag-7', category: 'magical', text: 'May every door that matters unlock softly for you and every adventure rival the finest tale ever told.' },
  { id: 'mag-8', category: 'magical', text: 'May Fawkes’ spirit keep you resilient, soaring higher and shining brighter with every fresh sunrise.' },
  { id: 'mag-9', category: 'magical', text: 'Keep your heart curious, your circle loyal, and your eyes lifted — true magic loves a hopeful soul.' },
  { id: 'mag-10', category: 'magical', text: 'Mischief managed for 2026 — may 2027 unfold like the most enchanting chapter written just for you!' },

  // Short Toasts & Captions (10)
  { id: 'tst-1', category: 'toasts', text: 'Cheers to 2027 — brighter days, bolder dreams, and sweeter company!' },
  { id: 'tst-2', category: 'toasts', text: 'Goodbye 2026 lessons, hello 2027 blessings. Happy New Year!' },
  { id: 'tst-3', category: 'toasts', text: '365 fresh pages. Write something unforgettable in 2027.' },
  { id: 'tst-4', category: 'toasts', text: 'May your coffee be strong, your circle be true, and your 2027 shine.' },
  { id: 'tst-5', category: 'toasts', text: 'Less noise, more joy, bigger leaps. Happy 2027!' },
  { id: 'tst-6', category: 'toasts', text: 'To health that lasts, laughter that echoes, and dreams that land!' },
  { id: 'tst-7', category: 'toasts', text: 'Raise your glass to quiet progress and loud celebrations. Cheers!' },
  { id: 'tst-8', category: 'toasts', text: 'Same heart, sharper focus, wider skies. Welcome, 2027!' },
  { id: 'tst-9', category: 'toasts', text: 'May the midnight sky remind you how vast your possibilities are.' },
  { id: 'tst-10', category: 'toasts', text: 'Here’s to a golden, kind, unforgettable New Year 2027!' },
];

export interface SortingRule {
  keywords: string[];
  house: HouseId;
  prophecy: string;
  actionStep: string;
}

export const SORTING_RULES: SortingRule[] = [
  {
    keywords: ['fit', 'gym', 'exercise', 'workout', 'health', 'weight', 'run', 'train', 'marathon', 'muscle', 'yoga', 'sport'],
    house: 'gryffindor',
    prophecy: 'The Hat senses fierce resolve! Gryffindor claims your goal — real strength is forged on the mornings you show up anyway.',
    actionStep: 'Commit to 3 unbreakable sessions a week and celebrate every completed month.',
  },
  {
    keywords: ['learn', 'study', 'skill', 'course', 'read', 'book', 'code', 'ai', 'degree', 'exam', 'build', 'tech', 'language'],
    house: 'ravenclaw',
    prophecy: '“A mind hungry for mastery!” Ravenclaw welcomes you. Thirty focused minutes a day in 2027 will feel like pure magic by winter.',
    actionStep: 'Finish one chapter or build one small project every single week.',
  },
  {
    keywords: ['save', 'money', 'financial', 'budget', 'invest', 'debt', 'wealth', 'income', 'salary', 'rich'],
    house: 'slytherin',
    prophecy: 'Shrewd vision and steady strategy — Slytherin applauds your ambition. Lasting wealth compounds quietly behind bold discipline.',
    actionStep: 'Automate your savings the moment you are paid and check progress every Sunday.',
  },
  {
    keywords: ['career', 'job', 'promotion', 'business', 'work', 'startup', 'company', 'interview', 'freelance', 'lead'],
    house: 'slytherin',
    prophecy: 'Unstoppable momentum stirs! Slytherin lifts its banner for your leap — pair courageous outreach with undeniable craft.',
    actionStep: 'Share your work proudly once a month and connect with two mentors.',
  },
  {
    keywords: ['happy', 'happiness', 'joy', 'positive', 'mental', 'peace', 'calm', 'sleep', 'stress', 'family', 'friend', 'love'],
    house: 'hufflepuff',
    prophecy: 'Warm, loyal, and deeply wise — Hufflepuff embraces your intention. Guarding your peace is the finest magic of all.',
    actionStep: 'Keep a 20-minute screen-free morning ritual to ground every day.',
  },
  {
    keywords: ['travel', 'adventure', 'explore', 'trip', 'country', 'mountain', 'flight', 'world'],
    house: 'gryffindor',
    prophecy: 'A restless spirit! Gryffindor sends you toward new horizons — 2027 holds sunlit roads and stories begging to be lived.',
    actionStep: 'Pick dates for one real trip this month before the calendar fills up.',
  },
  {
    keywords: ['art', 'music', 'write', 'design', 'video', 'create', 'creative', 'paint', 'youtube', 'photo'],
    house: 'ravenclaw',
    prophecy: 'A creator’s spark! Ravenclaw crowns your quest — publish before perfection and let your voice ring clear.',
    actionStep: 'Create and share 12 pieces this year — one every month.',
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
    prophecy: `The Sorting Hat pauses... and calls out "${house.name.toUpperCase()}!" Your 2027 dream holds genuine spark — turn it into small weekly steps and watch it soar.`,
    actionStep: 'Take one quiet 15-minute step toward this goal within the next 24 hours.',
  };
}

export interface MotivationTemplate {
  keywords: string[];
  responses: string[];
}

export const MOTIVATION_TEMPLATES: MotivationTemplate[] = [
  {
    keywords: ['fit', 'gym', 'exercise', 'workout', 'health', 'weight', 'run', 'train', 'marathon', 'muscle', 'yoga', 'walk'],
    responses: [
      'Your fitness journey starts with a single step! Consistency beats perfection every single time — you have got this in 2027.',
      'Every champion was once a beginner! Start small, stay steady, and watch your strength grow brighter every week.',
      'Your body is capable of remarkable things! Celebrate every workout, every walk, and every healthy choice along the way.',
    ],
  },
  {
    keywords: ['learn', 'study', 'skill', 'course', 'read', 'book', 'code', 'coding', 'ai', 'degree', 'exam', 'build', 'tech'],
    responses: [
      'Knowledge is quiet magic! Stay curious, stay hungry, and 2027 will open doors you never knew existed.',
      'Investing in your mind always pays the finest dividends. Give your craft thirty focused minutes a day and watch it flourish.',
      'Embrace the hard chapters — that is exactly where mastery happens. Keep building, keep reading, keep growing!',
    ],
  },
  {
    keywords: ['save', 'money', 'financial', 'budget', 'invest', 'debt', 'wealth', 'income', 'salary', 'rich'],
    responses: [
      'Financial freedom begins with one intentional decision today. Small steady savings compound into big wins across 2027!',
      'Track kindly, save wisely, invest patiently. Every mindful step builds a calmer, brighter future.',
      'You are writing a stronger financial chapter — stay focused on long-term progress over quick noise.',
    ],
  },
  {
    keywords: ['career', 'job', 'promotion', 'business', 'work', 'startup', 'company', 'interview', 'freelance', 'lead'],
    responses: [
      'Your breakthrough is closer than it feels! Deliver excellence, share your work boldly, and trust your momentum.',
      'Great careers are built on courage and craft. Take smart risks, learn quickly, and step into bigger rooms in 2027.',
      'Opportunities love prepared hands — keep showing up with heart, integrity, and unmistakable skill.',
    ],
  },
  {
    keywords: ['happy', 'happiness', 'joy', 'positive', 'mental', 'peace', 'calm', 'sleep', 'stress', 'mind'],
    responses: [
      'Your peace of mind is priceless! Practice small moments of gratitude daily and protect your energy fiercely in 2027.',
      'Happiness grows when you slow down enough to notice it. Choose kindness toward yourself on every hard morning.',
      'Rest is not laziness — it is fuel for a brighter year. Set gentle boundaries and nurture what keeps you glowing.',
    ],
  },
  {
    keywords: ['travel', 'adventure', 'explore', 'trip', 'country', 'mountain', 'flight', 'world'],
    responses: [
      'The map is wide open! Book the trip, pack lightly, and collect stories in 2027 that will warm you for decades.',
      'New skylines change how we see ourselves — say yes to the journey waiting beyond your comfort zone!',
      'Here is to stamped passports, scenic detours, and breathtaking sunrises all through 2027.',
    ],
  },
  {
    keywords: ['art', 'music', 'write', 'design', 'video', 'create', 'creative', 'paint', 'photo', 'youtube'],
    responses: [
      'The world needs what only you can create! Publish before perfection and let your creativity breathe in 2027.',
      'Every masterpiece began as a messy first draft. Keep showing up to your blank page — magic meets momentum.',
      'Create generously, learn out loud, and enjoy watching your voice sharpen month after month.',
    ],
  },
  {
    keywords: ['family', 'friend', 'love', 'partner', 'relationship', 'kind', 'parents'],
    responses: [
      'Deep connections make every year richer! Call often, listen closely, and tell the people you love how much they mean to you.',
      'Love grows in quiet consistency — shared meals, honest talks, and showing up when it truly matters.',
      'May 2027 deepen every bond that fills your heart and surround you with steady warmth.',
    ],
  },
];

export function generateMotivation(resolution: string): string {
  const lower = resolution.toLowerCase();
  for (const tpl of MOTIVATION_TEMPLATES) {
    if (tpl.keywords.some((kw) => lower.includes(kw))) {
      return tpl.responses[Math.floor(Math.random() * tpl.responses.length)];
    }
  }
  const fallback = [
    'Powerful intention! Break it into small weekly steps, stay steady, and watch 2027 surprise you.',
    'Inspiring goal! Quiet consistency turns big dreams into proud reality — keep going!',
    'You already have what it takes. Trust your pace, celebrate small wins, and shine all through 2027!',
  ];
  return fallback[Math.floor(Math.random() * fallback.length)];
}

export const QUICK_WISH_HEADLINE = 'May 2027 be filled with moments that take your breath away!';

export function generatePersonalWish(name: string): string {
  const clean = name.trim() || 'Friend';
  const templates = [
    `Happy New Year 2027, ${clean}! May every morning bring fresh hope, quiet peace, and reasons to smile.`,
    `Wishing you a golden 2027, ${clean} — filled with breathtaking moments, brave leaps, and dreams fulfilled!`,
    `May 2027 open extraordinary doors for you, ${clean}, surrounded by loyal friends, great health, and endless laughter.`,
    `Here is to your brightest chapter yet, ${clean}! May courage, warmth, and wonderful surprises follow you all year.`,
    `Sending heartfelt blessings for 2027, ${clean} — may your hard work blossom and your heart always feel at home.`,
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}
