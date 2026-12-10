const MAREA_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbye8UiO3aQZIfEmiqW4pemHpZMLrP7AbxRq8QO5VgKCSn_y4NWtUvYS0pC9ExfpEbyx/exec";

async function enviarMareaSheet(datos) {
    if (!MAREA_WEB_APP_URL) return false;

    try {
        await fetch(MAREA_WEB_APP_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                ...datos,
                timestamp: new Date().toISOString()
            })
        });
        return true;
    } catch (err) {
        console.warn("No se pudo enviar a Google Sheets en este intento:", err);
        return false;
    }
}

// Enganche seguro al completar la encuesta sin romper nada si ya existe
(function conectarEncuestaASheet() {
    const originalCompletar = window.completarRegistroEncuesta;
    if (typeof originalCompletar !== "function") return;

    window.completarRegistroEncuesta = function () {
        originalCompletar.apply(this, arguments);

        try {
            if (typeof appState !== "undefined" && appState.registered) {
                enviarMareaSheet({
                    tipo: "registro_encuesta",
                    nombre: appState.name || "",
                    telefono: appState.phone || "",
                    deporte: appState.sport || "",
                    diasEntrenamiento: appState.trainingDays || [],
                    microhabitos: appState.selectedMicrohabits || []
                });
            }
        } catch (err) {
            console.warn("Error leyendo appState para Sheets:", err);
        }
    };
})();
