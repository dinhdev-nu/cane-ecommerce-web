import source from "./intro-keyframes.json";
import type { IntroDesign } from "./intro-config";

/** Imported only by the player after the document opts into normal motion. */
export const initialIntroDesign = source as unknown as IntroDesign;
