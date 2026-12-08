import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { firebaseConfig } from "./firebase-credentials";

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
    experimentalAutoDetectLongPolling: true,
});

const db = getFirestore(app);

const appSecundario = initializeApp(firebaseConfig, "secundario");
const authSecundario = getAuth(appSecundario);

export { app, auth, db, authSecundario };
