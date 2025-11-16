import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, setDoc } from "firebase/firestore";

// Firebase config reused for seeding (same as app config)
const firebaseConfig = {
  apiKey: "AIzaSyA89hqm85xo1JoGj16VVwifA4JM-DkSYlM",
  authDomain: "trackdash-46765.firebaseapp.com",
  projectId: "trackdash-46765",
  storageBucket: "trackdash-46765.firebasestorage.app",
  messagingSenderId: "37687250444",
  appId: "1:37687250444:web:794f408e001b650b69e829",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seed() {
  const routeId = "route-rajkot-marwadi";
  const busId = "bus-1";
  const driverId = "driver-1";
  const studentId = "student-dhairya";

  await setDoc(doc(db, "routes", routeId), {
    routeName: "Rajkot Bus Stand → Marwadi University",
    source: "Rajkot Bus Stand",
    destination: "Marwadi University",
    path: [],
  });

  await setDoc(doc(db, "buses", busId), {
    number: "1",
    seats: 40,
    routeId,
    routeName: "Rajkot Bus Stand → Marwadi University",
    plate: "GJ03AB1234",
    status: "Active",
  });

  await setDoc(doc(db, "drivers", driverId), {
    name: "Akash Patel",
    phone: "9876500000",
    email: "driver1@example.com",
    address: "Rajkot City",
    route: "Rajkot Bus Stand → Marwadi University",
    bus: "1",
    busId,
    status: "Active",
  });

  await setDoc(doc(db, "students", studentId), {
    enrollment: "92200103138",
    name: "Dhairya Dave",
    phone: "9876525361",
    busId,
    bus: "1",
    driverId,
    driver: "Akash Patel",
    address: "Paradise Living, Rajkot-Morbi Road",
    routeId,
    route: "Rajkot Bus Stand → Marwadi University",
    fees: "Paid",
    class: "8TC4",
    email: "trackkaro.india@gmail.com",
    status: "Active",
  });

  console.log("Seeded sample route, bus, and student.");
}

seed().catch((err) => {
  console.error("Seeding failed", err);
  process.exit(1);
});
