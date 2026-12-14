import {initializeApp} from 'firebase/app'
import {initializeAuth,indexedDBLocalPersistence,signInWithEmailAndPassword,sendPasswordResetEmail} from 'firebase/auth'
import {getDatabase,ref,get,runTransaction} from 'firebase/database'
const app=initializeApp({apiKey:"AIzaSyACIQUt2mzHrFYvZ3lEgtzii8x5DZxd6U4",authDomain:"postduct.firebaseapp.com",databaseURL:"https://postduct-default-rtdb.firebaseio.com",projectId:"postduct",storageBucket:"postduct.firebasestorage.app",messagingSenderId:"77224629715",appId:"1:77224629715:web:fc5deadc0b0c4163830b26"})
const auth=initializeAuth(app,{persistence:indexedDBLocalPersistence})
export const ready=()=>auth.authStateReady().then(()=>auth.currentUser)
export const login=(email,password)=>signInWithEmailAndPassword(auth,email,password).then(c=>c.user)
export const reset=email=>sendPasswordResetEmail(auth,email)
export const logout=()=>auth.signOut()
export function store(uid){
 const target=ref(getDatabase(app),'passoStudio/'+uid)
 let version=null
 return {
 async read(){
 const value=(await get(target)).val()
 if(value===null)return null
 if(!value.version||!value.data)throw Error('invalid')
 version=value.version
 return JSON.parse(value.data)
 },
 async write(state){
 const next={version:crypto.randomUUID(),data:JSON.stringify(state)}
 const r=await runTransaction(target,old=>old===null||old.version===version?next:undefined,{applyLocally:false})
 if(!r.committed)throw Error('conflict')
 version=next.version
 }
 }
}
