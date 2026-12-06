import { normalizeReferralCode } from "./code.ts";

export const DEFAULT_COMMISSION_RATE = 0.3;

export type CreatorProfile = {
  code: string;
  displayName: string;
  /** Fraction of net paid sales. 0.30 means 30%. */
  commissionRate: number;
  /**
   * Sample row for documentation. Not a live partner.
   * Copy the shape with a real code, then delete this entry when you no longer want the sample.
   */
  example?: boolean;
};

/**
 * Creator codes shared as https://www.moneyfinderapp.com/?ref=CODE
 * (or any public guide URL with the same ?ref=).
 *
 * The example entry is sample configuration only.
 */
export const CREATORS: readonly CreatorProfile[] = [
  {
    code: "amy",
    displayName: "Amy Example",
    commissionRate: DEFAULT_COMMISSION_RATE,
    example: true,
  },
];

export function creatorByCode(
  code: string,
  creators: readonly CreatorProfile[] = CREATORS,
): CreatorProfile | null {
  const normalised = normalizeReferralCode(code);
  if (!normalised) {
    return null;
  }
  return (
    creators.find(
      (creator) => creator.code === normalised && !invalidCreator(creator),
    ) ?? null
  );
}

function invalidCreator(creator: CreatorProfile): boolean {
  if (!normalizeReferralCode(creator.code) || creator.code !== creator.code.toLowerCase()) {
    return true;
  }
  if (!Number.isFinite(creator.commissionRate) || creator.commissionRate < 0) {
    return true;
  }
  return creator.displayName.trim() === "";
}

export function registeredCreators(
  creators: readonly CreatorProfile[] = CREATORS,
): CreatorProfile[] {
  return creators.filter((creator) => !invalidCreator(creator));
}
