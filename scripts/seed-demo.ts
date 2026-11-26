import {randomUUID} from "node:crypto";
import {prisma} from "../lib/db/client";
import {ensureWorkspaceForUser} from "../lib/workspace";
async function main(){
 if(process.env.VN_MODE!=="demo"||process.env.ALLOWED_EMAILS!=="demo@example.invalid"||new URL(process.env.DATABASE_URL!).hostname!=="127.0.0.1")throw Error("Solo demo local.");
 const user=await prisma.user.upsert({where:{email:"demo@example.invalid"},update:{},create:{email:"demo@example.invalid"}});
 const ws=await ensureWorkspaceForUser(user.id,user.email);
 const ig=await prisma.instagramAccount.upsert({where:{instagramId:"demo_offline_no_meta"},update:{},create:{workspaceId:ws.id,instagramId:"demo_offline_no_meta",username:"cuenta_demo",accessToken:"offline-not-a-token"}});
 for(const [ix,kw] of ["PLANTILLA","GUÍA"].entries()){
  const slug="demo-"+(ix+1);if(await prisma.trackedLink.findUnique({where:{slug}}))continue;
  const id=randomUUID();const title=ix?"Guía de iluminación":"Calendario semanal";
  await prisma.$transaction(async tx=>{
   await tx.$executeRaw`INSERT INTO vn_gift(id,workspace,title,body) VALUES(${id},${ws.id},${title},${ix?"Sitúa una luz suave a 45 grados.":"Lunes: idea. Miércoles: guion. Viernes: publicación."})`;
   const a=await tx.automation.create({data:{workspaceId:ws.id,instagramAccountId:ig.id,name:"Demo: "+title,keywords:[kw],postId:"demo-reel",dmMessage:"Aquí está tu recurso: {link}",isActive:false,publicReplyMessages:[],reportShareEnabled:false}});
   await tx.trackedLink.create({data:{workspaceId:ws.id,automationId:a.id,slug,destinationUrl:process.env.NEXTAUTH_URL+"/regalo/"+id,position:0,label:title}});
  });
 }
 console.log("Demo lista: dos campañas ficticias y dos recursos. No se enviarán DMs.");
}
main().finally(()=>prisma.$disconnect()).catch(()=>{console.error("No se pudo crear la demo.");process.exitCode=1});
