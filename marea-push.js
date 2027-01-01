/* Marea Grande - notificaciones push con OneSignal
   Funciona con cualquier versión del index: pide permiso solo y toma el deporte y los días
   de entreno que la app ya guarda en el celular.
   Archivos necesarios en la misma carpeta que index.html:  marea-push.js  y  OneSignalSDKWorker.js
   (el index solo necesita la línea  <script src="marea-push.js"></script>  en el <head>) */
(function () {
  var APP_ID = "1d4fb8f6-df2f-410d-81c0-ed4df1b89a03";
  var BASE = "/MAREA-GRANDE/";              // carpeta del sitio en GitHub Pages
  var STORAGE_KEY = "marea_grande_cloud_v1"; // donde la app guarda el perfil
  var DAYS = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  var s = document.createElement("script");
  s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
  s.defer = true;
  document.head.appendChild(s);

  // Guarda en OneSignal el deporte y los días de entreno para mandar recordatorios distintos
  function syncTags(cfg) {
    var train = (cfg && cfg.trainingDays) || [];
    var tags = { sport: String((cfg && cfg.sport) || "") };
    DAYS.forEach(function (d) {
      var t = train.indexOf(d) !== -1;
      tags["ent_" + d] = t ? "1" : "0";
      tags["libre_" + d] = t ? "0" : "1";
    });
    OneSignalDeferred.push(async function (OneSignal) { OneSignal.User.addTags(tags); });
  }

  // Lee el perfil que la app ya guarda en el celular (deporte y días de entrenamiento)
  function syncFromStorage() {
    try {
      var st = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!st) return;
      var days = (st.trainDays || []).map(function (i) { return DAYS[i]; }).filter(Boolean);
      syncTags({ sport: st.sportName || "", trainingDays: days });
    } catch (e) {}
  }

  function enable() {
    return new Promise(function (resolve) {
      OneSignalDeferred.push(async function (OneSignal) {
        try { await OneSignal.Notifications.requestPermission(); } catch (e) {}
        resolve(OneSignal.Notifications.permission);
      });
    });
  }

  function mountButton(container) {
    var el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return;
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = "🔔 Activar recordatorios";
    b.style.cssText = "width:100%;padding:16px;border:0;border-radius:16px;background:#168040;color:#fff;font-weight:700;font-size:16px;cursor:pointer";
    b.addEventListener("click", async function () {
      var p = await enable();
      b.textContent = p ? "✅ Recordatorios activados" : "No se activaron (revisá los permisos del navegador)";
    });
    el.appendChild(b);
  }

  OneSignalDeferred.push(async function (OneSignal) {
    await OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: BASE.replace(/^\//, "") + "OneSignalSDKWorker.js",
      serviceWorkerParam: { scope: BASE }
    });
    syncFromStorage();
    // Cartel automático de OneSignal para pedir permiso (a los 4 segundos de entrar)
    try {
      if (typeof Notification !== "undefined" && Notification.permission === "default") {
        setTimeout(function () { OneSignal.Slidedown.promptPush(); }, 4000);
      }
    } catch (e) {}
    // Si la persona cambia su deporte o sus días, se vuelve a guardar
    setInterval(syncFromStorage, 20000);
  });

  window.MareaPush = { enable: enable, syncTags: syncTags, syncFromStorage: syncFromStorage, mountButton: mountButton };
})();
