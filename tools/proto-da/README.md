# Référence de la D.A. v2 (variante D « Noir irisé »)

`d-reference.html` est le prototype validé par Adam le 11/12/2026 (variante D + police Six Caps), réduit à la seule variante retenue. Il n'est **jamais publié** (hors de `site/`) : c'est la source des **comportements** à reprendre dans le hub v2 (`site/next/`).

- **Styles** : ils font foi dans `site/next/theme.css`. En cas d'écart, c'est `theme.css` qui a raison.
- **Comportements à reprendre** (dans le `<script>` du fichier) : moteur `liquide` (sillage WebGL2 au survol, onde au clic, repli sur le filtre SVG `onde` sans WebGL2), inclinaison 3D du titre (rapprochement exponentiel, retour lent), transition accueil → hub (`versHub` : copie de l'accueil en voile par-dessus le hub déjà rendu), son du clic (`SON_CLIC`, base64, métadonnées retirées), frise cliquable (`data-cible` → carte du module), menu déroulant des modules, podium 3D (hauteur des marches = Elo), course graduée, réglage « Cacher l'Elo », vue téléphone.
- **Données** : toutes fictives (20 joueurs, 4 évals) ; le hub v2 les remplace par le moteur v2, `calendrier/principal` et les résumés de classement.
- **Ouvrir** : directement dans un navigateur (les polices Google et le son sont chargés depuis le fichier). Boutons en haut : écran, ordi / téléphone, son, plein écran.

Historique complet (les 4 tours de variantes) : artefact claude.ai « Proto – D.A. v2 », slug `95fe7ad7-dba8-4d8e-98c6-0e05222ecb6e`.
