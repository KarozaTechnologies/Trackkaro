import { getDistanceKm } from "./distance";

// Calculate remaining distance on a route path starting from a given index to the final destination.
export const getRemainingDistance = (path, startIndex = 0) => {
  if (!Array.isArray(path) || path.length < 2) return 0;
  const start = Math.max(0, Math.min(startIndex, path.length - 1));
  let total = 0;
  for (let i = start + 1; i < path.length; i += 1) {
    const prev = path[i - 1];
    const curr = path[i];
    if (prev?.lat == null || prev?.lng == null || curr?.lat == null || curr?.lng == null) continue;
    total += getDistanceKm(Number(prev.lat), Number(prev.lng), Number(curr.lat), Number(curr.lng));
  }
  return total;
};
