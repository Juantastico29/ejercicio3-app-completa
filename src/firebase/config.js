import { initializeApp } from "firebase/app";
import {
  getAuth,
  connectAuthEmulator
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator
} from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBEykM-BMpM1QyyHt-6Q1RTf1Pf_DXrhWQ",
  authDomain: "examen-ejercicio2.firebaseapp.com",
  projectId: "examen-ejercicio2",
  storageBucket: "examen-ejercicio2.firebasestorage.app",
  messagingSenderId: "287427919418",
  appId: "1:287427919418:web:401db33ea7bdcabc60ff03"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);

// Solo en npm start: conecta a los emuladores locales (sin facturación).
// En npm run build / APK se ignoran y se usa Firebase real.
export const usandoEmuladores =
  process.env.REACT_APP_USE_EMULATORS === "true";

if (usandoEmuladores) {
  const host = process.env.REACT_APP_EMULATOR_HOST || "127.0.0.1";
  connectAuthEmulator(auth, `http://${host}:9099`, {
    disableWarnings: true
  });
  connectFirestoreEmulator(db, host, 8080);
  connectStorageEmulator(storage, host, 9199);
}

export default app;
