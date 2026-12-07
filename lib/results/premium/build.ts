import type { PlanStep } from "../../matching/types.ts";
import type {
  MappedAnswers,
  MatchReport,
  Opportunity,
} from "../../matching/types.ts";
import { stepsFromActions } from "../planWeek.ts";
import type {
  PremiumCheckIn,
  PremiumIdeaPack,
  PremiumListing,
  PremiumPack,
  PremiumScript,
  PremiumSetupItem,
  PremiumWeek,
} from "./types.ts";

const COLD = "Cold calling or hard selling";
const CAMERA = "Being on camera";
const SOCIAL = "Creating social media content";
const UPFRONT = "High upfront costs";
const PHYSICAL = "Physically demanding work";
const EVENINGS = "Working evenings or weekends";
const UNPREDICTABLE = "Unpredictable income";
const SPEAKING = "Public speaking";

export const PREMIUM_OFFICIAL_LINKS = {
  abn: "https://www.abr.gov.au/",
  gst: "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst",
  records:
    "https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/record-keeping-for-business",
  insurance:
    "https://business.gov.au/risk-management/insurance/types-of-business-insurance",
  licences: "https://ablis.business.gov.au/",
  licencesGuide:
    "https://business.gov.au/registrations/register-licences-and-permits",
  starting: "https://business.gov.au/guide/starting",
} as const;

const WEEK_TITLES: [string, string, string, string] = [
  "Get the work ready",
  "Put it where someone can see it",
  "One first message",
  "Check what you spent and decide",
];

type ListingSpec = {
  platform: string;
  skipIfAvoidance?: string;
};

const LISTINGS: Record<string, ListingSpec[]> = {
  "V9-01": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-02": [{ platform: "Shopify" }],
  "V9-03": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-04": [],
  "V9-05": [{ platform: "Uber" }],
  "V9-06": [{ platform: "YouTube" }],
  "V9-07": [{ platform: "A one-page offer" }],
  "V9-08": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-09": [{ platform: "Amazon Associates Australia" }],
  "V9-10": [
    { platform: "Superprof Australia" },
    { platform: "Airtasker" },
    { platform: "Gumtree" },
  ],
  "V9-11": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-12": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-13": [{ platform: "Etsy" }],
  "V9-14": [
    { platform: "Mad Paws" },
    { platform: "Airtasker" },
    { platform: "Gumtree" },
    { platform: "Facebook Marketplace" },
  ],
  "V9-15": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-16": [{ platform: "Apple App Store" }, { platform: "Google Play" }],
  "V9-17": [
    { platform: "Gumtree" },
    { platform: "Facebook Marketplace" },
    { platform: "Instagram", skipIfAvoidance: SOCIAL },
  ],
  "V9-18": [{ platform: "A one-page offer" }],
  "V9-19": [{ platform: "A short sales page" }],
  "V9-20": [
    { platform: "Airtasker" },
    { platform: "Gumtree" },
    { platform: "Facebook Marketplace" },
  ],
  "V9-21": [{ platform: "Upwork" }, { platform: "Fiverr" }],
  "V9-22": [{ platform: "LinkedIn" }, { platform: "Fiverr" }],
  "V9-23": [{ platform: "A one-page offer" }, { platform: "Fiverr" }],
  "V9-24": [
    { platform: "Etsy" },
    { platform: "eBay Australia" },
    { platform: "Fiverr" },
  ],
  "V9-25": [{ platform: "A one-page offer" }, { platform: "Fiverr" }],
  "V9-26": [
    { platform: "Airtasker" },
    { platform: "Gumtree" },
    { platform: "Facebook Marketplace" },
  ],
};

const NO_CUSTOMER_IDEAS = new Set(["V9-04", "V9-06", "V9-09", "V9-16"]);

/** First-person offer. Plan steps stay addressed to the buyer; this is for messages and listings. */
const CUSTOMER_OFFER: Record<string, string> = {
  "V9-01":
    "write a short piece on a subject I already know, and show samples before you decide",
  "V9-02":
    "describe one product clearly, including what it costs me to land it in Australia, before any advertising",
  "V9-03":
    "take one defined admin task, such as an inbox or a calendar, inside the hours I have",
  "V9-05":
    "drive only inside the hours I set, after the current car, licence, and insurance rules are met",
  "V9-06":
    "publish a short video on a topic I can explain, with the gear I already own",
  "V9-07":
    "prepare a small set of posts for a business I already understand, as a short trial",
  "V9-08":
    "make a simple visual and show you samples before you decide",
  "V9-09":
    "write about a product I have already used, and follow the program’s current rules before I add a link",
  "V9-10":
    "teach one subject I have already taught, in a single lesson",
  "V9-11":
    "build one simple page for a kind of business I understand, and show you that sample first",
  "V9-12":
    "enter a defined batch of rows and tell you how long that batch took",
  "V9-13":
    "prepare designs I have the right to sell, and check the current fees before I publish",
  "V9-14":
    "walk a dog in the daytime hours I have set",
  "V9-15":
    "rewrite a short piece of sales copy and show you a before-and-after",
  "V9-16":
    "build one small screen someone can try, before any extra features",
  "V9-17":
    "do a local photo sitting with a camera I already own, including a first edit",
  "V9-18":
    "connect Search Console to one site and write five findings in plain language. I do not promise a ranking",
  "V9-19":
    "prepare one lesson I have already taught, with a refund rule written before any payment",
  "V9-20":
    "help with one home-technology problem I can finish in a single hour. I do not do electrical work",
  "V9-21":
    "edit a short piece and show you the before-and-after",
  "V9-22":
    "rewrite one resume or profile from questions I send you first",
  "V9-23":
    "rewrite one business email and show you the before-and-after",
  "V9-24":
    "rewrite a marketplace listing and show you the original beside the new version",
  "V9-25":
    "turn one piece you already have into a short summary and a few notes",
  "V9-26":
    "quote a job my current licence already covers, with travel included in the price we agree",
};

function customerOffer(opportunity: Opportunity): string {
  return (
    CUSTOMER_OFFER[opportunity.id] ??
    clean(opportunity.actions[0] ?? opportunity.name)
  );
}

type Task = { label: string; hours: number };

function clip(value: string, max = 140): string {
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max - 1).trimEnd()}…`;
}

function clean(label: string): string {
  return label.trim().replace(/\.+$/, "");
}

function roundHours(value: number): number {
  return Math.round(value * 10) / 10;
}

function formatDuration(hours: number): string {
  if (hours <= 0) return "a few minutes";
  if (hours <= 0.5) return "about 30 minutes";
  if (hours === 1) return "about 1 hour";
  return `about ${roundHours(hours)} hours`;
}

function avoids(mapped: MappedAnswers, item: string): boolean {
  return mapped.avoidances.includes(item);
}

function sourceSteps(opportunity: Opportunity): PlanStep[] {
  if (opportunity.planSteps && opportunity.planSteps.length > 0) {
    return [...opportunity.planSteps];
  }
  return stepsFromActions(opportunity.actions);
}

function listingSpecs(
  opportunity: Opportunity,
  mapped: MappedAnswers,
): ListingSpec[] {
  const specs = LISTINGS[opportunity.id] ?? [];
  return specs.filter(
    (spec) =>
      !spec.skipIfAvoidance || !avoids(mapped, spec.skipIfAvoidance),
  );
}

function platformLead(platform: string): string {
  switch (platform) {
    case "Upwork":
      return "Proposal. Keep it short. Read Upwork’s current fee before you send it.";
    case "Fiverr":
      return "Gig description. Read Fiverr’s current fee before you publish a price.";
    case "Airtasker":
      return "Task description. Quoting is free. Read the current tasker fee in your account before you rely on a price.";
    case "Gumtree":
      return "Gumtree ad. Say what you will do and the hours you have. Do not pay for a feature upgrade this month.";
    case "Facebook Marketplace":
      return "Marketplace listing for your local area. Do not pay to boost it this month.";
    case "Mad Paws":
      return "Sitter profile. Read Mad Paws’ current fee before you set a price.";
    case "Superprof Australia":
      return "Tutor profile. Read Superprof’s current first-lesson and fee rules before you publish.";
    case "LinkedIn":
      return "About section, or a message you can paste. Do not buy a leads list.";
    case "Etsy":
      return "Listing draft. Read the current listing and transaction fees before you set a price.";
    case "eBay Australia":
      return "Listing draft. Read the current fees before you set a price.";
    case "Shopify":
      return "Product description. Do not turn on ads until the total cost fits the budget you named.";
    case "YouTube":
      return "Video description.";
    case "Uber":
      return "Notes for the driver app. This is not a public ad.";
    case "Apple App Store":
    case "Google Play":
      return "Store listing draft. Read the current developer fee before you pay it.";
    case "Amazon Associates Australia":
      return "Page intro. Read the current program rules before you add a link.";
    case "A one-page offer":
      return "Offer you can paste into a message or onto a single page.";
    case "A short sales page":
      return "Page draft. Write the refund rule before you take a payment.";
    case "Instagram":
      return "Caption. Skip posting it if you would rather not.";
    default:
      return "Draft you can paste.";
  }
}

function limitsSentence(mapped: MappedAnswers): string {
  const parts: string[] = [];
  if (avoids(mapped, EVENINGS)) {
    parts.push("I’m not available in the evenings or on weekends.");
  }
  if (avoids(mapped, CAMERA)) {
    parts.push("I won’t do on-camera or video-call work.");
  }
  if (avoids(mapped, SOCIAL)) {
    parts.push("I won’t create social media content as part of this.");
  }
  if (avoids(mapped, COLD)) {
    parts.push("Please reply here. I’m not making cold calls.");
  }
  if (avoids(mapped, PHYSICAL)) {
    parts.push("I’m not taking physically demanding jobs.");
  }
  if (avoids(mapped, SPEAKING)) {
    parts.push("I’m not taking public-speaking work.");
  }
  if (avoids(mapped, UPFRONT)) {
    parts.push("I’m not asking anyone to pay a setup cost up front.");
  }
  return parts.join(" ");
}

function joinBlocks(blocks: Array<string | false>): string {
  return blocks.filter((block): block is string => Boolean(block)).join("\n");
}

function serviceCopy(
  opportunity: Opportunity,
  mapped: MappedAnswers,
  platform: string,
): string {
  const offer = customerOffer(opportunity);
  const background = clip(mapped.assets);
  const limits = limitsSentence(mapped);
  const caution = listingCaution(opportunity.id);
  return joinBlocks([
    `${opportunity.name}`,
    "",
    `I can ${offer}.`,
    `I can do this inside ${mapped.timeLabel} a week.`,
    background ? `Background I can mention: ${background}` : false,
    limits || `I will say no if a job needs more than ${mapped.timeLabel} a week.`,
    `Price: I will confirm a price after I check three current ${platform} listings and the current fee. This draft does not name a rate.`,
    caution,
    `Note to myself: do not spend more than the starting budget I named (“${mapped.budgetLabel}”) to set this up.`,
  ]);
}

function listingCaution(id: string): string {
  switch (id) {
    case "V9-18":
      return "I do not promise a Google ranking.";
    case "V9-06":
      return "This description does not promise views or a partner payment.";
    case "V9-26":
      return "Only list work the licence you already hold covers. Do not start a paid lead plan this month.";
    case "V9-05":
      return "Check the current driver, car, and insurance rules before you go online.";
    case "V9-19":
      return "Say what the lesson covers. Do not promise a job, a grade, or an outcome for the buyer.";
    case "V9-09":
      return "Describe a product you have already used. Say if a link may pay a commission. Do not promise that the page will be paid.";
    case "V9-02":
      return "Do not turn ads on until product cost, shipping, and the ad spend fit the budget you named.";
    case "V9-13":
      return "Only publish designs you have the right to sell.";
    case "V9-10":
      return "If the student is a child, check the Working with Children rule in your state or territory before the first lesson.";
    case "V9-20":
      return "This is home technology help. It is not electrical work, and I will not advertise a licence I do not hold.";
    case "V9-04":
      return "This is not financial advice.";
    default:
      return "";
  }
}

function specialListingCopy(
  opportunity: Opportunity,
  mapped: MappedAnswers,
  platform: string,
): string | null {
  const time = mapped.timeLabel;
  const budget = mapped.budgetLabel;
  const task = clean(opportunity.actions[0] ?? opportunity.name);

  if (opportunity.id === "V9-24" && (platform === "Etsy" || platform === "eBay Australia")) {
    return joinBlocks([
      `Sample ${platform} listing. This is a practice piece, not an item you are selling.`,
      "",
      "Title: Handmade ceramic mug, speckled glaze",
      "",
      "Replace every detail with the seller’s real item before this is published.",
      "",
      "Description: A stoneware mug for tea or coffee. Speckled glaze, comfortable handle. Measure the real item before you publish a size. Say whether it is dishwasher safe only if the maker says so.",
      "",
      "What is included: one mug. Shipping and returns: copy the seller’s actual policy. Do not invent a delivery time.",
      "",
      "Price: leave the number blank until you and the seller have read the current fees and compared three similar listings. This sample does not name a price.",
      "",
      `You named ${time} a week. Time one listing, then offer only as many as those hours can finish. Do not spend more than “${budget}”.`,
    ]);
  }

  if (opportunity.id === "V9-13" && platform === "Etsy") {
    return joinBlocks([
      "Title: [Your design name]",
      "",
      "Description: Say what is printed, the colour, and that the item is made when it is ordered. Do not claim it is already in Australia unless the printer’s shipping page says so.",
      "",
      "Before you publish: write down the current Etsy fees and the printer’s base cost and shipping. If what is left is not worth the hour, do not publish yet.",
      "",
      "Only upload art you have the right to sell.",
      `Do not spend more than “${budget}” on samples or ads this month.`,
      `Design time counts toward the ${time} you named.`,
    ]);
  }

  if (opportunity.id === "V9-02" && platform === "Shopify") {
    return joinBlocks([
      "Product title: [one product you can explain in a sentence]",
      "",
      "Description: what it is, who it is for, and how it arrives. Do not copy a supplier’s suggested price.",
      "",
      `Before any ad: add the product cost, Australian shipping, and the plan price. If that total is above “${budget}”, do not turn ads on.`,
      `Shop setup has to fit inside ${time} a week.`,
    ]);
  }

  if (opportunity.id === "V9-06" && platform === "YouTube") {
    const camera = avoids(mapped, CAMERA)
      ? "You asked to avoid being on camera. Do not publish a face-to-camera video."
      : "Film with gear you already own.";
    return joinBlocks([
      "Title: [one topic you can explain]",
      "",
      "Description: In this video I show one specific thing. I say what the video does not cover.",
      camera,
      "This description does not promise views or a partner payment. Read the current partner rules before you expect anything back.",
      `Filming and editing count toward the ${time} you named.`,
    ]);
  }

  if (opportunity.id === "V9-05" && platform === "Uber") {
    return joinBlocks([
      "Before you go online:",
      `Check the current car, licence, and insurance rules in the driver app.`,
      `Set the hours in the app so they stay inside ${time}.`,
      avoids(mapped, EVENINGS)
        ? "You asked to avoid evenings and weekends. Do not go online then."
        : "Stop when the hours you named are used.",
      "The fare a rider sees is not your pay. Fuel, insurance, and the service fee come off first. Read the current fee in the app.",
      "Ride-sourcing has its own GST rule. Use the setup checklist.",
      `Do not spend more than “${budget}” getting the car ready.`,
    ]);
  }

  if (
    opportunity.id === "V9-16" &&
    (platform === "Apple App Store" || platform === "Google Play")
  ) {
    return joinBlocks([
      "Short description: one screen, what it does, and what it does not do.",
      `Build only what fits ${time} a week: ${task}.`,
      "Do not write a price until you have read the current developer fee.",
      "This text does not promise downloads or sales.",
      `Do not pay an account fee that does not fit “${budget}”.`,
    ]);
  }

  if (opportunity.id === "V9-09" && platform === "Amazon Associates Australia") {
    return joinBlocks([
      "Page title: How I use [a product I have already paid for]",
      "",
      "Write what you actually did with it. Say that a link may pay a commission. Do not promise that the page will be paid.",
      "Read the current program rules before you add a link.",
      `Writing time counts toward ${time} a week.`,
    ]);
  }

  if (opportunity.id === "V9-19" && platform === "A short sales page") {
    return joinBlocks([
      "Lesson title: [one lesson you have already taught]",
      "",
      "Who it is for. What the lesson covers. What it does not cover.",
      "Refund rule: write it here before you take a payment.",
      "Do not promise a job, a grade, or an income for the person who buys it.",
      avoids(mapped, CAMERA)
        ? "You asked to avoid being on camera. Write the lesson, or use audio you are comfortable with."
        : false,
      `Keep production inside ${time} a week, and inside “${budget}”.`,
    ]);
  }

  if (opportunity.id === "V9-18") {
    return joinBlocks([
      `${mapped.firstName.trim() || "I"} will connect Search Console to one site and write five findings in plain language.`,
      "I do not promise a Google ranking.",
      `The check fits inside ${time} a week.`,
      limitsSentence(mapped),
      "Price: I will confirm it after I know the site. This draft does not name a rate.",
    ]);
  }

  return null;
}

function buildListings(
  opportunity: Opportunity,
  mapped: MappedAnswers,
): PremiumListing[] {
  return listingSpecs(opportunity, mapped).map((spec) => ({
    platform: spec.platform,
    lead: platformLead(spec.platform),
    copy:
      specialListingCopy(opportunity, mapped, spec.platform) ??
      serviceCopy(opportunity, mapped, spec.platform),
  }));
}

function buildScripts(
  opportunity: Opportunity,
  mapped: MappedAnswers,
): PremiumScript[] {
  if (opportunity.id === "V9-04") {
    const budget = mapped.budgetLabel;
    return [
      {
        label: "Note to yourself before you move any money",
        body: joinBlocks([
          `I named a starting budget of “${budget}”. I will not move more than that.`,
          "I will read the broker’s current fee and the fund’s fee before I deposit.",
          "A distribution is not a wage. The price can fall.",
          "Money Finder is not financial advice.",
        ]),
      },
      {
        label: "Question for a licensed adviser, if you want advice",
        body: joinBlocks([
          "I am looking at a small first purchase inside a budget I have already named.",
          "I am not asking you to promise a return.",
          "What should I read before I open an account, and what would make this a poor fit for me?",
        ]),
      },
      {
        label: "What not to send a friend",
        body: joinBlocks([
          "I’m reading about this for myself.",
          "I am not suggesting you buy what I buy, and I am not a licensed adviser.",
          "If you want advice about your own money, talk to someone who is licensed to give it.",
        ]),
      },
    ];
  }

  const name = mapped.firstName.trim() || "there";
  const offer = customerOffer(opportunity);
  const limits = limitsSentence(mapped);
  const background = clip(mapped.assets);
  const cold = avoids(mapped, COLD);

  return [
    {
      label: "Someone who already knows you",
      body: joinBlocks([
        `Hi, it’s ${name}.`,
        "",
        `I’m starting ${opportunity.name} in the time I actually have (${mapped.timeLabel}). I can ${offer}.`,
        background ? `A bit about where I’m starting: ${background}` : false,
        limits,
        "If you know one person who might need that, I can send a short sample. If not, no worries. I won’t ask you to pass on a hard pitch.",
      ]),
    },
    {
      label: "Reply when someone enquires",
      body: joinBlocks([
        "Thanks for getting in touch.",
        "",
        `I can take a small piece of this inside ${mapped.timeLabel} a week. I can ${offer}.`,
        limits,
        "I will confirm a price after I check current listings and any platform fee. I don’t have a rate in this first reply.",
        "If the timing doesn’t fit those hours, it’s fine to leave it.",
      ]),
    },
    {
      label: cold
        ? "Follow-up only if they already replied"
        : "One follow-up, a week later",
      body: cold
        ? joinBlocks([
            "Hi, checking whether you still want the sample I mentioned.",
            "",
            "If I don’t hear back, I won’t message again. This note only goes to someone I already know.",
          ])
        : joinBlocks([
            `Hi, I sent a short note last week about ${opportunity.name}.`,
            "",
            "If the timing is wrong, no problem. I won’t keep following up.",
            limits,
          ]),
    },
  ];
}

function ideaCaution(id: string): string | null {
  switch (id) {
    case "V9-26":
      return "Do not start a hipages or ServiceSeeking plan in these 30 days. Read Airtasker’s current fee before you quote, and only quote work your current licence covers.";
    case "V9-18":
      return "Do not promise a Google ranking in anything you write or send.";
    case "V9-04":
      return "Money Finder is not financial advice. Do not deposit more than the budget you named, and do not tell other people what to buy.";
    case "V9-06":
      return "Read YouTube’s current partner rules before you expect a payment. This plan does not assume a payment arrives.";
    case "V9-05":
      return "Do not go online until the car, licence, and insurance match the current driver rules. Your existing car insurance may not cover this.";
    case "V9-02":
      return "Do not treat a supplier’s suggested price as money you keep. Do not turn on ads until the costs fit the budget you named.";
    case "V9-13":
      return "Open the shop only after you have written the current fees next to a sample price, and only if what is left is still worth your time.";
    case "V9-10":
      return "Keep lessons inside the hours you named. If you will work with children, check the Working with Children rule in your state or territory first.";
    case "V9-20":
      return "Do not take electrical work. Do not advertise a licence you do not hold.";
    case "V9-19":
      return "Write the refund rule before you take a payment. Do not promise a result for the person who buys the lesson.";
    default:
      return null;
  }
}

function licenceNote(opportunity: Opportunity): string {
  switch (opportunity.id) {
    case "V9-04":
      return "An ABN does not let you give financial advice. Buying for yourself is different from telling other people what to buy. If you want personal advice, use a licensed adviser. Money Finder is not financial advice.";
    case "V9-05":
      return "Check the current driver and vehicle rules for your state or territory, and Uber’s current rules, before you drive passengers. Ride-sourcing has to register for GST even when turnover is under A$75,000. Your car insurance may not cover this work. Read the policy.";
    case "V9-10":
      return "If you tutor children, check whether your state or territory expects a Working with Children Check. Confirm the current rule on your state government site before the first lesson.";
    case "V9-14":
      return "Some councils have rules about how many dogs one person can walk. Ask your council before you advertise a group walk. Consider public liability insurance before the first paid walk.";
    case "V9-17":
      return "Portrait work does not usually need a trade licence. If you photograph at a school or on private property, ask what permission they require. Consider public liability insurance before a paid sitting.";
    case "V9-20":
      return "Home technology help is not a licensed electrical trade. Do not do electrical work, and do not advertise a licence you do not hold.";
    case "V9-26":
      return "Only advertise work your current licence covers. Electrical, plumbing, and similar trades are licensed by the state or territory. Check the licence on your state site, and use the licence search on business.gov.au, before you quote.";
    case "V9-02":
      return "If you sell goods, check whether product safety rules apply to that product. business.gov.au’s starting guide and the licence search are the places to look. Do not guess.";
    case "V9-13":
      return "Only sell designs you have the right to use. Read the marketplace’s current intellectual-property rules before you publish.";
    case "V9-16":
      return "Writing software does not by itself need a trade licence. The app store’s own developer rules still apply. Read them before you pay an account fee.";
    default:
      return "Many of these ideas do not need a trade licence to start. If a platform, a council, or a client asks for one, check the current rule on business.gov.au rather than guessing. Do not advertise a licence you do not hold.";
  }
}

function takeForWeek(tasks: Task[], hourBudget: number): {
  taken: Task[];
  rest: Task[];
} {
  const budget = Math.max(hourBudget, 0);
  const taken: Task[] = [];
  const rest: Task[] = [];
  let used = 0;

  for (const task of tasks) {
    if (taken.length === 0 && task.hours > budget && budget > 0) {
      taken.push({
        label: `In the time you have this week: ${task.label}`,
        hours: budget,
      });
      used = budget;
      continue;
    }
    if (used + task.hours > budget + 0.001) {
      rest.push(task);
      continue;
    }
    taken.push(task);
    used = roundHours(used + task.hours);
  }

  return { taken, rest };
}

function presentSteps(
  tasks: Task[],
  weekHours: number,
  weekdayOnly: boolean,
): string[] {
  const useDays = weekHours >= 10 && tasks.length >= 2;
  const useSessions = !useDays && weekHours >= 5 && tasks.length >= 2;
  const days = weekdayOnly
    ? ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    : ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  return tasks.map((task, index) => {
    const body = `${task.label} (${formatDuration(task.hours)})`;
    if (useDays) {
      const day = days[index];
      return day ? `${day}: ${body}` : `Later this week: ${body}`;
    }
    if (useSessions) return `Session ${index + 1}: ${body}`;
    return body;
  });
}

function buildWeeks(
  opportunity: Opportunity,
  mapped: MappedAnswers,
  platforms: string[],
): {
  weeks: PremiumIdeaPack["weeks"];
  skippedAvoidance: number;
  skippedCost: number;
} {
  const steps = sourceSteps(opportunity);
  const skippedAvoidance: PlanStep[] = [];
  const affordable: PlanStep[] = [];
  let budgetLeft = Math.max(mapped.budgetDollars, 0);

  for (const step of steps) {
    if (step.avoidIf?.some((item) => mapped.avoidances.includes(item))) {
      skippedAvoidance.push(step);
      continue;
    }
    if (step.cost > budgetLeft) {
      continue;
    }
    affordable.push(step);
    budgetLeft -= step.cost;
  }

  const skippedCost = steps.length - skippedAvoidance.length - affordable.length;
  const hours = Math.max(mapped.timeHours, 0);
  const prepare: Task[] = [];
  const assets = clip(mapped.assets);
  if (assets) {
    prepare.push({
      label: `Start from what you already wrote: “${assets}”`,
      hours: 0.5,
    });
  }
  for (const step of affordable) {
    prepare.push({ label: clean(step.label), hours: Math.max(step.hours, 0.5) });
  }
  if (prepare.length === 0) {
    prepare.push({
      label: clean(opportunity.actions[0] ?? `Read the current rules for ${opportunity.name} and stop`),
      hours: 0.5,
    });
  }

  const publish: Task[] = platforms.map((platform) => ({
    label: `Draft the ${platform} copy in the starter kit below. Read that platform’s current fees before you publish. Do not pay for a plan, a boost, or an ad yet`,
    hours: 0.5,
  }));
  if (platforms.length === 0) {
    publish.push({
      label:
        "This idea is not something you list on Airtasker, Facebook Marketplace, Gumtree, Etsy, or Fiverr. Write down the rule you will follow before you move any money, and do not go past the budget you named",
      hours: 1,
    });
  } else {
    publish.push({
      label:
        "Open three current listings for the same kind of work. Note what is included and the fee. Do not copy a number into your offer yet",
      hours: 0.5,
    });
  }

  const outreach: Task[] = [];
  if (avoids(mapped, COLD)) {
    outreach.push({
      label:
        "Send the warm script to one person who already knows you. You asked to avoid cold calling, so do not message strangers",
      hours: 0.5,
    });
    outreach.push({
      label:
        "If they have not replied, stop. Do not send a second note to anyone who has not answered",
      hours: 0.5,
    });
  } else {
    outreach.push({
      label:
        "Send one short message, using the script below. Stop after that one message",
      hours: 0.5,
    });
    outreach.push({
      label:
        "One week later, send the single follow-up. If there is still no reply, stop",
      hours: 0.5,
    });
  }
  if (avoids(mapped, EVENINGS)) {
    outreach.push({
      label:
        "Keep every message and every job inside weekday daytime. You asked to avoid evenings and weekends",
      hours: 0.5,
    });
  }

  const review: Task[] = [
    {
      label: `Write what you finished and what you spent. Check it against the starting budget you named (“${mapped.budgetLabel}”)`,
      hours: 0.5,
    },
    {
      label:
        "Decide which of your three ideas still fits the hours you have. Stop the ones that do not",
      hours: 0.5,
    },
    {
      label: "Do not add a new subscription, ad, or lead plan this week",
      hours: 0.5,
    },
  ];

  const buckets = [prepare, publish, outreach, review];
  const weekdayOnly = avoids(mapped, EVENINGS);
  const weeks = buckets.map((bucket, index) => {
    const { taken, rest } = takeForWeek(bucket, hours);
    const scheduledHours = roundHours(
      taken.reduce((sum, task) => sum + task.hours, 0),
    );
    const stepsText =
      taken.length > 0
        ? presentSteps(taken, hours, weekdayOnly)
        : [
            "Nothing new fits in the hours you named. Re-read the step you already finished, and do not spend more than the budget you named.",
          ];
    const week = (index + 1) as 1 | 2 | 3 | 4;
    const title =
      week === 3 && avoids(mapped, COLD)
        ? "Message one person you already know"
        : WEEK_TITLES[index]!;
    const timeNote = `Sized to the time you named (${mapped.timeLabel}). These steps use ${formatDuration(scheduledHours)} of that week.`;
    const leftoverNote =
      hours - scheduledHours >= 0.5
        ? "If you still have time inside the hours you named, repeat the same step on a second example. Do not add a paid tool, or anything you asked to avoid."
        : "Stop when these steps are done. Do not add more this week.";
    const deferred = rest.map((task) => clean(task.label));
    return {
      week,
      title,
      timeNote,
      leftoverNote,
      steps: stepsText,
      scheduledHours,
      deferred,
    } satisfies PremiumWeek;
  });

  return {
    weeks: [weeks[0]!, weeks[1]!, weeks[2]!, weeks[3]!],
    skippedAvoidance: skippedAvoidance.length,
    skippedCost,
  };
}

function buildPricing(
  opportunity: Opportunity,
  mapped: MappedAnswers,
  platforms: string[],
): PremiumIdeaPack["pricing"] {
  const places = platforms.length
    ? platforms.join(", ")
    : "the place this idea actually uses";
  const factors = [
    `Write down what one job includes. Start from this step: ${clean(opportunity.actions[0] ?? opportunity.name)}.`,
    `Time: you named ${mapped.timeLabel}. Count the hours that one job takes, and do not sell more hours than you have in a week.`,
    `Starting budget: you named “${mapped.budgetLabel}”. Do not add tools, ads, stock, or fees that cost more than what is left of that budget.`,
    `Fees: before you publish a number, read the current fee on ${places}. Take that fee off. A figure copied from a listing is not yours until the fee is removed.`,
    `Local check: open three current listings on ${places}. Note what is included, how long it takes, and what they ask the customer to pay. Use them as a check. Do not copy a number into your offer until you have done that.`,
    opportunity.startupCostMax && opportunity.startupCostMax > 0
      ? "This idea can involve a startup purchase. Treat any quoted setup cost as something to verify, and skip it if it does not fit the budget you named."
      : "You can take the first step without a new purchase if you already have the tools. Do not add a subscription this month unless it fits the budget you named.",
  ];
  if (avoids(mapped, UNPREDICTABLE)) {
    factors.push(
      "You asked to avoid unpredictable income. A price you publish is not a booking, and it is not money received. Keep a note of what was actually paid.",
    );
  }
  if (avoids(mapped, UPFRONT)) {
    factors.push(
      "You asked to avoid high upfront costs. If a platform wants a subscription or a lead fee before anyone hires you, skip it this month.",
    );
  }
  if (opportunity.id === "V9-04") {
    factors.push(
      "This idea does not have a customer price. The figure to check is the fee you pay, and the amount you deposit. Keep both inside the budget you named.",
    );
  }
  return {
    intro: `How to work out a price for ${opportunity.name}. This is a method. It does not name a rate, and it is not a forecast.`,
    factors,
    closing:
      "Write your own figure only after those checks. Nothing in this guide is a rate you will get.",
  };
}

function buildIdea(
  opportunity: Opportunity,
  mapped: MappedAnswers,
): PremiumIdeaPack {
  const listings = buildListings(opportunity, mapped);
  const platforms = listings.map((listing) => listing.platform);
  const planned = buildWeeks(opportunity, mapped, platforms);
  const notes: string[] = [];
  if (planned.skippedAvoidance > 0) {
    notes.push(
      planned.skippedAvoidance === 1
        ? "One catalog step was left out because it conflicted with what you asked to avoid."
        : `${planned.skippedAvoidance} catalog steps were left out because they conflicted with what you asked to avoid.`,
    );
  }
  if (planned.skippedCost > 0) {
    notes.push(
      planned.skippedCost === 1
        ? "One step was left out because it cost more than the budget you named."
        : `${planned.skippedCost} steps were left out because they cost more than the budget you named.`,
    );
  }
  const caution = ideaCaution(opportunity.id);
  if (caution) notes.push(caution);
  if (opportunity.watchOut) notes.push(opportunity.watchOut);

  const noListing =
    listings.length === 0
      ? "This idea is not something you post on Airtasker, Facebook Marketplace, Gumtree, Etsy, or Fiverr. There is no listing to publish. Use the messages and the setup checklist instead."
      : null;

  return {
    ideaId: opportunity.id,
    ideaName: opportunity.name,
    fitNote: `Built for ${mapped.timeLabel} a week and a starting budget of “${mapped.budgetLabel}”.`,
    notes,
    weeks: planned.weeks,
    pricing: buildPricing(opportunity, mapped, platforms),
    messagesTitle: NO_CUSTOMER_IDEAS.has(opportunity.id)
      ? "Messages"
      : "First-customer messages",
    scripts: buildScripts(opportunity, mapped),
    listings,
    listingNote: noListing,
  };
}

function mentionedAbn(assets: string): boolean {
  return /\bABN\b/i.test(assets);
}

function buildSetup(report: MatchReport): {
  setupDisclaimer: string;
  setupItems: PremiumSetupItem[];
  ideaLicences: { ideaName: string; note: string }[];
} {
  const abnBody = mentionedAbn(report.mapped.assets)
    ? "You wrote that you already have an ABN. Check that number is active on the Australian Business Register before you apply for another one. If it is not active, the application is on abr.gov.au. Read the starting guide on business.gov.au before you decide you need a new one."
    : "An Australian Business Number identifies a business to government and to other businesses. Apply on the Australian Business Register (abr.gov.au) if you are entitled to one. Read the starting guide on business.gov.au first, so you know whether you need one.";

  const setupItems: PremiumSetupItem[] = [
    {
      title: "ABN",
      body: abnBody,
      href: PREMIUM_OFFICIAL_LINKS.abn,
      linkLabel: "Australian Business Register (abr.gov.au)",
    },
    {
      title: "GST",
      body: "The ATO says you must register for GST when your GST turnover is A$75,000 or more. Turnover is business income, not profit. You then have 21 days to register. Below that threshold, registering is optional for most activities, and a voluntary registration generally has to stay on for at least 12 months. Some activities, including ride-sourcing, must register even under A$75,000. Read the ATO page before you decide.",
      href: PREMIUM_OFFICIAL_LINKS.gst,
      linkLabel: "Registering for GST (ato.gov.au)",
    },
    {
      title: "Records",
      body: "Keep invoices, receipts, and a simple note of the hours you used and what you spent. The ATO says most business records are kept for five years, and some are kept longer. A notebook or a spreadsheet is enough to start. Read the current record-keeping page.",
      href: PREMIUM_OFFICIAL_LINKS.records,
      linkLabel: "Record keeping for business (ato.gov.au)",
    },
    {
      title: "Insurance",
      body: "Consider whether this work needs public liability, professional indemnity, or vehicle cover. Some activities are required to hold a policy, and the rule depends on the work and the state or territory. If you have employees, workers compensation is a separate requirement. This is not a recommendation to buy a policy.",
      href: PREMIUM_OFFICIAL_LINKS.insurance,
      linkLabel: "Types of business insurance (business.gov.au)",
    },
    {
      title: "Licences",
      body: "Search the licence that matches the idea, your state or territory, and your council. Do not advertise a licence you do not hold. The notes under this checklist are general starting points for your Top 3.",
      href: PREMIUM_OFFICIAL_LINKS.licences,
      linkLabel: "Licence search (ablis.business.gov.au)",
    },
  ];

  return {
    setupDisclaimer:
      "General information, not financial, tax, or legal advice. It is drawn from public ATO, ABR, and business.gov.au pages and can change. Check the official page, or a registered tax or BAS agent, before you act.",
    setupItems,
    ideaLicences: report.top3.map((match) => ({
      ideaName: match.opportunity.name,
      note: licenceNote(match.opportunity),
    })),
  };
}

function buildCheckIns(report: MatchReport): PremiumCheckIn[] {
  const name = report.mapped.firstName.trim() || "there";
  const ideas = report.top3.map((match) => match.opportunity.name);
  const rank1 = ideas[0] ?? "your first idea";
  const list = ideas.length > 0 ? ideas.join(", ") : "your ideas";
  const avoid =
    report.mapped.avoidances.length > 0
      ? report.mapped.avoidances.join("; ")
      : "nothing in particular";
  const time = report.mapped.timeLabel;
  const budget = report.mapped.budgetLabel;

  return [
    {
      week: 1,
      prompt: `${name}, which first step for ${rank1} did you finish inside ${time}? Write down anything you spent, and whether it stayed inside “${budget}”.`,
    },
    {
      week: 2,
      prompt: `Did you publish one listing, or send one message, that respects what you asked to avoid (${avoid})? If you did not, what got in the way?`,
    },
    {
      week: 3,
      prompt: `What replies came back on ${list}? What will you change in the offer without spending more than “${budget}”?`,
    },
    {
      week: 4,
      prompt: `Of ${list}, which one still fits ${time}? What will you stop before next month?`,
    },
  ];
}

export function premiumFromMatchReport(report: MatchReport): PremiumPack {
  const setup = buildSetup(report);
  return {
    ideas: report.top3.map((match) =>
      buildIdea(match.opportunity, report.mapped),
    ),
    ...setup,
    checkIns: buildCheckIns(report),
    checkInNote:
      "These check-in prompts stay in this Money Map and in the PDF you save from this browser. Money Finder does not email them.",
  };
}
