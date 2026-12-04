// Pocket: a tap on a due-payment notification opens the app.
self.addEventListener("notificationclick", event => {
    event.notification.close();
    event.waitUntil(self.clients.openWindow("./"));
});
