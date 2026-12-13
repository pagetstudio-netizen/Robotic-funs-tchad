# Déploiement RoboticsFund sur Plesk

## Réglages de l’application Node.js

Dans Plesk, choisir :

| Réglage Plesk | Valeur |
| --- | --- |
| Application root | Racine du dépôt cloné, le dossier qui contient `package.json` |
| Document root | `dist/public` (relatif à l’application root) |
| Application startup file | `dist/index.cjs` (relatif à l’application root) |
| Node.js | Node 20.20 ou une version compatible plus récente |
| Mode | Production (`NODE_ENV=production`) |

Le serveur écoute sur `PORT` fourni par Plesk. Ne pas fixer le port dans le code.

## Première installation et mises à jour

1. Connecter le dépôt GitHub à Plesk et vérifier que la branche déployée est la bonne.
2. Avant le push, vérifier localement le code :

   ```bash
   npm run check
   npm test
   npm run build
   ```

   Le dossier `dist/` est généré et n’est pas envoyé dans Git.
3. Après chaque pull GitHub, ouvrir un terminal dans l’application root Plesk et exécuter :

   ```bash
   npm ci --include=dev
   npm run build
   ```

   `--include=dev` installe Vite et les outils nécessaires au build. Le fichier de verrouillage utilise le registre npm public, pas l’adresse interne de Replit. Attendre la fin de la compilation avant tout redémarrage.
4. Redémarrer l’application Node.js dans Plesk.
5. Vérifier la page d’accueil, la connexion et les journaux de l’application.

`npm start` lance également `NODE_ENV=production node dist/index.cjs`.

## Variables d’environnement Plesk

Les valeurs doivent être ajoutées dans les paramètres d’environnement Node.js de Plesk, jamais dans Git ni dans un fichier `.env` versionné.

### Nécessaires au démarrage

- `SESSION_SECRET`
- `SUPABASE_DATABASE_URL` — la même base partagée que l’aperçu Replit; elle est prioritaire sur `DATABASE_URL`.
- `NODE_ENV=production`

Plesk fournit `PORT`; ne le définissez pas manuellement. Plesk a son propre environnement : ajoutez-y les valeurs nécessaires sans les mettre dans Git.

### Premier compte administrateur

La base Supabase ne contient pas encore d’administrateur. Définissez `ADMIN_PHONE` et `ADMIN_PASSWORD` pour créer le compte au démarrage. `ADMIN_PIN` est facultatif et sert à définir le code PIN administrateur.

### Selon les fonctions activées

- URL publique et callbacks : définir `PUBLIC_APP_URL` avec votre domaine HTTPS; le guide actuel indique `https://geenergy.top` si c’est toujours votre domaine.
- Telegram : `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
- AshTechPay : `ASHTECH_API_KEY` ou `ASHTECHPAY_API_KEY`, `ASHTECHPAY_USER_ID`, `ASHTECHPAY_WEBHOOK_SECRET` ou `ASHTECH_WEBHOOK_SECRET`; éventuellement `ASHTECHPAY_API_BASE` ou `ASHTECH_API_BASE`.
- DrimPay : `DRIMPAY_API_KEY`, `DRIMPAY_WEBHOOK_SECRET`.
- SendavaPay : `SENDAVAPAY_API_KEY`, `SENDAVAPAY_WEBHOOK_SECRET`; éventuellement `SENDAVAPAY_API_BASE`.
- WestPay : `WESTPAY_MERCHANT_SLUG`, `WESTPAY_WEBHOOK_SECRET`, et les clés `WESTPAY_API_KEY_<PAYS>` uniquement pour les pays activés.
- InPay : `INPAY_API_BASE_URL`, `INPAY_API_KEY_<PAYS>`, `INPAY_MERCHANT_ID_<PAYS>`.
- PPayPros : `PPAYPROS_APP_ID`, `PPAYPROS_MCH_NO`, `PPAYPROS_PRIVATE_KEY`.
- SoleasPay / OmniPay : `SOLEASPAY_API_KEY`, `OMNIPAY_API_KEY`.

N’ajoutez que les variables des fournisseurs activés et utilisés. Les bonus, limites, frais, horaires et commissions actuels sont enregistrés dans `platform_settings` sur Supabase; ils ne nécessitent pas de variables Plesk.

Routes à enregistrer chez les fournisseurs activés, avec le domaine HTTPS :

- WestPay webhook : `https://geenergy.top/api/webhooks/westpay` ; retour navigateur WestPay : `https://geenergy.top/api/westpay/callback` (ce retour n’est pas le webhook).
- DrimPay : `https://geenergy.top/api/webhooks/drimpay`
- AshTechPay : `https://geenergy.top/api/webhooks/ashtechpay`
- InPay : `https://geenergy.top/api/webhooks/inpay`
- SendavaPay : `https://geenergy.top/api/webhooks/sendavapay`
- PPayPros : `https://geenergy.top/api/webhooks/ppaypros/payin` et `https://geenergy.top/api/webhooks/ppaypros/payout`

Activer HTTPS dans Plesk avant de configurer ces URLs : certains fournisseurs rejettent les callbacks en HTTP.

## Avant de basculer le site public

Le schéma et les données disponibles dans la base Replit ont été copiés vers Supabase, puis vérifiés table par table. L’aperçu Replit privilégie maintenant `SUPABASE_DATABASE_URL`. Pour partager ces mêmes données en production Plesk, configurer cette même URL dans l’environnement Node.js de Plesk. Les sessions ne sont pas transférées et les utilisateurs devront se reconnecter. Le frontend React et le serveur Express restent hébergés par Replit ou Plesk; Supabase fournit PostgreSQL.

`TELEGRAM_CHAT_ID` est maintenant configuré dans les Secrets Replit; Plesk a son propre environnement, il faut donc y ajouter cette variable séparément pour activer Telegram. `ADMIN_PHONE`, `ADMIN_PASSWORD` et `ADMIN_PIN` ne sont actuellement pas présents dans les Secrets Replit : les configurer dans Plesk pour conserver l’accès administrateur. Ne jamais mettre leurs valeurs dans Git ni dans un fichier `.env` versionné.
