import { describe, expect, it } from "vitest";
import { publishedEarth } from "./which";
import { frontOf, latitude, leanOf, longitude, placeAt, particulars } from "./places";

describe("saying what is at the front", () => {
  it("is a place offered, or where it is", () => {
    expect(frontOf(publishedEarth)).toBe("Africa");
    expect(frontOf({ lat: 0, lon: 135.2, tilt: 0 })).toBe("Australia");
    expect(frontOf({ lat: 51.5, lon: -0.1, tilt: 0 })).toBe("52°N 0°");
    expect(placeAt({ lat: 0, lon: 135, tilt: 3 })).toBeUndefined();
    expect([0, 3, -180].map((tilt) => leanOf({ lat: 0, lon: 135, tilt }))).toEqual([undefined, "leaning", "upside down"]);
    // At a pole there is no up to lean from.
    expect(leanOf({ lat: 90, lon: 20, tilt: -20 })).toBeUndefined();
    expect([latitude(-33.9), longitude(151.2), longitude(-179.8), longitude(180)]).toEqual(["34°S", "151°E", "180°", "180°"]);
  });

  it("and what else was chosen of it, or nothing", () => {
    expect(particulars(publishedEarth)).toEqual([]);
    expect(particulars({ ...publishedEarth, seaIce: false, two: true })).toEqual(["no sea ice", "two yarns a round"]);
    expect(particulars({ ...publishedEarth, map: "sizes", seam: true, newZealand: false })).toEqual(["sizes kept, some places twice", "no New Zealand"]);
    expect(particulars({ ...publishedEarth, map: "sizes", once: true })).toEqual(["sizes kept"]);
    expect(particulars({ ...publishedEarth, map: "shapes", seam: true })).toEqual(["shapes kept, some places twice"]);
    expect(particulars({ ...publishedEarth, map: "chest" })).toEqual(["from the chest"]);
    // As was once offered.
    expect(particulars({ ...publishedEarth, map: "shapes" })).toEqual(["shapes kept, some places twice, folded under the arms"]);
  });
});
