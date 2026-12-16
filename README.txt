KULU — Android-first PWA starter with Firebase-ready account layer

Core working features: sample Plan A/B/C/BA syllabus, chapter checklist, custom chapters, daily planner, focus timer, YouTube lecture embeds with manually recorded progress, mock test records, notes/current affairs, backlog, local parent preview, JSON export/import.

New Firebase integration files:
- firebase-auth.js: email/password student and parent login, Firestore cloud save and read-only parent summary
- firebase-config.js: paste Firebase web app configuration here
- firestore.rules: starter access-control rules
- FIREBASE_SETUP.md: setup instructions

IMPORTANT: Firebase accounts and cloud sync are NOT active until you create a Firebase project, paste its configuration, enable Email/Password Authentication, create Firestore, publish the rules, and host on HTTPS. Parent linking is a starter manual-UID workflow and should be upgraded to invitation codes via a trusted Cloud Function before public release.

A PWA cannot reliably block other Android apps. Real distraction blocking requires a native Android implementation and explicit platform permissions. This project is not yet a published APK or production-ready app.
