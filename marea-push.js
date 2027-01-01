/* Marea Grande - notificaciones push con OneSignal
   1) El App ID de OneSignal ya está puesto abajo.
   2) Subí este archivo junto a index.html y agregá en el <head>:  <script src="marea-push.js"></script>
   3) Llamá a MareaPush.mountButton("#contenedor") donde quieras el botón de activar recordatorios.
   4) Llamá a MareaPush.syncTags({ sport: "rugby", trainingDays: ["lun","mie","vie"] })
      cuando el usuario termine la encuesta y cada vez que cambie su deporte o sus días. */
(function () {
  var APP_ID = "1d4fb8f6-df2f-410d-81c0-ed4df1b89a03";
  var BASE = "/MAREA-GRANDE/"; // carpeta del sitio en GitHub Pages
  var DAYS = ["dom", "lun", "mar", "mie", "jue", "vie", "sab"];

  window.OneSignalDeferred = window.OneSignalDeferred || [];
  var s = document.createElement("script");
  s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
  s.defer = true;
  document.head.appendChild(s);

  OneSignalDeferred.push(async function (OneSignal) {
    await OneSignal.init({
      appId: APP_ID,
      serviceWorkerPath: BASE.replace(/^\//, "") + "OneSignalSDKWorker.js",
      serviceWorkerParam: { scope: BASE }
    });
  });

  function enable() {
    return new Promise(function (resolve) {
      OneSignalDeferred.push(async function (OneSignal) {
        try { await OneSignal.Notifications.requestPermission(); } catch (e) {}
        resolve(OneSignal.Notifications.permission);
      });
    });
  }

  // Guarda en OneSignal el deporte y los días de entreno de cada persona,
  // para poder mandar un recordatorio distinto en días de entreno y en días libres.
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

  // Vincula la suscripción con el Gmail de la persona, así sus recordatorios la siguen entre dispositivos.
  function login(externalId) {
    if (!externalId) return;
    OneSignalDeferred.push(async function (OneSignal) { OneSignal.login(String(externalId)); });
  }

  function mountButton(container) {
    var el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el || el.getAttribute("data-push") === "1") return;
    el.setAttribute("data-push", "1");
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

  window.MareaPush = { enable: enable, syncTags: syncTags, login: login, mountButton: mountButton };
})();
