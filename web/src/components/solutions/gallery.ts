import { photos, type Img } from "@/content/media";

/**
 * Which photographs each solution page shows, and where. No photograph
 * appears twice on a page, and none appears on more than one solution page:
 * the card that leads to a solution from another page has its own photo.
 *
 * - hero: a tall frame, a wide frame, a small frame.
 * - challenge: beside the problem the solution answers.
 * - stack: the mechanisms' frame; each photo holds from mechanism `from`
 *   (0-based) until the next photo's `from`.
 * - aside: a second, smaller view of the project. (Not ridgesClouds: the
 *   contact band at the foot of every page shows it.)
 * - card: the photo on links to this solution from the other two pages.
 */
export type SolutionGallery = {
  hero: [Img, Img, Img];
  challenge: Img;
  stack: { img: Img; from: number }[];
  aside?: Img;
  card: Img;
};

export const gallery: Record<1 | 2 | 3, SolutionGallery> = {
  1: {
    hero: [photos.culmNode, photos.seedlingBags, photos.farmerCap],
    challenge: photos.highlandForest,
    stack: [
      { img: photos.fpicVote, from: 0 },
      { img: photos.seedlingSacks, from: 1 },
      { img: photos.coopTraining, from: 2 },
      /* The mapping photo also stands for market linkage and finance: the
         Drive has no sharp photo of buyers, contracts or finance. */
      { img: photos.geotaggingPhones, from: 3 },
    ],
    card: photos.womanShawl,
  },
  2: {
    hero: [photos.kilnFlames, photos.culmsTruck, photos.biocharCloseup],
    challenge: photos.highlandDusk,
    stack: [
      { img: photos.kilnFeeding, from: 0 },
      { img: photos.kilnTraining, from: 2 },
      { img: photos.kilnGroup, from: 3 },
      { img: photos.workshopForms, from: 5 },
    ],
    aside: photos.biocharWorkshop,
    card: photos.kilnCircle,
  },
  3: {
    hero: [photos.claddingSwatches, photos.decking, photos.boardEnds],
    challenge: photos.splitting,
    stack: [
      { img: photos.boardsTable, from: 0 },
      { img: photos.fibreStrands, from: 3 },
    ],
    card: photos.boardsHands,
  },
};
