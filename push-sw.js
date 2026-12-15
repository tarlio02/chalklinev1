/* push-sw.js — Home Screen push notification handlers for Chalkline.
 *
 * Load it from the TOP of your existing sw.js with this one line:
 *     importScripts('./push-sw.js');
 * and host push-sw.js in the same folder as sw.js.
 *
 * iOS rule: every push MUST show a notification, or Safari revokes the
 * subscription. So the handler below always shows something, even if the
 * payload is empty or unreadable.
 */
self.addEventListener('push', function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; }
  catch (e) { try { data = { body: event.data.text() }; } catch (_) { data = {}; } }

  var opts = {
    body: data.body || 'Time for a quick study session.',
    tag: data.tag || 'chalkline-reminder',
    data: { url: data.url || './' }
  };
  if (data.icon) opts.icon = data.icon;
  if (data.badge) opts.badge = data.badge;

  event.waitUntil(self.registration.showNotification(data.title || 'Chalkline', opts));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil((async function () {
    var list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.registration.scope) === 0 && 'focus' in list[i]) {
        await list[i].focus();
        return;
      }
    }
    if (clients.openWindow) await clients.openWindow(target);
  })());
});

// The browser rotated or dropped the subscription: ask an open app window to subscribe again.
self.addEventListener('pushsubscriptionchange', function (event) {
  event.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    list.forEach(function (c) { c.postMessage({ type: 'chalkline-push-resubscribe' }); });
  }));
});
