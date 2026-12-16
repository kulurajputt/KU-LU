import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const statusEl = document.getElementById('accountStatus');
const roleEl = document.getElementById('accountRole');
const emailEl = document.getElementById('accountEmail');
const passwordEl = document.getElementById('accountPassword');
const linkEl = document.getElementById('linkUid');
const cloudParent = document.getElementById('cloudParentView');
let auth, db, currentUser = null, currentRole = 'student', syncTimer;
const configured = firebaseConfig.apiKey !== 'PASTE_API_KEY_HERE' && firebaseConfig.projectId !== 'PASTE_PROJECT_ID';
function status(msg){ if(statusEl) statusEl.textContent = msg; }
function summaryFromLocal(){
  let d={}; try{d=JSON.parse(localStorage.getItem('kulu-data')||'{}')}catch{}
  const all=[]; Object.entries(d.syllabus||{}).forEach(([plan,subjects])=>Object.entries(subjects).forEach(([subject,chapters])=>chapters.forEach(chapter=>all.push({plan,subject,chapter,done:(d.done||[]).includes(plan+'|'+subject+'|'+chapter)}))));
  return {updatedAt:serverTimestamp(),chapterCount:all.length,completedChapters:all.filter(x=>x.done).length,focusMinutes:d.focus||0,tasksCompleted:(d.tasks||[]).filter(x=>x.done).length,tasksTotal:(d.tasks||[]).length,mockTests:(d.tests||[]).length,plans:Object.fromEntries(['Plan A','Plan B','Plan C','BA'].map(p=>{const xs=all.filter(x=>x.plan===p);return [p,{completed:xs.filter(x=>x.done).length,total:xs.length}]}))};
}
async function sync(){
 if(!currentUser||currentRole!=='student'||!db)return;
 const raw=localStorage.getItem('kulu-data')||'{}';
 await setDoc(doc(db,'users',currentUser.uid,'private','appState'),{data:JSON.parse(raw),updatedAt:serverTimestamp()});
 await setDoc(doc(db,'users',currentUser.uid,'shared','summary'),summaryFromLocal());
}
function scheduleSync(){clearTimeout(syncTimer);syncTimer=setTimeout(()=>sync().then(()=>status('Signed in · Cloud sync complete')).catch(e=>status('Cloud sync error: '+e.message)),900)}
if(configured){
 const app=initializeApp(firebaseConfig); auth=getAuth(app); db=getFirestore(app);
 onAuthStateChanged(auth,async user=>{currentUser=user;if(!user){status('Not signed in.');return;}const snap=await getDoc(doc(db,'users',user.uid));currentRole=snap.exists()?snap.data().role:(roleEl.value||'student');status(`${currentRole==='parent'?'Parent':'Student'} signed in · UID: ${user.uid}`);if(currentRole==='student'){await setDoc(doc(db,'users',user.uid),{role:'student',email:user.email,updatedAt:serverTimestamp()},{merge:true});await sync().catch(e=>status('Signed in; sync setup issue: '+e.message));}else{status(`Parent signed in · Your UID: ${user.uid}. Ask the student to approve this UID.`);}});
 window.addEventListener('kulu-state-updated',scheduleSync);
 document.getElementById('accountSignup').onclick=async()=>{try{const cred=await createUserWithEmailAndPassword(auth,emailEl.value.trim(),passwordEl.value);currentRole=roleEl.value;await setDoc(doc(db,'users',cred.user.uid),{role:currentRole,email:cred.user.email,approvedParentUids:[],createdAt:serverTimestamp()});status(`Account created · UID: ${cred.user.uid}`);if(currentRole==='student')await sync();}catch(e){status(e.message)}};
 document.getElementById('accountLogin').onclick=async()=>{try{await signInWithEmailAndPassword(auth,emailEl.value.trim(),passwordEl.value);status('Login successful.');}catch(e){status(e.message)}};
 document.getElementById('accountLogout').onclick=()=>signOut(auth).catch(e=>status(e.message));
 document.getElementById('linkAccount').onclick=async()=>{try{if(!currentUser)throw new Error('Log in first.');const other=linkEl.value.trim();if(!other)throw new Error('Enter the other account UID.');if(currentRole==='student'){await updateDoc(doc(db,'users',currentUser.uid),{approvedParentUids:[other]});status('Parent UID approved. Ask them to open your UID in their parent dashboard.');}else{const snap=await getDoc(doc(db,'users',other));if(!snap.exists()||!(snap.data().approvedParentUids||[]).includes(currentUser.uid))throw new Error('The student has not approved this parent UID yet.');const summary=await getDoc(doc(db,'users',other,'shared','summary'));if(!summary.exists())throw new Error('No shared progress report yet.');const x=summary.data();cloudParent.classList.remove('hide');cloudParent.innerHTML=`<h3>Student progress · Read only</h3><p>Chapters: <b>${x.completedChapters||0}/${x.chapterCount||0}</b></p><p>Focus minutes: <b>${x.focusMinutes||0}</b></p><p>Tasks: <b>${x.tasksCompleted||0}/${x.tasksTotal||0}</b></p><p>Mock tests: <b>${x.mockTests||0}</b></p>`+Object.entries(x.plans||{}).map(([k,v])=>`<p>${k}: ${v.completed}/${v.total}</p>`).join('');status('Linked student report loaded.');}}catch(e){status(e.message)}};
}else{
 status('Firebase setup required: add your project values to firebase-config.js to enable secure accounts and cloud sync.');
 for(const id of ['accountSignup','accountLogin','accountLogout','linkAccount'])document.getElementById(id).onclick=()=>status('Firebase is not configured yet. Follow FIREBASE_SETUP.md and add your project configuration.');
}
