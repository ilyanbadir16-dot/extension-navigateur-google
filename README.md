# extension-navigateur-google

## Calendrier de l'Avent 🎁

Calendrier de l'Avent interactif de 31 cases (du 1er au 31 décembre). Chaque case se débloque le jour venu
et révèle un cadeau. Il s'installe sur l'écran d'accueil du téléphone comme une appli et envoie une
notification illustrée chaque matin à 8h.

Adresse : https://ilyanbadir16-dot.github.io/extension-navigateur-google/calendrier-avent/

### Fichiers

| Fichier | Rôle |
|---|---|
| `calendrier-avent/index.html` | Le calendrier. Les cadeaux sont dans la liste `GIFTS` en haut du script. |
| `calendrier-avent/sw.js` | Reçoit et affiche les notifications sur le téléphone. |
| `calendrier-avent/manifest.webmanifest` | Permet d'installer le calendrier comme une appli. |
| `calendrier-avent/img/` | Icônes et images des notifications (générées par `outils/generer-images.py`). |
| `outils/notifications/envoyer.js` | Envoie la notification du jour (phrases du matin dans `TEASERS`). |
| `.github/workflows/notification-du-jour.yml` | Lance l'envoi chaque matin de décembre à 8h (heure de Paris). |

### Mettre en place les notifications

1. **Secret `VAPID_PRIVATE_KEY`** : dans *Settings → Secrets and variables → Actions → New repository secret*,
   colle la clé privée de signature des notifications.
2. **Sur le téléphone** : ouvre l'adresse ci-dessus, ajoute-la à l'écran d'accueil, ouvre-la depuis l'icône
   et touche *Recevoir une notification chaque matin*. Copie le code d'activation affiché.
3. **Secret `ABONNEMENTS`** : crée ce secret et colle le code d'activation (un code par ligne s'il y a
   plusieurs téléphones).
4. **Tester** : onglet *Actions → Notification du jour 🎁 → Run workflow*.

Sur iPhone, les notifications ne marchent que si le calendrier est ouvert depuis l'icône de l'écran
d'accueil (iOS 16.4 ou plus récent).

### Mode aperçu

Ajoute `?apercu` à la fin de l'adresse pour afficher le bouton qui débloque toutes les cases (pour tester).
