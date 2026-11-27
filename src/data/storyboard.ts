export interface DialogueLine {
  speaker: 'wife' | 'husband';
  speakerLabelBn: string;
  speakerLabelEn: string;
  lineBn: string;
  lineEn: string;
  audioStartSec: number;
  audioEndSec: number;
}

export interface StoryScene {
  id: string;
  number: string;
  titleBn: string;
  titleEn: string;
  timeRange: string;
  durationSec: number;
  audioStartSec: number;
  audioEndSec: number;
  imageUrl: string;
  shotType: string;
  visualDirectionBn: string;
  visualDirectionEn: string;
  lightingNote: string;
  motionPrompt: string;
  dialogues: DialogueLine[];
  endingBeatBn?: string;
}

export interface CharacterSpec {
  id: 'husband' | 'wife';
  roleBn: string;
  roleEn: string;
  portraitUrl: string;
  ageSummary: string;
  features: string[];
  wardrobe: string[];
  props: string[];
  defaultMotionPrompt: string;
}

export interface PaletteToken {
  name: string;
  nameBn: string;
  hex: string;
  role: string;
}

export const VOICEOVER_AUDIO_URL =
  '/assets/aistudio/__________________________________________a823d8b2.mp3';

export const STORY_METADATA = {
  titleBn: 'স্বামীর গোপন শপিং ও স্ত্রীর বাজিমাত',
  titleEn: 'The Secret Watch & The Real Boss',
  styleSummaryBn: 'Ghibli-অনুপ্রাণিত প্রিমিয়াম 3D, হ্যান্ড-পেইন্টেড টেক্সচারের অনুভূতি, নরম ও আবেগী মুখের অভিব্যক্তি',
  lightingSummaryBn: 'জানালা দিয়ে আসা বিকেলের সোনালি আলো, ভলিউমেট্রিক রে, নরম শ্যাডো',
  totalDurationLabel: '00:00 – 00:29',
};

export const STORY_SCENES: StoryScene[] = [
  {
    id: 'scene-1',
    number: '01',
    titleBn: 'গোপন অনলাইন শপিং',
    titleEn: 'Secret Sofa Scrolling',
    timeRange: '00:00 – 00:06',
    durationSec: 6.3,
    audioStartSec: 0,
    audioEndSec: 6.3,
    imageUrl: '/src/assets/images/scene_1_secret_shopping_1795796596601.jpg',
    shotType: 'Medium Two-Shot · Over-Sofa',
    visualDirectionBn: 'স্বামী চুপিচুপি মোবাইলে অনলাইন শপিং করছে। স্ত্রী পেছন থেকে এসে দাঁড়ায়।',
    visualDirectionEn: 'The husband secretly browses an online shopping app on the sofa while his wife quietly steps behind him to peek.',
    lightingNote: 'Golden afternoon rays through window; bougainvillea glow outside',
    motionPrompt:
      'Ghibli-inspired 3D animation: golden afternoon sunbeams drift gently across the warm cream living room while bougainvillea leaves sway softly outside the window. The husband nervously scrolls on his smartphone on the teal sofa, then startles slightly as his wife leans forward over his shoulder with a playful smile.',
    dialogues: [
      {
        speaker: 'wife',
        speakerLabelBn: 'স্ত্রী',
        speakerLabelEn: 'Wife',
        lineBn: 'কী গো, আবার কী কিনছ?',
        lineEn: 'Hey there, what are you buying again?',
        audioStartSec: 0,
        audioEndSec: 3.1,
      },
      {
        speaker: 'husband',
        speakerLabelBn: 'স্বামী',
        speakerLabelEn: 'Husband',
        lineBn: 'আরে না না! অফিসের একটা জরুরি কাজ করছি!',
        lineEn: 'Oh no, nothing! Just doing some urgent office work!',
        audioStartSec: 3.1,
        audioEndSec: 6.3,
      },
    ],
  },
  {
    id: 'scene-2',
    number: '02',
    titleBn: 'দামি ঘড়ির অজুহাত',
    titleEn: 'The Luxury Watch Excuse',
    timeRange: '00:06 – 00:12',
    durationSec: 6.2,
    audioStartSec: 6.3,
    audioEndSec: 12.5,
    imageUrl: '/src/assets/images/scene_2_luxury_watch_1795796597411.jpg',
    shotType: 'Over-the-Shoulder Close-Up',
    visualDirectionBn: 'স্ত্রী মোবাইলের দিকে তাকিয়ে দেখে স্বামী নতুন একটা দামি ঘড়ি অর্ডার করছে।',
    visualDirectionEn: 'The wife looks closely at his phone screen and catches him ordering an expensive wristwatch.',
    lightingNote: 'Soft rim light on tortoiseshell glasses and phone screen glow',
    motionPrompt:
      'Ghibli-inspired 3D character acting: camera pushes in slightly as the wife tilts her head knowingly toward the smartphone screen showing a luxury watch, raising one eyebrow. The husband blinks rapidly behind his thin metal glasses and gestures sheepishly with his hands as dust motes float in golden window light.',
    dialogues: [
      {
        speaker: 'wife',
        speakerLabelBn: 'স্ত্রী',
        speakerLabelEn: 'Wife',
        lineBn: 'ওহ! অফিসের কাজ এখন ঘড়ি কেনা হয়ে গেছে?',
        lineEn: 'Oh! So office work now means shopping for wristwatches?',
        audioStartSec: 6.3,
        audioEndSec: 9.8,
      },
      {
        speaker: 'husband',
        speakerLabelBn: 'স্বামী',
        speakerLabelEn: 'Husband',
        lineBn: 'আসলে বসের জন্য কিনছি!',
        lineEn: 'Actually, I am buying it for my boss!',
        audioStartSec: 9.8,
        audioEndSec: 12.5,
      },
    ],
  },
  {
    id: 'scene-3',
    number: '03',
    titleBn: 'বসের জন্য শাড়ি!',
    titleEn: 'A Saree for the Boss',
    timeRange: '00:12 – 00:18',
    durationSec: 5.8,
    audioStartSec: 12.5,
    audioEndSec: 18.3,
    imageUrl: '/src/assets/images/scene_3_saree_reveal_1795796598360.jpg',
    shotType: 'Medium Reaction Shot',
    visualDirectionBn: 'স্ত্রী মুচকি হেসে নিজের মোবাইল বের করে।',
    visualDirectionEn: 'With a sly smirk, the wife pulls out her own phone and reveals her counter-order.',
    lightingNote: 'Warm cross-light accentuating powder-blue abaya embroidery',
    motionPrompt:
      'Ghibli-inspired 3D animation: the wife smoothly raises her smartphone with a triumphant smirk, showing a silk saree order on screen. The husband in his navy suit freezes, his eyes widening in comic shock behind his glasses while afternoon sunlight shimmers on the curtains.',
    dialogues: [
      {
        speaker: 'wife',
        speakerLabelBn: 'স্ত্রী',
        speakerLabelEn: 'Wife',
        lineBn: 'খুব ভালো! আমিও তোমার বসের জন্য একটা শাড়ি অর্ডার করেছি!',
        lineEn: 'Wonderful! I also ordered a saree for your boss!',
        audioStartSec: 12.5,
        audioEndSec: 16.0,
      },
      {
        speaker: 'husband',
        speakerLabelBn: 'স্বামী',
        speakerLabelEn: 'Husband',
        lineBn: '(অবাক হয়ে) কী! বস শাড়ি পরে?',
        lineEn: '(Shocked) What?! The boss wears sarees?',
        audioStartSec: 16.0,
        audioEndSec: 18.3,
      },
    ],
  },
  {
    id: 'scene-4',
    number: '04',
    titleBn: 'আসল বস তো আমি!',
    titleEn: 'The Real Boss Reveal',
    timeRange: '00:18 – 00:29',
    durationSec: 11.2,
    audioStartSec: 18.3,
    audioEndSec: 29.5,
    imageUrl: '/src/assets/images/scene_4_real_boss_1795796599275.jpg',
    shotType: 'Wide Comic Finale',
    visualDirectionBn: 'স্ত্রী হেসে বলে, স্বামী মাথায় হাত দিয়ে বসে পড়ে।',
    visualDirectionEn: 'The wife laughs heartily while delivering the punchline as the husband slumps onto the sofa holding his head.',
    lightingNote: 'Warm golden afternoon beam framing the comic finale',
    motionPrompt:
      'Ghibli-inspired 3D animation finale: the wife bursts into warm, hearty laughter while pointing playfully as golden afternoon light glows around her powder-blue hijab. Beside her on the teal cushions, the husband slumps forward with both hands on his head in comic helplessness and shakes his head gently.',
    dialogues: [
      {
        speaker: 'wife',
        speakerLabelBn: 'স্ত্রী',
        speakerLabelEn: 'Wife',
        lineBn: 'না গো, তোমার বস তো আমি! এবার বিলটা দাও!',
        lineEn: 'No dear, I am your boss! Now pay the bill!',
        audioStartSec: 18.3,
        audioEndSec: 23.2,
      },
      {
        speaker: 'husband',
        speakerLabelBn: 'স্বামী',
        speakerLabelEn: 'Husband',
        lineBn: 'হায় আল্লাহ! চাকরিটাও তোমার, বসও তুমি, বেতনটাও তোমার!',
        lineEn: 'Oh goodness! The job is yours, the boss is you, and the salary is yours too!',
        audioStartSec: 23.2,
        audioEndSec: 29.5,
      },
    ],
    endingBeatBn: 'শেষে স্ত্রীর অট্টহাসি, স্বামীর অসহায় মুখ!',
  },
];

export const CHARACTER_BIBLE: CharacterSpec[] = [
  {
    id: 'husband',
    roleBn: 'স্বামী · প্রধান চরিত্র',
    roleEn: 'Husband · Age ~30',
    portraitUrl: '/src/assets/images/char_husband_portrait_1795796599584.jpg',
    ageSummary: 'Slim young South Asian man around 30, stylized Ghibli-inspired 3D character',
    features: [
      'Soft oval face with gentle jawline and warm medium-brown skin',
      'Large expressive dark-brown eyes behind thin metal-frame glasses',
      'Thick short black wavy hair with soft side-swept volume',
      'Mild boyish expression shifting to comic panic',
    ],
    wardrobe: [
      'Fitted navy-blue suit jacket and tailored trousers',
      'Crisp white dress shirt paired with a maroon tie',
      'Black leather belt and black leather oxford shoes',
    ],
    props: [
      'Wristwatch with brown leather strap on left wrist',
      'Smartphone displaying luxury watch store page',
    ],
    defaultMotionPrompt:
      'Ghibli-inspired 3D character showcase: gentle afternoon sunlight sweeps across the character as he adjusts his thin metal-frame glasses, glances at his brown leather wristwatch, and offers a mild boyish smile.',
  },
  {
    id: 'wife',
    roleBn: 'স্ত্রী · আসল বস',
    roleEn: 'Wife · Late 20s',
    portraitUrl: '/src/assets/images/char_wife_portrait_1795796599130.jpg',
    ageSummary: 'Young South Asian woman in her late 20s, soft gently rounded build',
    features: [
      'Soft round face, warm wheatish skin, and defined eyebrows',
      'Dark-brown eyes behind dark tortoiseshell red-brown rectangular glasses',
      'Tiny nose stud, bright pink-magenta lipstick, warm confident smile',
    ],
    wardrobe: [
      'Light powder-blue chiffon hijab draped in soft folds over chest',
      'Dark navy under-cap edge subtly visible at the forehead',
      'Matching powder-blue abaya with delicate gold-beige floral embroidery and jeweled beaded trim on cuffs and neckline',
    ],
    props: [
      'Olive-and-black structured handbag with black strap resting on sofa arm',
      'Smartphone showing online silk saree cart',
    ],
    defaultMotionPrompt:
      'Ghibli-inspired 3D character showcase: warm golden window rays illuminate the delicate gold-beige floral embroidery on her powder-blue abaya as her chiffon hijab shifts gently and she breaks into a knowing, confident smile.',
  },
];

export const COLOR_PALETTE: PaletteToken[] = [
  { name: 'Warm Cream', nameBn: 'ওয়ার্ম ক্রিম', hex: '#F3E9D8', role: 'Living room walls, curtains & afternoon warmth' },
  { name: 'Teal Cushion', nameBn: 'টিল কুশন', hex: '#26787B', role: 'Sofa upholstery & living room depth' },
  { name: 'Powder Blue', nameBn: 'পাউডার-ব্লু', hex: '#9FC2E3', role: 'Wife’s chiffon hijab & embroidered abaya' },
  { name: 'Navy & Maroon', nameBn: 'নেভি ও মেরুন', hex: '#1F3A60', role: 'Husband’s suit paired with #7A2332 maroon tie' },
  { name: 'Bougainvillea', nameBn: 'বাগানবিলাস গোলাপি', hex: '#D64587', role: 'Exterior garden blooms framing window rays' },
];
