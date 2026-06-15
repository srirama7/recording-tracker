import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBM4HGkHf8U7J0p2kd-55oQ9MGh1Wuxaz8",
  authDomain: "recording-database.firebaseapp.com",
  projectId: "recording-database",
  storageBucket: "recording-database.firebasestorage.app",
  messagingSenderId: "189078065581",
  appId: "1:189078065581:web:cf2ed03935c2877db9d124",
  measurementId: "G-K3C353VGSG"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function check() {
  try {
    console.log("Connecting to Firebase...");
    const querySnapshot = await getDocs(collection(db, "recordings"));
    console.log(`Success! Found ${querySnapshot.size} recordings in the database.`);
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      console.log(`- ID: ${doc.id} | Recorder: ${data.recorderName} | Date: ${data.date} | Problem: ${data.problem}`);
    });
    process.exit(0);
  } catch (e) {
    console.error("Error reading from Firebase:", e.message);
    process.exit(1);
  }
}

check();
