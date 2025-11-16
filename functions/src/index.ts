import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

// Initialize Admin SDK safely (re-use if already initialized)
if (!admin.apps.length) {
  admin.initializeApp();
}

// -----------------------------
// Utility helpers (shared logic)
// -----------------------------

const toRad = (deg: number) => (deg * Math.PI) / 180;

const getDistanceKm = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

const findNearestPointIndex = (busLat: number, busLng: number, path: any[]): number => {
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

const getRemainingDistance = (path: any[], startIndex = 0): number => {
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

const calculateETA = (busLat: number, busLng: number, path: any[], speedKmh?: number | null): number | null => {
  if (busLat == null || busLng == null || !Array.isArray(path) || path.length < 2) return null;
  const nearestIdx = findNearestPointIndex(busLat, busLng, path);
  if (nearestIdx === -1) return null;
  const remainingKm = getRemainingDistance(path, nearestIdx);
  const effectiveSpeed = speedKmh && speedKmh >= 5 ? speedKmh : 30;
  const hours = remainingKm / effectiveSpeed;
  const minutes = Math.round(hours * 60);
  return minutes;
};

/**
 * Callable function to assign custom claims to a user.
 * Requires caller to be authenticated AND have an admin role claim.
 * Payload: { uid: string; claims: Record<string, unknown> }
 */
export const setCustomClaims = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "Authentication required.");
  }

  const callerClaims = context.auth.token;
  const isAdmin = callerClaims?.role === "admin" || callerClaims?.admin === true;
  if (!isAdmin) {
    throw new functions.https.HttpsError("permission-denied", "Admin privileges required.");
  }

  const uid = data?.uid as string | undefined;
  const claims = data?.claims as Record<string, unknown> | undefined;

  if (!uid || typeof uid !== "string") {
    throw new functions.https.HttpsError("invalid-argument", "uid is required.");
  }

  if (!claims || typeof claims !== "object" || Array.isArray(claims)) {
    throw new functions.https.HttpsError("invalid-argument", "claims must be an object.");
  }

  // Prevent callers from overwriting restricted claims inadvertently
  const { sub, user_id, uid: innerUid, iss, aud, iat, exp, ...safeClaims } = claims as Record<string, unknown>;

  try {
    await admin.auth().setCustomUserClaims(uid, safeClaims);
    return { success: true };
  } catch (err: any) {
    throw new functions.https.HttpsError("internal", err?.message || "Failed to set claims");
  }
});

// --------------------------------------------
// RTDB trigger: compute ETA + notify students
// --------------------------------------------

export const onLiveLocationUpdate = functions.database
  .ref("/live_locations/{busId}")
  .onWrite(async (change, context) => {
    const busId = context.params.busId as string;
    const after = change.after.val();
    if (!after || after.lat == null || after.lng == null) {
      return null;
    }

    const busRef = admin.firestore().doc(`buses/${busId}`);
    const busSnap = await busRef.get();
    if (!busSnap.exists) return null;

    const busData = busSnap.data() || {};
    const { routeId, routeName, etaAlertSent, speedKmh } = busData as any;

    // Fetch route path
    let routePath: any[] = [];
    if (routeId) {
      const routeSnap = await admin.firestore().doc(`routes/${routeId}`).get();
      if (routeSnap.exists) {
        routePath = (routeSnap.data() as any)?.path || [];
      }
    }
    if (!routePath.length && routeName) {
      const altSnap = await admin
        .firestore()
        .collection("routes")
        .where("routeName", "==", routeName)
        .limit(1)
        .get();
      if (!altSnap.empty) {
        routePath = (altSnap.docs[0].data() as any)?.path || [];
      }
    }

    if (!routePath.length) {
      await busRef.update({ etaMinutes: admin.firestore.FieldValue.delete() }).catch(() => {});
      return null;
    }

    const eta = calculateETA(Number(after.lat), Number(after.lng), routePath, speedKmh);
    if (eta == null || !Number.isFinite(eta)) {
      await busRef.update({ etaMinutes: admin.firestore.FieldValue.delete() }).catch(() => {});
      return null;
    }

    await busRef.update({ etaMinutes: eta }).catch(() => {});

    // If ETA already alerted, skip
    if (etaAlertSent) return null;

    if (eta <= 5) {
      // Fetch students assigned to this bus
      const studentsSnap = await admin
        .firestore()
        .collection("students")
        .where("busId", "==", busId)
        .limit(500)
        .get();

      const batch = admin.firestore().batch();
      studentsSnap.docs.forEach((docSnap) => {
        const notifRef = admin.firestore().collection("notifications").doc();
        batch.set(notifRef, {
          title: "Bus arriving soon",
          message: `Your bus is approximately ${eta} minutes away`,
          targetType: "Student",
          targetId: docSnap.id,
          busId,
          routeId: routeId || null,
          etaMinutes: eta,
          etaAlert: true,
          status: "queued",
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      });

      batch.update(busRef, { etaAlertSent: true });
      await batch.commit();
    }

    return null;
  });

// --------------------------------------------
// Firestore trigger: ETA delay notifications
// --------------------------------------------

export const onETADelay = functions.firestore
  .document("buses/{busId}")
  .onUpdate(async (change, context) => {
    const busId = context.params.busId as string;
    const before = change.before.data();
    const after = change.after.data();
    if (!before || !after) return null;

    const prevEta = Number(before.etaMinutes);
    const nextEta = Number(after.etaMinutes);
    if (!Number.isFinite(prevEta) || !Number.isFinite(nextEta)) return null;

    const delay = nextEta - prevEta;
    if (delay <= 5) return null;

    const studentsSnap = await admin
      .firestore()
      .collection("students")
      .where("busId", "==", busId)
      .limit(500)
      .get();

    if (studentsSnap.empty) return null;

    const batch = admin.firestore().batch();
    studentsSnap.docs.forEach((docSnap) => {
      const notifRef = admin.firestore().collection("notifications").doc();
      batch.set(notifRef, {
        title: "Bus Delay",
        message: `Bus will be late by ${delay} minutes`,
        targetType: "Student",
        targetId: docSnap.id,
        busId,
        status: "queued",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        delayMinutes: delay,
      });
    });

    await batch.commit();
    return null;
  });
