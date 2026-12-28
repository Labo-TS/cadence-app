// Test Garmin : affiche les 3 dernières courses
const NOM = "garmin_cle_perso";
const BASE = "https://personal.connectapi.garmin.com";

async function message(titre, texte) {
  const a = new Alert();
  a.title = titre;
  a.message = texte;
  a.addAction("OK");
  await a.presentAlert();
}

async function demanderCle() {
  const a = new Alert();
  a.title = "Clé Garmin";
  a.message = "Colle ta clé. Elle reste dans le trousseau de cet iPhone.";
  a.addSecureTextField("Clé personnelle", "");
  a.addAction("Valider");
  a.addCancelAction("Annuler");
  if ((await a.presentAlert()) === -1) return null;
  return a.textFieldValue(0).trim() || null;
}

async function appel(chemin, methode, autorisation) {
  const r = new Request(BASE + chemin);
  r.method = methode;
  r.headers = { Accept: "*/*", Authorization: autorisation };
  const texte = await r.loadString();
  return { code: r.response.statusCode, texte };
}

async function test() {
  const cle = Keychain.contains(NOM) ? Keychain.get(NOM) : await demanderCle();
  if (!cle) return;

  const jeton = await appel("/personalapitoken-service/personal-api/personal-api-key/token", "POST", "ApiKey " + cle);
  if (jeton.code !== 200) {
    if (jeton.code === 401 || jeton.code === 403) {
      if (Keychain.contains(NOM)) Keychain.remove(NOM);
      return message("Clé refusée", "Code " + jeton.code + ". Relance le script et recolle la clé.");
    }
    return message("Garmin ne répond pas", "Étape 1, code " + jeton.code);
  }
  Keychain.set(NOM, cle);

  const rep = await appel("/activitylist-service/activities/search/activities?start=0&limit=3&activityType=running", "GET", "Bearer " + jeton.texte.trim());
  if (rep.code !== 200) return message("Courses illisibles", "Étape 2, code " + rep.code);

  const liste = JSON.parse(rep.texte);
  if (!Array.isArray(liste)) return message("Format inattendu", "Champs reçus : " + Object.keys(liste).join(", "));
  if (!liste.length) return message("Connexion réussie", "Mais aucune course trouvée sur ton compte.");

  const lignes = liste.map(c => {
    const date = c.startTimeLocal || "date absente";
    const duree = c.duration == null ? "durée absente" : Math.round(c.duration / 60) + " min";
    const dist = c.distance == null ? "distance absente" : (c.distance / 1000).toFixed(2).replace(".", ",") + " km";
    return date + "\n" + duree + " · " + dist;
  });
  await message("Test réussi", lignes.join("\n\n"));
}

try {
  await test();
} catch (e) {
  await message("Erreur", String(e.message || e));
}
Script.complete();
