import { type Place, frontIn } from "../places";
import type { Turn } from "../turn";
import type { Sky } from "./which";

/** What there is to start from: what is at the front, the sky's north or whatever else is at the neck, and how it is said. As the sky is seen from the Earth: see asSeen. */
export interface SkyPlace extends Place {
  /** What is at the front, as a line has it. */
  said: string;
}

/** The first is the one a jumper is published with. */
export const skyPlaces: SkyPlace[] = [
  { id: "orion", label: "Orion", about: "Upright, as seen from the north", said: "Orion", lat: 0, lon: -83.8 },
  { id: "southern-orion", label: "Orion, southern", about: "On his head, as seen from the south", said: "Orion on his head", lat: 0, lon: -83.8, tilt: 180 },
  { id: "plough", label: "The Plough", about: "and the Pole Star over it", said: "the Plough", lat: 55, lon: 177 },
  { id: "southern-cross", label: "Southern Cross", about: "and the Centaur round it", said: "the Southern Cross", lat: -60, lon: 172.5 },
  { id: "milky-way-round", label: "Milky Way round", about: "Its heart on your chest", said: "the heart of the Milky Way", lat: -28.94, lon: 93.6, tilt: -58.6 },
  { id: "milky-way-over", label: "Milky Way over", about: "Your shoulders, down both sides", said: "Coma Berenices", lat: 27.13, lon: 167.14, tilt: 122.93 },
];

/** The middle of every constellation, by its right ascension and its declination in whole degrees. */
const middles = "Andromeda 10 41;Antlia 152 -34;Apus 244 -76;Aquarius 336 -10;Aquila 295 2;Ara 260 -54;Aries 40 20;Auriga 89 41;Boötes 219 29;Caelum 71 -38;Camelopardalis 85 71;Cancer 130 19;Canes Venatici 197 40;Canis Major 102 -22;Canis Minor 114 6;Capricornus 315 -19;Carina 132 -63;Cassiopeia 15 63;Centaurus 197 -46;Cepheus 335 72;Cetus 24 -9;Chamaeleon 160 -80;Circinus 223 -63;Columba 87 -36;Coma Berenices 191 22;Corona Austrina 280 -41;Corona Borealis 238 32;Corvus 186 -18;Crater 171 -16;Crux 187 -60;Cygnus 309 43;Delphinus 310 12;Dorado 76 -61;Draco 254 68;Equuleus 318 8;Eridanus 57 -21;Fornax 42 -32;Gemini 107 23;Grus 338 -45;Hercules 259 29;Horologium 49 -53;Hydra 156 -19;Hydrus 36 -72;Indus 322 -58;Lacerta 337 45;Leo 160 15;Leo Minor 155 33;Lepus 84 -19;Libra 228 -15;Lupus 230 -42;Lynx 121 47;Lyra 283 37;Mensa 82 -77;Microscopium 314 -36;Monoceros 105 -3;Musca 189 -70;Norma 241 -52;Octans 319 -85;Ophiuchus 259 -5;Orion 84 5;Pavo 294 -66;Pegasus 341 20;Perseus 53 45;Phoenix 12 -48;Pictor 84 -52;Pisces 10 11;Piscis Austrinus 334 -31;Puppis 115 -33;Pyxis 134 -29;Reticulum 58 -61;Sagitta 295 19;Sagittarius 288 -27;Scorpius 251 -32;Sculptor 7 -32;Scutum 280 -10;Serpens 247 5;Sextans 154 -3;Taurus 66 17;Telescopium 290 -51;Triangulum 32 32;Triangulum Australe 241 -66;Tucana 358 -65;Ursa Major 166 54;Ursa Minor 225 77;Vela 144 -48;Virgo 199 -3;Volans 117 -70;Vulpecula 304 25"
  .split(";")
  .map((one) => {
    const [, name, ra, dec] = /^(.+) (-?\d+) (-?\d+)$/.exec(one)!;
    return { name, ra: Number(ra), dec: Number(dec) };
  });

/** How a sky is turned, as it is seen from the Earth: a globe of the stars has everything the other way about. Its own inverse. */
export const asSeen = <T extends Turn & Pick<Sky, "outside">>(sky: T): T => (sky.outside ? { ...sky, lon: -sky.lon, tilt: -sky.tilt } : sky);

const D = Math.PI / 180;
/** The constellation whose middle is nearest to a place on the sky: that one, or one beside it. */
export const nearestConstellation = (ra: number, dec: number): string => {
  const towards = (one: { ra: number; dec: number }) => Math.sin(one.dec * D) * Math.sin(dec * D) + Math.cos(one.dec * D) * Math.cos(dec * D) * Math.cos((one.ra - ra) * D);
  return middles.reduce((best, one) => (towards(one) > towards(best) ? one : best)).name;
};

/** The place a sky is turned to, where it is one of those offered. */
export const skyPlaceAt = (sky: Sky): SkyPlace | undefined => frontIn(skyPlaces, asSeen(sky));

/** What is at the middle of the front, in a few words. */
export const skyFront = (sky: Sky): string => skyPlaceAt(sky)?.said ?? `near ${nearestConstellation(-asSeen(sky).lon, sky.lat)}`;

/** The right ascension and the declination at the middle of the front, as an atlas has them: "5h 35m" and "+12°". */
export const rightAscension = (sky: Sky): string => {
  const minutes = Math.round((((-asSeen(sky).lon % 360) + 360) % 360) * 4) % 1440;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
};
export const declination = (lat: number): string => {
  const whole = Math.round(Math.abs(lat));
  return whole === 0 ? "0°" : `${lat > 0 ? "+" : "−"}${whole}°`;
};

/** What a knitter has chosen of the sky besides which way it is turned and laid, in a few words each: nothing, where that is as it is published. */
export const inTheSky = (sky: Sky): string[] => [
  ...(sky.stars === "yarn" ? ["knitted stars"] : []),
  ...(sky.faintest === 5 ? [] : [`stars to magnitude ${sky.faintest}`]),
  ...(sky.faded ? ["a faded Milky Way"] : sky.edge > 1 ? ["less of the Milky Way"] : []),
  ...(sky.outside ? ["as on a globe"] : []),
];
