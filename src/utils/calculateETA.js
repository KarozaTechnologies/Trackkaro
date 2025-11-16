import { findNearestPointIndex } from "./nearestPoint";
import { getRemainingDistance } from "./remainingDistance";

// Calculate ETA (in minutes) based on current bus location and route path.
// Falls back to 30 km/h if speed is missing or unrealistically low (<5 km/h).
export const calculateETA = (busLat, busLng, path, speedKmh) => {
  if (busLat == null || busLng == null || !Array.isArray(path) || path.length < 2) return null;

  const nearestIdx = findNearestPointIndex(busLat, busLng, path);
  if (nearestIdx === -1) return null;

  const remainingKm = getRemainingDistance(path, nearestIdx);
  const effectiveSpeed = speedKmh && speedKmh >= 5 ? speedKmh : 30;
  const hours = remainingKm / effectiveSpeed;
  const minutes = Math.round(hours * 60);
  return minutes;
};
