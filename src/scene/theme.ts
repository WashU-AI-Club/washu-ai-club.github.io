import fontUrl from "@fontsource/selawik/files/selawik-latin-400-normal.woff?url";

export type Vec3 = [number, number, number];

/** The colors and light levels of the sky at one time of day. */
export interface Mood {
  skyTop: string;
  /** The sky at the horizon, which far-away things fade into. */
  skyBottom: string;
  cloud: string;
  hemisphereSky: string;
  hemisphereGround: string;
  hemisphereIntensity: number;
  sun: string;
  sunIntensity: number;
}

export const night: Mood = {
  skyTop: "#1C4C7C",
  skyBottom: "#0F2D4C",
  cloud: "#7FA6D2",
  hemisphereSky: "#3B78B5",
  hemisphereGround: "#3E73B0",
  hemisphereIntensity: 2.6,
  sun: "#CFE6FF",
  sunIntensity: 3,
};

/** Halfway through the morning. Blending night straight into day would pass through gray. */
export const dawn: Mood = {
  skyTop: "#2C70D0",
  skyBottom: "#74A6F0",
  cloud: "#BBD3F2",
  hemisphereSky: "#8DB6EA",
  hemisphereGround: "#93B6E2",
  hemisphereIntensity: 1.8,
  sun: "#E8EEFF",
  sunIntensity: 2.4,
};

export const day: Mood = {
  skyTop: "#3396F4",
  skyBottom: "#C4E0FD",
  cloud: "#FFFFFF",
  hemisphereSky: "#D4EAFE",
  hemisphereGround: "#EAF4FB",
  hemisphereIntensity: 1.4,
  sun: "#FFF6E5",
  sunIntensity: 2,
};

export const theme = {
  tile: "#EAF4FB",
  tileAlt: "#D3E6F6",
  nightTile: "#3D5877",
  base: "#FFFFFF",
  nightBase: "#3F5F85",
  member: "#6CC4FF",
  newcomer: "#FF8427",
  bubble: "#FFFFFF",
  bubbleOutline: "#BFE0F5",
  bubbleText: "#12314F",
  shadow: "#0B2A4A",
  font: fontUrl,
};
