import source from "./intro-assets.json";

/** Exact image bytes from Figma's contact-flex states, alongside their provenance. */
export const introAssets: Record<string, { src: string; width: number; height: number; figmaNodeId: string }> = source.assets;
