import {createHash,createHmac,randomBytes,randomUUID} from "node:crypto";
import {prisma} from "@/lib/db/client";
export const base=()=>new URL(process.env.NEXTAUTH_URL!).origin;
export const hash=(s:string)=>createHash("sha256").update(s).digest("hex");
export const unsubscribe=(id:string)=>createHmac("sha256",process.env.NEXTAUTH_SECRET!).update("unsubscribe:"+id).digest("hex");
export async function portalRedirect(link:{workspaceId:string;automationId:string;destinationUrl:string;id:string}){
 const u=new URL(link.destinationUrl);const gift=/^\/regalo\/([a-f0-9-]{36})\/?$/.exec(u.pathname)?.[1];
 if(!gift||u.origin!==base())return u.href;
 const token=randomBytes(32).toString("hex");
 const n=await prisma.$executeRaw`INSERT INTO vn_visit(ticket,campaign,gift,button) SELECT ${hash(token)},${link.automationId},id,${link.id} FROM vn_gift WHERE id=${gift} AND workspace=${link.workspaceId}`;
 if(n)u.searchParams.set("v",token);
 return u.href;
}
export async function enroll(gift:string,token:string,email:string,marketing:boolean){
 if(!/^[a-f0-9]{64}$/.test(token)||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email))throw Error("invalid");
 return prisma.$transaction(async tx=>{
  const [v]=await tx.$queryRaw<{workspace:string;body:string;title:string;lead:string|null}[]>`SELECT g.workspace,g.body,g.title,v.lead FROM vn_visit v JOIN vn_gift g ON g.id=v.gift WHERE ticket=${hash(token)} AND gift=${gift} AND created>now()-interval '24 hours' FOR UPDATE OF v`;
  if(!v||v.lead)throw Error("expired");
  const [l]=await tx.$queryRaw<{id:string}[]>`INSERT INTO vn_lead(id,workspace,email,marketing) VALUES(${randomUUID()},${v.workspace},${email},${marketing}) ON CONFLICT(workspace,email) DO UPDATE SET marketing=(vn_lead.marketing OR (EXCLUDED.marketing AND NOT vn_lead.withdrawn)) RETURNING id`;
  await tx.$executeRaw`UPDATE vn_visit SET lead=${l.id},registered=now() WHERE ticket=${hash(token)}`;
  await tx.$executeRaw`INSERT INTO vn_consent(lead,action) VALUES(${l.id},${marketing?'registro:casilla-email-marcada-v1':'registro:solo-recurso-v1'})`;
  return {body:v.body,title:v.title,off:l.id+"."+unsubscribe(l.id)};
 });
}
export const html=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function documentResponse(title:string,content:string,status=200){
 return new Response('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html(title)+' · VisionNestDM+</title><style>body{font:17px/1.55 system-ui;background:#f4f8f7;color:#15333a;max-width:42rem;margin:8vh auto;padding:1.5rem}main{background:white;padding:2rem;border-radius:1rem}label,p{display:block;margin:1em 0}button{padding:.7rem 1.3rem;background:#154740;color:white;border:0;border-radius:.4rem}pre{white-space:pre-wrap;font:inherit}</style><main><small>VisionNestDM+</small><h1>'+html(title)+'</h1>'+content+'</main></html>',{status,headers:{"Content-Type":"text/html;charset=utf-8","Cache-Control":"private,no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex","Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'"}});
}
