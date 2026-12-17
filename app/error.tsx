"use client";
import { useEffect } from "react";
export default function Error({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 useEffect(()=>{console.error("ONLY BOZOR runtime error:",error)},[error]);
 return <main style={{minHeight:"100vh",display:"grid",placeItems:"center",padding:24,background:"#0d191d",color:"#edf5ef",fontFamily:"system-ui"}}>
  <section style={{width:"min(480px,100%)",padding:28,border:"1px solid #b7f58b44",borderRadius:22,background:"#14221f",boxShadow:"0 20px 70px #0008"}}>
   <div style={{color:"#b7f58b",fontWeight:800,letterSpacing:".12em",fontSize:12}}>ONLY BOZOR</div>
   <h1 style={{fontSize:25,margin:"12px 0"}}>Sahifani yuklashda muammo yuz berdi</h1>
   <p style={{color:"#aab9b0",lineHeight:1.7,fontSize:14}}>Ilova xatoga duch keldi. Qayta yuklashga urinib ko‘ring.</p>
   {error.digest&&<small style={{color:"#82948a"}}>Xato kodi: {error.digest}</small>}
   <button onClick={()=>reset()} style={{display:"block",marginTop:20,padding:"12px 18px",border:0,borderRadius:12,background:"#b7f58b",color:"#142018",fontWeight:800}}>Qayta urinish</button>
  </section>
 </main>;
}
