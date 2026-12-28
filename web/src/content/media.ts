/**
 * Every image on the site. The mockup's images are prepared into
 * public/media/ by scripts/prepare-v3-media.mjs; the client's Drive photos
 * live in public/photos/. Alt text from the mockup where it had one.
 */

export type Img = { src: string; w: number; h: number; alt: string; pos?: string };

const m = (path: string, w: number, h: number, alt: string, pos?: string): Img => ({
  src: `/media/${path}.webp`,
  w,
  h,
  alt,
  pos,
});
const drive = (name: string, w: number, h: number, alt: string, pos?: string): Img => ({
  src: `/photos/${name}.webp`,
  w,
  h,
  alt,
  pos,
});

export const photos = {
  /* Supplied by the client for the home hero. */
  bambooCanopy: m("photos/bamboo-canopy", 1280, 853, "Looking up through a tall stand of bamboo to the sky"),
  highlandDusk: m("photos/highland-dusk", 2400, 1600, "Forested highland slopes in Ethiopia under an evening sky"),
  womanShawl: m("photos/woman-shawl", 2400, 1050, "A woman in a white shawl among highland bamboo", "62% 40%"),
  boardsHands: m("photos/boards-hands", 2400, 1600, "Hands holding two engineered bamboo boards"),
  groveSlope: m("photos/grove-slope", 1800, 1196, "A stand of highland bamboo on a green slope"),
  kilnFeeding: m("photos/kiln-feeding", 1200, 1600, "Bamboo residue fed into a biochar kiln"),
  fibreStrands: m("photos/fibre-strands", 1250, 800, "Bamboo fibre strands prepared for pressing"),
  biochar: m("photos/biochar", 1800, 1012, "Biochar made from bamboo residue"),
  factory: m("photos/factory", 2400, 1800, "The African Bamboo factory with its sign"),
  kilnGroup: m("photos/kiln-group", 1200, 1600, "People gathered around a biochar kiln"),
  decking: m("photos/decking", 2400, 1509, "Bamboo composite decking boards"),
  ridgesClouds: m("photos/ridges-clouds", 2400, 975, "Clouds over layered highland ridges in Ethiopia"),
  farmerCap: m("photos/farmer-cap", 1200, 1600, "Smallholder farmer in an African Bamboo cap and shirt in a bamboo stand", "50% 30%"),
  /* From the client's Drive. */
  splitting: drive("women-splitting-culms", 1920, 1210, "Women splitting bamboo culms"),
  boardsTable: drive("boards-table", 2400, 1800, "Engineered bamboo boards on a table"),
  boardWindow: drive("board-window", 2400, 3200, "A bamboo composite board leaning against a workshop window"),
  /* From the client's Drive, for the solution pages. */
  seedlingBags: drive("seedling-bags", 2400, 1600, "A man in a striped hooded top filling black seedling bags with red soil", "60% 45%"),
  highlandForest: drive("highland-forest", 2400, 1600, "A forested highland hillside above green pasture and a woven fence"),
  culmNode: drive("culm-node", 1600, 2400, "Close-up of a green bamboo culm at a node, with a vine climbing it"),
  biocharCloseup: drive("biochar-closeup", 1800, 2400, "Close-up of black pieces of bamboo biochar"),
  kilnFlames: drive("kiln-flames", 1800, 2400, "Flames inside a conical steel kiln burning bamboo pieces"),
  kilnTraining: drive("kiln-training", 2400, 1620, "A man in orange work gloves explains a conical kiln full of biochar to farmers standing around it in a field", "85% 50%"),
  kilnCircle: drive("kiln-circle", 2400, 1800, "People in gloves and goggles around a smoking conical kiln in a field, bamboo offcuts on the grass"),
  biocharWorkshop: drive("biochar-workshop-banner", 2400, 1600, "Presenters at a workshop under a banner on biochar and biofertilizer for soils in the Sidama region"),
  workshopForms: drive("biochar-workshop-forms", 2400, 1600, "Men at a workshop table working through papers together"),
  culmsTruck: drive("culms-truck", 2400, 1800, "Long bamboo culms loaded onto a truck on a forest road, men standing on the load"),
  /* Delivery mechanisms (Solution 1), from the client's Drive. */
  fpicVote: drive("fpic-vote", 2000, 1140, "Women and men seated on plastic chairs outside a community hall raise their hands to vote at a consent meeting", "30% 50%"),
  culmCut: drive("culm-cut", 2200, 1467, "A freshly cut bamboo culm held up to the camera, soil still on its base", "40% 50%"),
  westArsiView: drive("west-arsi-view", 2200, 1467, "A smallholder looks out over misty, part-cleared highland valleys in West Arsi", "50% 55%"),
  seedlingsSoil: drive("seedlings-soil", 2200, 1467, "Young seedlings coming up through bare, dry soil", "50% 60%"),
  seedlingSacks: drive("seedling-sacks", 1418, 2000, "A woman in a blue polka-dot headscarf bends over young bamboo seedlings, packing them into sacks for planting", "50% 30%"),
  coopTraining: drive("coop-training", 2000, 1160, "Cooperative members on yellow chairs take notes at a training, flip-chart pages taped to the wall behind them", "55% 50%"),
  geotaggingPhones: drive("geotagging-phones", 2000, 1333, "A group of field staff in a green plot each working on a phone to map and record farm plots", "45% 45%"),
  /* Bio-composite hero (Solution 3), from the client's Drive. */
  claddingSwatches: drive("cladding-swatches", 1593, 2000, "Two brushed bamboo-fibre cladding panels in different stains, laid on a dark table"),
  boardEnds: drive("board-ends", 1560, 2000, "Two stacked bamboo composite boards seen end-on, showing the pressed fibre core under a grooved surface"),
} satisfies Record<string, Img>;

export const people = {
  founders: m("people/founders", 1200, 900, "Khalid Duri and Rania Duri, co-founders of African Bamboo"),
  khalid: m("people/khalid-duri", 800, 800, "Khalid Duri"),
  rania: m("people/rania-duri", 800, 800, "Rania Duri"),
  goran: m("people/journey-goran-schmidt", 1200, 800, "Goran Schmidt, part of the African Bamboo journey"),
  felix: m("people/journey-felix-bock", 1200, 800, "Felix Böck, part of the African Bamboo journey"),
  rosenheim: m("people/journey-hochschule-rosenheim", 1200, 800, "Hochschule Rosenheim team, part of the African Bamboo journey"),
  ben: m("people/journey-ben-jarvis", 1200, 800, "Ben Jarvis, part of the African Bamboo journey"),
  nils: m("people/journey-nils-knuppel", 1200, 800, "Nils Knüppel, part of the African Bamboo journey"),
  edu: m("people/journey-edu-richard", 1200, 800, "Edu Richard, part of the African Bamboo journey"),
  elena: m("people/journey-elena", 1200, 800, "Elena, part of the African Bamboo journey"),
} satisfies Record<string, Img>;

export const pavilion = {
  hero: m("pavilion/pavilion-hero", 1800, 1125, "Bamboo Cloud Pavilion concept model"),
} satisfies Record<string, Img>;

/** Partner logos, in the mockup's order ("We've worked with"). */
export const partnerLogos: { name: string; src: string; w: number; h: number }[] = (
  [
    ["DEG", "deg", 283, 48],
    ["P4G", "p4g", 251, 120],
    ["USAID", "usaid", 401, 120],
    ["African Development Bank", "afdb", 190, 120],
    ["CFYE", "cfye", 149, 120],
    ["GIZ", "giz", 461, 120],
    ["DFCD", "dfcd", 236, 120],
    ["SNV", "snv", 108, 120],
    /* RVO is left out: the team's file is cropped, so RVO is shown by name. */
    ["IDH", "idh", 328, 120],
    ["WRI", "wri", 350, 120],
    ["INBAR", "inbar", 245, 120],
    ["Solidaridad", "solidaridad", 502, 120],
    ["iDE", "ide", 227, 120],
    ["Forest Finance Initiative", "forest-finance-initiative", 307, 104],
    ["Japan’s Ministry of the Environment", "japan-moe", 134, 120],
    ["Fraunhofer WKI", "fraunhofer-wki", 216, 36],
    ["TU Delft", "tu-delft", 308, 120],
    ["University of Hamburg", "university-of-hamburg", 370, 120],
    ["University of British Columbia", "ubc", 573, 120],
    ["Hochschule Rosenheim", "hochschule-rosenheim", 380, 120],
    ["Hawassa University", "hawassa-university", 610, 120],
    ["Saint-Gobain", "saint-gobain", 285, 120],
    ["BigonDry", "bigondry", 194, 120],
    ["Dynea", "dynea", 180, 120],
    ["Michael Weinig", "michael-weinig", 94, 120],
    ["Raute", "raute", 495, 120],
    ["Dieffenbacher", "dieffenbacher", 640, 67],
    ["Isometric", "isometric", 640, 112],
    ["Oromia Forest and Wildlife Enterprise", "oromia-forest-wildlife", 134, 120],
  ] as const
).map(([name, file, w, h]) => ({ name, src: `/media/partners/${file}.webp`, w, h }));

const alias: Record<string, string> = { AfDB: "African Development Bank" };
/** The logo for a partner named in the copy, if the team supplied one. */
export const logoFor = (name: string) => partnerLogos.find((p) => p.name === (alias[name] ?? name));
