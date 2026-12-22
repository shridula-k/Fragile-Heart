export interface CrackScript {
  headline: string;
  quip: string;
  statusLabel: string;
}

export interface ShatterReceipt {
  headline: string;
  subtitle: string;
  cause: string;
  recovery: string;
  forecast: string;
}

export interface SnackOption {
  id: 'cookie' | 'coffee' | 'hug' | 'playlist';
  label: string;
  reaction: string;
  bubble: string;
}

export const INTACT_SUBTITLES: string[] = [
  "I promise I'll handle it like a mature adult. (I will not.)",
  "Scientifically rated 0% shatter-proof. Proceed with confidence.",
  "Warning: may immediately write a dramatic acoustic song about this.",
  "Completely fine. Totally chill. Definitely not sweating right now.",
];

export const HOVER_WHISPERS: string[] = [
  "Um. Why is your cursor hovering?",
  "Think about the shared memes!",
  "Hey, personal space please.",
  "Is this a boop or a threat?",
  "I just got emotionally hydrated...",
  "Maybe click literally anywhere else?",
];

export const CRACK_ROUNDS: CrackScript[][] = [
  [
    {
      headline: "Ow! Okay, rude.",
      quip: "Was that an accidental tap or a tiny declaration of war?",
      statusLabel: "Slightly offended",
    },
    {
      headline: "Whoa, easy there.",
      quip: "I am a delicate porcelain feeling, not a stress ball.",
      statusLabel: "Dramatically squinting",
    },
    {
      headline: "Fine. Opening sad playlist.",
      quip: "Queuing up rainy-window songs and staring at the ceiling.",
      statusLabel: "Mildly tragic",
    },
    {
      headline: "One more and I'm cooked.",
      quip: "Last chance to look at this cute face and reconsider.",
      statusLabel: "Hanging by a noodle",
    },
  ],
  [
    {
      headline: "Again?! Seriously?",
      quip: "We literally just glued me back together. The glue is still wet!",
      statusLabel: "Betrayed again",
    },
    {
      headline: "My warranty just expired.",
      quip: "Customer support said 'oof, good luck with that one.'",
      statusLabel: "Voided warranty",
    },
    {
      headline: "Calling my therapist cat.",
      quip: "He only sits on my keyboard, but honestly it helps.",
      statusLabel: "Seeking purrs",
    },
    {
      headline: "This feels personal now.",
      quip: "I saved you the crispy fries and this is how you repay me?",
      statusLabel: "One tap from confetti",
    },
  ],
  [
    {
      headline: "Okay, I'm bracing.",
      quip: "Putting on my tiny emotional helmet. Actually, I lost it.",
      statusLabel: "Unprotected",
    },
    {
      headline: "That made a weird crunch.",
      quip: "Pretty sure hearts are supposed to squish, not crunch.",
      statusLabel: "Questionably crispy",
    },
    {
      headline: "Practicing my faint.",
      quip: "Will I fall left onto the fainting couch or right into snacks?",
      statusLabel: "Oscar audition",
    },
    {
      headline: "Say goodbye to symmetry.",
      quip: "Prepare for absolute, adorable structural failure.",
      statusLabel: "Critically dramatic",
    },
  ],
];

export const SHATTER_RECEIPTS: ShatterReceipt[] = [
  {
    headline: "Well. You actually did it.",
    subtitle: "Look at all these cute little pieces you made. Go ahead, poke one.",
    cause: "Zero hesitation & suspiciously strong finger",
    recovery: "2 iced coffees, 1 nap, and a sincere pat",
    forecast: "100% chance of texting 'I'm fine.' with a period",
  },
  {
    headline: "Certified heartbreak speedrun.",
    subtitle: "Five taps flat. Honestly, I'm a little impressed and mostly sobbing.",
    cause: "Unprovoked tapping in the first degree",
    recovery: "Emergency chocolate & lying dramatically on the rug",
    forecast: "Staring out a bus window pretending it's a movie",
  },
  {
    headline: "Into adorable confetti.",
    subtitle: "No worries, I'll just sweep my dignity under the couch cushions.",
    cause: "Curiosity (and a tiny bit of chaos)",
    recovery: "Golden tape, extra cheese, and one good meme",
    forecast: "Bouncing back cuter than before, allegedly",
  },
  {
    headline: "Oof. Right in the feelings.",
    subtitle: "At least the shards match the color theme. Very aesthetic tragedy.",
    cause: "Refusal to respect fragile emotional glassware",
    recovery: "45 minutes of cuddling a blanket burrito",
    forecast: "Mildly dramatic sighing through Tuesday",
  },
];

export const SHARD_POKES: string[] = [
  "Hey, that's my good ventricle!",
  "Ow, stop poking my feelings!",
  "Careful, I just got swept here.",
  "Rude. Five stars for commitment though.",
  "I'm literally in pieces, give me a minute.",
  "Do you mind? I'm sulking in peace.",
  "Boing! Still cute while broken.",
  "That piece held all the best jokes.",
  "Please leave a voicemail after the sob.",
];

export const APOLOGY_LINES: string[] = [
  "Okay fine, I forgive you. Just share your fries next time.",
  "Apology accepted! Emotional tape applied with love.",
  "Aw, you actually blinked first. Heart status: instantly smug.",
  "Phew! Crisis averted. I put the sad playlist back on mute.",
];

export const HEALED_LINES: string[] = [
  "Patched with golden glue & mild delusion.",
  "Honestly? The golden cracks make me look mysterious.",
  "Brand new! Well, 'gently refurbished with extra drama.'",
  "Good as new. Ready to make terrible trusting decisions again.",
];

export const SNACKS: SnackOption[] = [
  {
    id: 'cookie',
    label: 'Warm cookie',
    reaction: "Oh, chocolate chip? All crimes are immediately forgotten.",
    bubble: "cronch cronch",
  },
  {
    id: 'coffee',
    label: 'Iced coffee',
    reaction: "Heart rate doubled, mood tripled. Ready to be dramatic responsibly.",
    bubble: "sip sip!",
  },
  {
    id: 'hug',
    label: 'Tiny hug',
    reaction: "Hold on, my seams are blushing. That actually worked.",
    bubble: "sqwish",
  },
  {
    id: 'playlist',
    label: 'Happy song',
    reaction: "Switching from rainy-bus tragedy to dancing in the kitchen.",
    bubble: "la la la",
  },
];

export function getDramaRank(shatters: number): string {
  if (shatters === 0) return "Untested & hopeful";
  if (shatters === 1) return "Soft launch sad";
  if (shatters === 2) return "Rainy window poet";
  if (shatters === 3) return "Rom-com climax";
  if (shatters === 4) return "Oscar nominee";
  if (shatters < 8) return "Professional porcelain";
  return "Unbothered legend";
}
