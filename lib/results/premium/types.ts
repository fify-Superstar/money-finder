export type PremiumWeek = {
  week: 1 | 2 | 3 | 4;
  title: string;
  timeNote: string;
  leftoverNote: string;
  steps: string[];
  /** Hours of the steps above. Never more than the buyer’s weekly hours. */
  scheduledHours: number;
  deferred: string[];
};

export type PremiumScript = {
  label: string;
  body: string;
};

export type PremiumListing = {
  platform: string;
  lead: string;
  copy: string;
};

export type PremiumIdeaPack = {
  ideaId: string;
  ideaName: string;
  fitNote: string;
  notes: string[];
  weeks: [PremiumWeek, PremiumWeek, PremiumWeek, PremiumWeek];
  pricing: {
    intro: string;
    factors: string[];
    closing: string;
  };
  messagesTitle: string;
  scripts: PremiumScript[];
  listings: PremiumListing[];
  listingNote: string | null;
};

export type PremiumSetupItem = {
  title: string;
  body: string;
  href: string;
  linkLabel: string;
};

export type PremiumCheckIn = {
  week: 1 | 2 | 3 | 4;
  prompt: string;
};

export type PremiumPack = {
  ideas: PremiumIdeaPack[];
  setupDisclaimer: string;
  setupItems: PremiumSetupItem[];
  ideaLicences: { ideaName: string; note: string }[];
  checkIns: PremiumCheckIn[];
  checkInNote: string;
};
