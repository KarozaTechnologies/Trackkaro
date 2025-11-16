import { getDistanceKm } from "./distance";

// Given a bus latitude/longitude and an array of route path points,
// find the index of the nearest point on the route.
export const findNearestPointIndex = (busLat, busLng, path) => {
  if (!Array.isArray(path) || path.length === 0) return -1;
  let bestIdx = -1;
  let bestDist = Number.POSITIVE_INFINITY;
  for (let i = 0; i < path.length; i += 1) {
    const p = path[i];
    if (p?.lat == null || p?.lng == null) continue;
    const dist = getDistanceKm(busLat, busLng, Number(p.lat), Number(p.lng));
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
};
