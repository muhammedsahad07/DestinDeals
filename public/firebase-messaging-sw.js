importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');

// We need to initialize firebase within the service worker using URL query params or hardcoded params
// For simplicity in a public service worker, standard practice is to hardcode safely public keys
const firebaseConfig = {
    apiKey: new URL(location).searchParams.get('apiKey'),
    projectId: new URL(location).searchParams.get('projectId'),
    messagingSenderId: new URL(location).searchParams.get('messagingSenderId'),
    appId: new URL(location).searchParams.get('appId'),
};

// If parameters are missing, we can try to get them from a cache or we can fallback
// Since SW doesn't have access to process.env, the frontend must register the SW with query params that include the config.
firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background message ', payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/favicon.ico',
        data: payload.data,
    };

    self.registration.showNotification(notificationTitle, notificationOptions);
});

// Add click listener to notification
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    if (event.notification.data && event.notification.data.url) {
        event.waitUntil(clients.openWindow(event.notification.data.url));
    }
});
