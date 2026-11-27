// =============================================================================
// Avatar Variant Maps
// UI Label → Internal trait keys
// Internal keys MUST match prisma `traitAsset.key` values.
// =============================================================================

/* -------------------------------------------------------------------------- */
/* Eyes                                                                        */
/* -------------------------------------------------------------------------- */

export const EYE_VARIANTS: Record<string, string> = {
  Default: "default",
  DefaultNatural: "defaultNatural",
  EyeRoll: "eyeRoll",
  Happy: "happy",
  Hearts: "hearts",
  Side: "side",
  Squint: "squint",
  Surprised: "surprised",
  Wink: "wink",
  WinkWacky: "winkWacky",
};

/* -------------------------------------------------------------------------- */
/* Mouth / Lips                                                               */
/* -------------------------------------------------------------------------- */

export const MOUTH_VARIANTS: Record<string, string> = {
  Default: "default",
  Concerned: "concerned",
  Disbelief: "disbelief",
  Eating: "eating",
  Grimace: "grimace",
  Sad: "sad",
  ScreamOpen: "screamOpen",
  Serious: "serious",
  Smile: "smile",
  Tongue: "tongue",
  Twinkle: "twinkle",
  Vomit: "vomit",
};

/* -------------------------------------------------------------------------- */
/* Hair / Head                                                                */
/* Keys = UI label, values = prisma traitAsset.key                           */
/* dicebearAdapter maps these into Avataaars top sprites                      */
/* -------------------------------------------------------------------------- */

export const HAIR_VARIANTS: Record<string, string> = {
  NoHair: "noHair",
  ShortHair: "shortHair",
  ShortWaved: "shortWaved",
  ShortRound: "shortRound",
  ShortCurly: "shortCurly",
  ShortFlat: "shortFlat",
  Bob: "bob",
  Bun: "bunHair",
  Curly: "curly",
  Dreads01: "dreads01",
  Dreads02: "dreads02",
  Frizzle: "frizzle",
  Fro: "fro",
  FroBand: "froBand",
  LongButNotTooLong: "longButNotTooLong",
  Shaggy: "shaggy",
  ShaggyMullet: "shaggyMullet",
  Straight: "straight",
  StraightStrand: "straightStrand",
  Hat: "hat",
  Hijab: "hijab",
  Turban: "turban",
};

/* -------------------------------------------------------------------------- */
/* Accessories (mainly glasses styles)                                        */
/* -------------------------------------------------------------------------- */

export const ACCESSORY_VARIANTS: Record<string, string> = {
  None: "none",
  Kurt: "kurt",
  Prescription01: "prescription01",
  Prescription02: "prescription02",
  Round: "round",
  Sunglasses: "sunglasses",
  Wayfarers: "wayfarers",
};

/* -------------------------------------------------------------------------- */
/* Clothing / Shirt variants                                                   */
/* -------------------------------------------------------------------------- */

export const SHIRT_VARIANTS: Record<string, string> = {
  BlazerShirt: "blazerShirt",
  BlazerSweater: "blazerSweater",
  CollarSweater: "collarSweater",
  GraphicShirt: "graphicShirt",
  Hoodie: "hoodie",
  Overall: "overall",
  ShirtCrew: "shirtCrew",
  ShirtScoop: "shirtScoop",
  ShirtV: "shirtV",
  Tee: "tee",
  TankTop: "tankTop",
};
