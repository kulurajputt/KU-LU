# KULU Firebase setup (required to activate cloud accounts)

This starter includes Firebase Authentication + Firestore integration. It cannot connect to your cloud project until you create one and add its configuration. Do not share your Firebase private service-account key with anyone or put it in this website.

## 1. Create Firebase project
1. Open https://console.firebase.google.com/ and create a project named KULU.
2. Add a Web app in Project settings.
3. Copy the web configuration into `firebase-config.js`, replacing every `PASTE_...` value.
4. In Authentication -> Sign-in method, enable Email/Password.
5. In Firestore Database, create a database.
6. Open Firestore Rules and publish the contents of `firestore.rules`.

## 2. Host on HTTPS
ES modules and Firebase require an HTTPS origin or localhost. Deploy this folder to Firebase Hosting, Netlify, Vercel or another HTTPS static host. Do not simply open index.html as a file.

## 3. Student / parent linking
1. Student creates a Student account and signs in.
2. Parent creates a Parent account and signs in on their own device.
3. Parent shares their Firebase UID with the student (shown in the signed-in status).
4. Student enters the parent's UID and selects Save / open linked account.
5. Parent enters the student's UID. The parent dashboard displays the shared read-only summary.

The student account owns all study records. The parent can read only the shared summary and account profile fields permitted by the rules; private study data is not shared.

## Security notes and limitations
- This is an initial email/password implementation, not a security-audited production release.
- Add email verification, password reset, abuse protection/App Check, privacy policy and account deletion before public release.
- Parent linking currently uses manual Firebase UIDs. Replace with a short-lived invitation code generated and verified by a trusted Cloud Function before public launch.
- Firestore rules protect private app state from parent reads. Test rules in Firebase Emulator before production.
- Firebase web config is not a secret; Firestore Security Rules and Authentication are the security boundary.
- No cloud file uploads are implemented yet. PDFs remain local in this starter.
