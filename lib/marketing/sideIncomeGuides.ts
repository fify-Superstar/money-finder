/**
 * Public side-income guides. Practical notes only.
 * No income forecasts, testimonials, or user counts.
 * Tax lines point at the ATO. They are not advice.
 */

export type SideIncomeGuideSlug =
  | "ideas-australia"
  | "extra-money-melbourne"
  | "from-home-australia"
  | "weekend-australia";

export type SideIncomeGuidePath = `/side-income/${SideIncomeGuideSlug}`;

export type TextPart = string | { readonly href: string; readonly text: string };

export type GuideParagraph = readonly TextPart[];

export type GuideIdea = {
  name: string;
  effort: string;
  skills: string;
  note: GuideParagraph;
};

export type GuideSection = {
  id: string;
  heading: string;
  paragraphs: readonly GuideParagraph[];
};

export type SideIncomeGuide = {
  slug: SideIncomeGuideSlug;
  path: SideIncomeGuidePath;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  imageAlt: string;
  eyebrow: string;
  headline: string;
  lede: string;
  cardBlurb: string;
  chips: readonly string[];
  intro: readonly GuideParagraph[];
  ideas: readonly GuideIdea[];
  sections: readonly GuideSection[];
};

export const ATO_ABN_URL =
  "https://www.ato.gov.au/businesses-and-organisations/starting-registering-or-closing-a-business/starting-your-own-business/registration-obligations-for-businesses/registering-for-an-australian-business-number";

export const ATO_REGISTRATIONS_URL =
  "https://www.ato.gov.au/businesses-and-organisations/starting-registering-or-closing-a-business/starting-your-own-business/registration-obligations-for-businesses/work-out-which-registrations-you-need/business-or-company-registrations";

export const ATO_SERVICES_INCOME_URL =
  "https://www.ato.gov.au/businesses-and-organisations/income-deductions-and-concessions/sharing-economy-and-tax/providing-services/income-and-deductions-for-providing-services";

export const ATO_GST_URL =
  "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst";

const abnLink = { href: ATO_ABN_URL, text: "registering for an ABN" } as const;
const registrationsLink = {
  href: ATO_REGISTRATIONS_URL,
  text: "which business registrations you need",
} as const;
const servicesIncomeLink = {
  href: ATO_SERVICES_INCOME_URL,
  text: "income and deductions for providing services",
} as const;
const gstLink = { href: ATO_GST_URL, text: "registering for GST" } as const;

const ideasPath = "/side-income/ideas-australia" as const;
const melbournePath = "/side-income/extra-money-melbourne" as const;
const homePath = "/side-income/from-home-australia" as const;
const weekendPath = "/side-income/weekend-australia" as const;

function link(href: string, text: string): TextPart {
  return { href, text };
}

export function guidePlainText(guide: SideIncomeGuide): string {
  const chunks: string[] = [
    guide.headline,
    guide.lede,
    ...guide.chips,
  ];
  for (const paragraph of guide.intro) chunks.push(plainParagraph(paragraph));
  for (const idea of guide.ideas) {
    chunks.push(idea.name, "Effort", idea.effort, "Skills", idea.skills, "Keep in mind");
    chunks.push(plainParagraph(idea.note));
  }
  for (const section of guide.sections) {
    chunks.push(section.heading);
    for (const paragraph of section.paragraphs) {
      chunks.push(plainParagraph(paragraph));
    }
  }
  return chunks.join("\n");
}

export function plainParagraph(paragraph: GuideParagraph): string {
  return paragraph
    .map((part) => (typeof part === "string" ? part : part.text))
    .join("");
}

export function guideWordCount(guide: SideIncomeGuide): number {
  return guidePlainText(guide).split(/\s+/).filter(Boolean).length;
}

export function relatedGuides(slug: SideIncomeGuideSlug): readonly SideIncomeGuide[] {
  return sideIncomeGuides.filter((guide) => guide.slug !== slug);
}

const ideasAustralia: SideIncomeGuide = {
  slug: "ideas-australia",
  path: ideasPath,
  navLabel: "Side hustle ideas",
  metaTitle: "Side hustle ideas in Australia — Money Finder",
  metaDescription:
    "Side hustle ideas for Australia, with the effort and skills each one takes. An A$47 Money Map ranks fits. Not a promise of income.",
  imageAlt:
    "Side hustle ideas in Australia from Money Finder. Ranked fits, not a promise of income.",
  eyebrow: "SIDE HUSTLE IDEAS · AUSTRALIA",
  headline: "Side hustle ideas in Australia",
  lede: "Ordinary ways to earn on the side in Australia, and what each one actually asks of a week you already have.",
  cardBlurb:
    "A filter for Australian side hustles: effort, skills, and the admin that comes with getting paid.",
  chips: [
    "Hours before hype",
    "A skill you can show",
    "ABN and tax, in general",
    "Not a promise of income",
  ],
  intro: [
    [
      "Filter on the hours you really have, a skill you can show this week, and the admin of being paid in Australia. That includes whether you need an Australian Business Number. Side income is still income.",
    ],
    [
      "There is no typical weekly pay figure here. It depends on the city, the skill, the season and how long you have already been doing the work. If an idea needs a car or samples you do not have, cross it off or treat the first weeks as practice.",
    ],
  ],
  ideas: [
    {
      name: "Freelance writing, proofreading and resumes",
      effort:
        "A few hours a week once someone has hired you. The slow part is the first yes. Write samples before you expect pay.",
      skills:
        "Clear written English, and a feel for how Australian job ads are phrased if you write resumes.",
      note: [
        "A laptop is enough to start. Regular clients in Australia usually expect an ABN on the invoice. Tax notes are further down.",
      ],
    },
    {
      name: "Online tutoring",
      effort:
        "Prep plus the session. One student is a small week. A run of back-to-back lessons is closer to a second job.",
      skills:
        "A subject you can explain, steady internet, and patience. If the student is a child, check the working-with-children rules where you live first. States differ, and some tutoring is exempt.",
      note: [
        "You still need a quiet hour. Melbourne notes are on ",
        link(melbournePath, "extra money in Melbourne"),
        ". Home setup is on the ",
        link(homePath, "from-home guide"),
        ".",
      ],
    },
    {
      name: "Virtual assistant work",
      effort:
        "Many businesses want help on their own workday. Evenings work only if you agree the hours first and keep them.",
      skills:
        "Email, calendars and simple documents. Being easy to brief matters more than a stack of apps.",
      note: [
        "If you vanish for a fortnight, the client finds someone else. Weekend-only hours are a hard fit unless the offer says so. See ",
        link(weekendPath, "weekend side hustles"),
        ".",
      ],
    },
    {
      name: "Dog walking and pet sitting",
      effort:
        "Local, physical, and tied to other people's calendars. Rain and heat are part of the job.",
      skills:
        "Showing up, and staying calm with animals. A car matters more in outer suburbs than in a walkable inner area.",
      note: [
        "You are often handed a key. Decide what you will refuse, and do not promise insurance you have not priced.",
      ],
    },
    {
      name: "Call-outs in a trade you are already licensed for",
      effort:
        "Call-outs fit a week only if you cap them. The tools and the vehicle are the real cost, already paid if this is your trade.",
      skills:
        "The licence, and any ticket that trade requires. Do not take work you are not allowed to do.",
      note: [
        "A poor fit if you hoped to learn a trade on Saturday. A fictional electrician's week is the ",
        link("/side-income/tradies", "tradies example"),
        ". Weekend limits are on the ",
        link(weekendPath, "weekend guide"),
        ".",
      ],
    },
  ],
  sections: [
    {
      id: "spend-first",
      heading: "Ideas that ask you to spend before anyone buys",
      paragraphs: [
        [
          "Dropshipping, print-on-demand and a recorded course can be real businesses. They are also easy to pay for — platform, stock, ads — before anyone buys, and that spend can come back as nothing. A service you already have the tools for is a cleaner first test when spare money is small.",
        ],
        [
          "Rideshare and delivery need a suitable car, fuel and time in traffic. GST for taxi and ride-sourcing travel is covered below, on the ATO's ",
          gstLink,
          " page. A fee to unlock a job, or a request to move someone else's money through your account, is not a side hustle.",
        ],
      ],
    },
    {
      id: "abn-tax",
      heading: "ABN and tax, in general terms",
      paragraphs: [
        [
          "If you invoice people, or sell on your own account, you may need an Australian Business Number: the 11-digit identifier on the Australian Business Register. Not every activity is entitled to one. A payroll shift uses your tax file number instead. You do not put an ABN on that timesheet.",
        ],
        [
          "The ATO explains entitlement, and applying through the Australian Business Register, on its page about ",
          abnLink,
          ". If you are unsure which registrations apply, use the ATO's guide to ",
          registrationsLink,
          ".",
        ],
        [
          "Side income is generally declared, beside a job or when an app paid you. On ",
          servicesIncomeLink,
          ", the ATO says fees for labour, skills or goods are assessable, and a deduction needs a real cost, a link to that income, and a record. Money Finder is not tax advice. Use the ATO pages or a registered tax agent when the situation is messy.",
        ],
        [
          "GST is separate. The ATO's ",
          gstLink,
          " page includes a $75,000 turnover threshold and a separate rule for taxi and ride-sourcing travel. Do not guess which part applies to you.",
        ],
      ],
    },
    {
      id: "choose",
      heading: "Pick one, then look at a week like yours",
      paragraphs: [
        [
          "Pick one idea that matches hours you actually have, money you can spend without stress, and a skill you can show this week. Do the smallest version: one sample, one client, one Saturday.",
        ],
        [
          "A list cannot see your week. These fictional examples run the same matcher a paid Money Map uses: a ",
          link("/side-income/students", "Melbourne student"),
          ", an ",
          link("/side-income/parents", "Adelaide parent"),
          ", a ",
          link("/side-income/office-workers", "Sydney office worker"),
          " and a ",
          link("/side-income/tradies", "Brisbane electrician"),
          ". They are not customers. Scores are fit, not earnings.",
        ],
        [
          "Narrower notes: ",
          link(melbournePath, "extra money in Melbourne"),
          ", ",
          link(homePath, "side hustles from home"),
          ", and ",
          link(weekendPath, "weekend side hustles"),
          ".",
        ],
      ],
    },
  ],
};

const extraMoneyMelbourne: SideIncomeGuide = {
  slug: "extra-money-melbourne",
  path: melbournePath,
  navLabel: "Extra money in Melbourne",
  metaTitle: "How to make extra money in Melbourne — Money Finder",
  metaDescription:
    "Ways to make extra money in Melbourne around work or study, with the real limits. An A$47 Money Map ranks fits. Not a promise of income.",
  imageAlt:
    "How to make extra money in Melbourne, from Money Finder. Ranked fits, not a promise of income.",
  eyebrow: "MELBOURNE · EXTRA MONEY",
  headline: "How to make extra money in Melbourne",
  lede: "Melbourne already fills the week with work, study, rent and travel. Extra money has to fit the city you actually move around, not a list written for anywhere.",
  cardBlurb:
    "Melbourne ways to earn on the side, from casual shifts to a stall, with travel and weather treated as real limits.",
  chips: [
    "Travel time counts",
    "Weather changes the day",
    "Employee shift or your own invoice",
    "Not a promise of income",
  ],
  intro: [
    [
      "The useful difference in Melbourne is local: travel time, whether you need a car, what the weather does to an outdoor plan, and whether the pay is an employee shift or your own invoice.",
    ],
    [
      "Pay is not listed. A cafe shift, a tutoring hour and a market day do not share a rate. The ",
      link(ideasPath, "side hustle ideas"),
      " page is the national filter. This one is about doing it in Melbourne.",
    ],
  ],
  ideas: [
    {
      name: "Casual shifts as an employee",
      effort:
        "Hospitality, retail and events will take a spare evening or a Saturday. The roster is someone else's, and a cancelled shift is an empty night.",
      skills:
        "Showing up, a Responsible Service of Alcohol card if you are serving alcohol in Victoria, and the stamina for a busy room. The venue tells you which tickets they require.",
      note: [
        "This is employment. Tax is withheld, and an award or agreement can set a higher weekend or late-night rate. The Fair Work Ombudsman explains ",
        link(
          "https://www.fairwork.gov.au/pay-and-wages/allowances-penalty-rates-and-other-penalties",
          "allowances, penalty rates and other payments",
        ),
        ". Work you invoice yourself is a different arrangement. This page is not deciding which one you are in.",
      ],
    },
    {
      name: "Tutoring around schools and universities",
      effort:
        "Travel sits on top of the lesson. A student in the next suburb can cost an hour of tram and walking. Online lessons remove that, if the home is quiet enough.",
      skills:
        "A subject you can teach, and reliability. Families drop tutors who cancel.",
      note: [
        "Paid work with children in Victoria may need a Working with Children Check, and some roles are exempt. Read the ",
        link(
          "https://www.vic.gov.au/working-with-children-check",
          "Victorian Working with Children Check",
        ),
        " page before you tutor a child. Do not assume tutoring is automatically covered or exempt. A fictional Melbourne uni student is on the ",
        link("/side-income/students", "students example"),
        ".",
      ],
    },
    {
      name: "A market stall, including Queen Victoria Market",
      effort:
        "You need product, a way to take payment, and a plan for rain. Melbourne weather can end an outdoor day. Setup and pack-down are unpaid hours.",
      skills:
        "A product people can understand in a sentence, and the patience for a slow morning.",
      note: [
        "Queen Victoria Market does not hand you a stall for this Saturday. Its ",
        link(
          "https://qvm.com.au/become-a-trader/application-process/",
          "application process",
        ),
        " is an expression of interest, then a review. The market says that can take months. Other markets run their own forms. Ask about fees, insurance and banned goods before you make stock.",
      ],
    },
    {
      name: "Local jobs you can reach without a long drive",
      effort:
        "Garden tidy-ups, furniture assembly and pet visits only pay if they are near you. A cross-city job can wipe the hour.",
      skills:
        "The task, and care in someone else's house. Licensed trade work is not a casual listing. Stop at what you are allowed to do.",
      note: [
        "Confirm the time the day before. Do not buy a boot full of tools for one listing. If you invoice the work, the ABN notes on the ",
        link(ideasPath, "Australia-wide ideas page"),
        " apply.",
      ],
    },
    {
      name: "A remote skill, so the traffic is not the job",
      effort:
        "Writing, admin, design or a simple website fix can be sold to a client who is not in your postcode. The hours still have to exist after the commute you already do.",
      skills:
        "Something you can show this week, and a written offer that says when you are free.",
      note: [
        "Often the better plan without a car. Home setup is on the ",
        link(homePath, "from-home guide"),
        ". A fictional office worker's evenings, set in Sydney, are the ",
        link("/side-income/office-workers", "office workers example"),
        ".",
      ],
    },
  ],
  sections: [
    {
      id: "city-limits",
      heading: "Limits that are specific to Melbourne",
      paragraphs: [
        [
          "Count the trip. An hour of work with forty minutes each way is a different job. Trams and trains cover much of the inner city. Outer suburbs and late finishes are where a car, a wait, or a fare shows up. Put that cost next to the pay before you accept.",
        ],
        [
          "If customers visit your home, or you store goods or a work vehicle where you live, check that council's home-business rules. Councils across greater Melbourne do not all match. Rain is normal: outdoor plans need cover or a date you can move. Tutoring and remote work skip that problem.",
        ],
      ],
    },
    {
      id: "tax-melbourne",
      heading: "Getting paid in Australia, from Melbourne",
      paragraphs: [
        [
          "A casual shift is employment. An invoice may mean you need an ABN, and the income is still declared. Read the ATO on ",
          abnLink,
          " and ",
          servicesIncomeLink,
          ". A longer walk-through is on ",
          link(ideasPath, "side hustle ideas"),
          ". None of this is tax advice.",
        ],
        [
          "If the extra money is rideshare, read the ATO's ",
          gstLink,
          " page before the first trip. Ride-sourcing is called out there separately from the usual turnover threshold.",
        ],
        [
          "Saturday-shaped work is collected on the ",
          link(weekendPath, "weekend side hustles"),
          " page. Home-only work is on the ",
          link(homePath, "from-home guide"),
          ".",
        ],
      ],
    },
  ],
};

const fromHomeAustralia: SideIncomeGuide = {
  slug: "from-home-australia",
  path: homePath,
  navLabel: "From home",
  metaTitle: "Side hustles from home in Australia — Money Finder",
  metaDescription:
    "Side hustles you can run from home in Australia, and the ones that need you out the door. An A$47 Money Map ranks fits. Not a promise of income.",
  imageAlt:
    "Side hustles from home in Australia, from Money Finder. Ranked fits, not a promise of income.",
  eyebrow: "FROM HOME · AUSTRALIA",
  headline: "Side hustles from home in Australia",
  lede: "Working from home only helps if the work can actually be done there. A laptop on the kitchen table does not turn a dog-walking round or a call-out trade into a remote job.",
  cardBlurb:
    "What can honestly be done from home in Australia, what cannot, and the records that come with it.",
  chips: [
    "A quiet hour",
    "A skill you can deliver online",
    "Records, not a studio",
    "Not a promise of income",
  ],
  intro: [
    [
      "Side hustles from home in Australia fail for boring reasons. The house is not quiet at the hour a client needs. The internet drops in the middle of a lesson. The work was never a desk job. Fix those before you buy a microphone.",
    ],
    [
      "The ideas below are services you can deliver without leaving the house, if you already have the skill. They are not ranked for you. Pay varies, and this page does not guess a figure. Local and outdoor work sits on the ",
      link(melbournePath, "Melbourne"),
      " and ",
      link(weekendPath, "weekend"),
      " pages. The wider filter is ",
      link(ideasPath, "side hustle ideas in Australia"),
      ".",
    ],
  ],
  ideas: [
    {
      name: "Writing, editing and resumes",
      effort:
        "The writing can fit school hours or the evening after the house settles. Finding the first client takes longer than writing the piece.",
      skills:
        "Clear Australian English, and samples you made yourself. Three short samples beat a promise that you are good at it.",
      note: [
        "You do not need a website on day one. A single page, or a PDF you can email, is enough to show the work. A fictional parent whose hours sit inside the school day is on the ",
        link("/side-income/parents", "parents example"),
        ".",
      ],
    },
    {
      name: "Virtual assistant hours, with the clock written down",
      effort:
        "Inbox and calendar work expands to fill the day if you do not cap it. Decide the hours before you take the client.",
      skills:
        "Careful admin, and the habit of confirming what “done” means. Tool fluency helps. Reliability matters more.",
      note: [
        "Say which days you reply. A client who expects a 10am answer will not stay if your only quiet time is 8pm, unless you both agreed to that. From-home does not mean always-on.",
      ],
    },
    {
      name: "Online tutoring",
      effort:
        "One lesson is a focused hour plus prep. Back-to-back lessons need a break or the last student gets the worst of you.",
      skills:
        "The subject, a camera and microphone that work, and a room that is not a family dinner.",
      note: [
        "Test the call on the connection you will actually use. A dropout is the lesson failing. If the student is a child, check the working-with-children rules in your state or territory first. Victoria's page is linked from the ",
        link(melbournePath, "Melbourne guide"),
        " because that is where that check is explained on this site.",
      ],
    },
    {
      name: "Design or small web fixes you can already do",
      effort:
        "A defined fix (“replace this section, by Friday”) fits a side week. An open-ended rebuild does not.",
      skills:
        "The craft, plus the ability to write a scope in a few lines: what is included, what is not, and when you stop.",
      note: [
        "Read your employment contract before you sell a service that overlaps your employer's clients, time or equipment. Some contracts restrict outside work. That is a prompt to read yours, not legal advice. A fictional project coordinator who already has these skills is on the ",
        link("/side-income/office-workers", "office workers example"),
        ".",
      ],
    },
    {
      name: "Work that does not belong on this list",
      effort:
        "Dog walking, rideshare, market stalls and licensed trade call-outs need you somewhere else. Pretending they are from-home work wastes the week.",
      skills: "The licence, the vehicle, or a body on site. None of that is a laptop.",
      note: [
        "If that is the work you want, use the ",
        link(weekendPath, "weekend"),
        " or ",
        link(ideasPath, "Australia-wide"),
        " notes instead of forcing it into a spare bedroom.",
      ],
    },
  ],
  sections: [
    {
      id: "setup",
      heading: "A workable setup, without the theatre",
      paragraphs: [
        [
          "You need a seat, a computer you already trust, and one hour the household will leave alone. Headphones matter more than a branded background. If the house is busy, book the session when people are out, or keep the work to tasks that can pause.",
        ],
        [
          "A separate bank account makes records easier. The ATO's page on ",
          servicesIncomeLink,
          " is the standard: show what you earned and what you spent for that income. Keep platform statements and receipts.",
        ],
        [
          "When you invoice, include the date, what you did, and the amount. Add your ABN if you have one. Who is entitled to an ABN, and how to apply, is on the ATO's ",
          abnLink,
          " page. Casual employment paid through a payroll does not use that number.",
        ],
      ],
    },
    {
      id: "home-tax",
      heading: "Tax on home-based side income, in general",
      paragraphs: [
        [
          "Being at home does not make the money invisible. Fees for that work are still generally income to declare. Home-workspace deductions have rules that change, so do not copy a percentage from a forum. Read ",
          servicesIncomeLink,
          ". Money Finder is not tax advice.",
        ],
        [
          "GST is separate. The threshold and the exceptions, including ride-sourcing, are on the ATO's ",
          gstLink,
          " page. Do not assume you sit under the threshold without reading it.",
        ],
        [
          "Be wary of a “job” that asks you to pay before you start, or to receive other people's money into your account. That pattern is not remote work.",
        ],
      ],
    },
  ],
};

const weekendAustralia: SideIncomeGuide = {
  slug: "weekend-australia",
  path: weekendPath,
  navLabel: "Weekend side hustles",
  metaTitle: "Weekend side hustles in Australia — Money Finder",
  metaDescription:
    "Weekend side hustles in Australia that fit two days, not a second full-time job. An A$47 Money Map ranks fits. Not a promise of income.",
  imageAlt:
    "Weekend side hustles in Australia, from Money Finder. Ranked fits, not a promise of income.",
  eyebrow: "WEEKENDS · AUSTRALIA",
  headline: "Weekend side hustles in Australia",
  lede: "A weekend side hustle has two days, and one of them should probably stay partly empty. The work has to finish when Sunday finishes, or it is no longer a side activity.",
  cardBlurb:
    "Side hustles that can live on Saturday and Sunday in Australia, and the weekday jobs that only pretend to.",
  chips: [
    "Two days, capped",
    "Leave one block empty",
    "Book it before Friday",
    "Not a promise of income",
  ],
  intro: [
    [
      "Weekend side hustles in Australia sound flexible until you add the day job, the sport, the family, and the fact that you are tired. The ideas that survive are the ones you can book in advance, do in a block, and stop. The ones that fail are weekday client jobs with “weekend” painted on them.",
    ],
    [
      "No pay rates are listed. A Saturday market, a call-out and a rideshare shift do not earn the same, and none of them owes you a number. Skill and effort notes are below. The national list is ",
      link(ideasPath, "side hustle ideas in Australia"),
      ". Home-based work that can spill into weeknights is on the ",
      link(homePath, "from-home guide"),
      ".",
    ],
  ],
  ideas: [
    {
      name: "A stall you can actually book",
      effort:
        "Friday night is packing. Saturday is standing up. Sunday is either another day of that or the day you rest. Pack-down is part of the hours.",
      skills:
        "A product, a way to take payment offline if the signal dies, and a cover for rain or heat.",
      note: [
        "Community markets publish their own dates and fees. Ask before you produce stock. A stall at Queen Victoria Market is not a casual weekend plan. The ",
        link(melbournePath, "Melbourne page"),
        " explains that application, which the market says can take months.",
      ],
    },
    {
      name: "Event photography you are already equipped for",
      effort:
        "A birthday or a club day is a block of hours plus editing after. Editing is where weekends quietly become Monday night.",
      skills:
        "Photos a stranger would pay for, taken on gear you have used before. A phone can cover a small daytime gathering. It is a poor way to learn weddings.",
      note: [
        "Cap the editing. Two hours of selecting and sending, not an open-ended retouch. If you need to buy a camera for the first job, that cost comes off anything you make. Do not treat the first paid day as pure income.",
      ],
    },
    {
      name: "Gardens, assembly and other hands-on blocks",
      effort:
        "A Saturday morning block suits this. Travel between houses is unpaid. Heat and storms cancel the day.",
      skills:
        "The task, your own tools, and a clear edge around licensed work. Electrical, plumbing, gas and other regulated trades are not a weekend experiment.",
      note: [
        "If you already hold the licence, weekend call-outs are a different idea, and the ",
        link("/side-income/tradies", "tradies example"),
        " shows a fictional electrician's limits. If you do not hold it, do not offer the work.",
      ],
    },
    {
      name: "Rideshare or delivery, with the fatigue counted",
      effort:
        "Saturday night is when platforms are busy, and when you are already tired from the week. Driving tired is not a side hustle. It is a risk.",
      skills:
        "A car that meets the platform's rules, the right insurance for that use, and the discipline to stop.",
      note: [
        "Fuel, fees and wear are costs, not details. The ATO treats taxi and ride-sourcing travel separately for GST. Read ",
        gstLink,
        " before you rely on a turnover threshold that may not apply. This is not tax advice for your car.",
      ],
    },
    {
      name: "Weekday work that should not be forced onto Sunday",
      effort:
        "Virtual assistant retainers, social media that expects a daily reply, and clients who write at 9am Monday do not fit a weekend-only promise unless the offer says the hours out loud.",
      skills:
        "Writing the boundary, then keeping it. “I reply Saturday and Sunday” is a real offer. Hoping they will not notice is not.",
      note: [
        "If your spare time is actually evenings, the ",
        link("/side-income/office-workers", "office workers example"),
        " is the closer fictional week. If it is school hours at home, use the ",
        link("/side-income/parents", "parents example"),
        " and the ",
        link(homePath, "from-home guide"),
        ".",
      ],
    },
  ],
  sections: [
    {
      id: "protect-monday",
      heading: "Leave a block empty",
      paragraphs: [
        [
          "Two full days on top of a full week is how people quit in a month. Pick one day, or two half-days, and leave a stretch with no bookings. Sleep and the weekday job are part of the plan. A side activity that wrecks Monday is expensive even when the weekend itself paid.",
        ],
        [
          "Book on Thursday or Friday: the market form, the client's address, the tools, the rain cover. Saturday morning is a bad time to discover you needed a receipt book or a charged battery.",
        ],
      ],
    },
    {
      id: "weekend-pay",
      heading: "Shifts, invoices, and the ATO",
      paragraphs: [
        [
          "Picking up a weekend shift as an employee is not the same as running your own Saturday. Awards and agreements can include higher rates for weekends, public holidays and late nights. The Fair Work Ombudsman explains ",
          link(
            "https://www.fairwork.gov.au/pay-and-wages/allowances-penalty-rates-and-other-penalties",
            "penalty rates and allowances",
          ),
          ". Use their pay tool for a figure. Do not take one from a group chat.",
        ],
        [
          "If you invoice the weekend work yourself, you may need an ABN, and the income is still generally declared. The ATO's pages on ",
          abnLink,
          " and ",
          servicesIncomeLink,
          " are the ones to read. A plainer walk-through, including the $75,000 GST threshold and the ride-sourcing exception, is on the ",
          link(ideasPath, "side hustle ideas"),
          " page. None of this is tax advice, and a Saturday does not create an exception.",
        ],
      ],
    },
  ],
};

export const sideIncomeGuides: readonly SideIncomeGuide[] = [
  ideasAustralia,
  extraMoneyMelbourne,
  fromHomeAustralia,
  weekendAustralia,
];

export function sideIncomeGuideBySlug(
  slug: string,
): SideIncomeGuide | undefined {
  return sideIncomeGuides.find((guide) => guide.slug === slug);
}
