import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFile} from "node:fs/promises";
import {prisma} from "../lib/db/client";
async function main(){
 const origin=process.env.NEXTAUTH_URL!;assert.equal(process.env.VN_MODE,"demo");assert.equal(new URL(origin).hostname,"127.0.0.1");
 const email="test-"+randomUUID()+"@example.invalid";
 const jar=new Map<string,string>();const send=async(path:string,opts:RequestInit={})=>{
   const res=await fetch(new URL(path,origin),{...opts,redirect:"manual",headers:{cookie:[...jar].map(([k,v])=>k+"="+v).join("; "),...opts.headers}});
   for(const c of res.headers.getSetCookie()){const v=c.split(";")[0],i=v.indexOf("=");jar.set(v.slice(0,i),v.slice(i+1));}return res;
 };
 assert.equal((await send("/api/webhook",{method:"POST",body:"{}"})).status,403);
 assert.equal((await send("/api/gifts")).status,401);
 const sim=await send("/demo?comentario=PLANTILLA");assert.equal(sim.status,200);assert((await sim.text()).includes("/r/demo-1"));
 const csrf=(await (await send("/api/auth/csrf")).json()).csrfToken;assert(csrf);
 const entered=await send("/api/auth/signin/nodemailer",{method:"POST",body:new URLSearchParams({csrfToken:csrf,email:"demo@example.invalid",callbackUrl:origin+"/embudo"})});
 assert([302,303].includes(entered.status));
 const magic=new URL((await readFile(".local/ultimo-acceso.txt","utf8")).trim());assert.equal(magic.origin,origin);
 const signin=await send(magic.href);assert([302,303].includes(signin.status));assert(!signin.headers.get("location")?.includes("error"));
 assert.equal((await (await send("/api/auth/session")).json()).user?.email,"demo@example.invalid");
 const choices=await (await send("/api/gifts")).json();assert(choices.length>=2);
 let off="";
 for(const slug of ["demo-1","demo-2"]){
  const click=await send("/r/"+slug);assert.equal(click.status,302);const href=click.headers.get("location")!,u=new URL(href);assert.equal(u.origin,origin);
  assert.equal((await send(u.pathname)).status,404);
  const page=await send(href);assert.equal(page.status,200);const body=await page.text();assert(!body.includes("Miércoles: guion."));assert(!body.includes("luz suave a 45"));
  const f=new URLSearchParams({v:u.searchParams.get("v")!,email,access:"yes",...(slug==="demo-2"?{marketing:"yes"}:{})});
  assert.equal((await send(href,{method:"POST",headers:{origin:"https://example.invalid"},body:f})).status,403);
  const opts={method:"POST",headers:{origin},body:f};
  const result=await send(href,opts);assert.equal(result.status,200);const unlocked=await result.text();assert(unlocked.includes(slug==="demo-1"?"Miércoles: guion.":"luz suave a 45"));off=unlocked.match(/href="(\/baja\/[^"]+)"/)![1];
  const [state]=await prisma.$queryRaw<{marketing:boolean}[]>`SELECT marketing FROM vn_lead WHERE email=${email}`;assert.equal(state.marketing,slug==="demo-2");
  const campaign=await prisma.trackedLink.findUniqueOrThrow({where:{slug},select:{automationId:true}});
  const detail=await send("/embudo?c="+campaign.automationId);assert.equal(detail.status,200);assert((await detail.text()).includes(email));
  assert.equal((await send(href,opts)).status,400);
 }
 const [lead]=await prisma.$queryRaw<{id:string,marketing:boolean}[]>`SELECT id,marketing FROM vn_lead WHERE email=${email}`;
 assert(lead.marketing);const [count]=await prisma.$queryRaw<{n:number}[]>`SELECT count(DISTINCT campaign)::int n FROM vn_visit WHERE lead=${lead.id}`;assert.equal(count.n,2);
 const panel=await send('/embudo');assert.equal(panel.status,200);assert((await panel.text()).includes("Comparar campañas"));
 assert.equal((await send(off,{method:"POST",headers:{origin}})).status,200);
 const [rev]=await prisma.$queryRaw<{marketing:boolean}[]>`SELECT marketing FROM vn_lead WHERE id=${lead.id}`;assert(!rev.marketing);
 console.log("OK: login local, catálogo privado, dos campañas, recurso protegido, origen, deduplicación, informe y baja. Solo datos ficticios.");
}
main().finally(()=>prisma.$disconnect()).catch(e=>{console.error(e.message);process.exitCode=1});
