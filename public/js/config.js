// Firebase Configuration
const firebaseConfig = {
    // TODO: Ganti dengan konfigurasi Firebase project Anda
    apiKey: "your-api-key",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firebase services
const auth = firebase.auth();
const db = firebase.firestore();

// Export untuk digunakan di file lain
window.firebaseApp = {
    auth,
    db,
    firebase
};
