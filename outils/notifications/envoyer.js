/* Envoie la notification du jour à chaque téléphone abonné.
   Lancé chaque matin de décembre par .github/workflows/notification-du-jour.yml

   Secrets GitHub nécessaires :
     VAPID_PRIVATE_KEY : clé privée de signature des notifications
     ABONNEMENTS       : le ou les codes d'activation copiés depuis l'appli (un par ligne)
*/
const webpush = require("web-push");

const SITE = "https://ilyanbadir16-dot.github.io/extension-navigateur-google/calendrier-avent/";
const CLE_PUBLIQUE = "BJaMV9bioqSPXm89twdwGX-yuk5kVLBEeel47_impYMDz5Q6NAyKdFcKmuny-QOKao2M2c1G_PBsx_undNVGWMk";

/* une petite phrase différente chaque matin (sans dévoiler le cadeau !) */
const TEASERS = [
  "C'est parti ! Ta toute première surprise t'attend ✨",
  "Deuxième jour, deuxième sourire. Viens voir 😊",
  "Psst… il y a quelque chose derrière la case 3 🤫",
  "Le chocolat n'est pas la seule douceur du matin 🍫",
  "Cinq jours déjà ! Ta surprise est prête 🎄",
  "Saint-Nicolas est passé… et il a laissé un petit quelque chose 🎅",
  "Une case de plus, une surprise de plus 🎁",
  "Il neige des surprises ce matin ❄️",
  "Ouvre vite, celle-ci va te plaire 💫",
  "Dix jours de surprises ! Et ce n'est pas fini ✨",
  "Un petit cadeau pour bien commencer la journée ☕",
  "Douze jours, douze bonnes raisons de sourire 😍",
  "Case 13 : un chiffre porte-bonheur aujourd'hui 🍀",
  "Ta surprise du jour est toute chaude 🔥",
  "Mi-parcours ! Ta case du jour t'attend 🎉",
  "Une nouvelle case vient de s'ouvrir… 👀",
  "Il paraît que la case 17 cache un truc chouette 🎶",
  "Encore une surprise rien que pour toi 💌",
  "Le Père Noël a laissé un message ce matin 🦌",
  "Vingt cases ! Tu es une championne de l'Avent 🏆",
  "Ta dose de magie quotidienne est arrivée ✨",
  "Plus que quelques jours avant Noël… 🎄",
  "Ça sent bon le pain d'épices et la surprise 🍪",
  "Joyeux réveillon ! Ta case de Noël t'attend 🎅",
  "Joyeux Noël ! ❤️ Ouvre vite ta case 🎁",
  "Le lendemain de Noël aussi a sa surprise 😉",
  "Encore un petit cadeau pour toi 💝",
  "Bientôt la nouvelle année… et une nouvelle case 🎆",
  "Avant-avant-dernière case ! Profites-en ✨",
  "Avant-dernière surprise de l'année 🥂",
  "Dernière case de l'année ! Bon réveillon 🎆❤️"
];

function jourAParis() {
  const parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "numeric" })
    .formatToParts(new Date());
  const get = t => parseInt(parts.find(p => p.type === t).value, 10);
  return { jour: get("day"), mois: get("month") };
}

function lireAbonnements(texte) {
  texte = (texte || "").trim();
  if (!texte) return [];
  if (texte.startsWith("[")) return JSON.parse(texte);
  return texte.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => JSON.parse(l));
}

async function main() {
  const prive = (process.env.VAPID_PRIVATE_KEY || "").trim();
  if (!prive) throw new Error("Le secret VAPID_PRIVATE_KEY est vide.");
  const abonnements = lireAbonnements(process.env.ABONNEMENTS);
  if (!abonnements.length) throw new Error("Le secret ABONNEMENTS est vide : ajoute le code d'activation copié depuis l'appli.");

  let jour = parseInt(process.env.JOUR, 10);
  if (!(jour >= 1 && jour <= 31)) {
    const auj = jourAParis();
    if (auj.mois !== 12) { console.log("On n'est pas en décembre : aucune notification."); return; }
    jour = auj.jour;
  }

  webpush.setVapidDetails(SITE, CLE_PUBLIQUE, prive);
  const message = JSON.stringify({
    day: jour,
    title: `🎁 Jour ${jour} — ta case est ouverte !`,
    body: TEASERS[jour - 1],
    image: `${SITE}img/jour-${jour}.png`,
    url: `${SITE}?jour=${jour}`
  });

  let ok = 0;
  for (const [i, abo] of abonnements.entries()) {
    try {
      await webpush.sendNotification(abo, message, { TTL: 60 * 60 * 20, urgency: "high" });
      ok++;
      console.log(`✅ Téléphone ${i + 1} : notification du jour ${jour} envoyée.`);
    } catch (e) {
      const raison = e.statusCode === 404 || e.statusCode === 410
        ? "ce code d'activation n'est plus valide : réactive les notifications dans l'appli et remplace le code."
        : `${e.statusCode || ""} ${e.body || e.message}`;
      console.error(`❌ Téléphone ${i + 1} : ${raison}`);
    }
  }
  if (!ok) process.exit(1);
}

main().catch(e => { console.error("❌ " + e.message); process.exit(1); });
