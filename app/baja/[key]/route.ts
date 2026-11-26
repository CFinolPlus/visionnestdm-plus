import {timingSafeEqual} from "node:crypto";
import {base,unsubscribe,documentResponse} from "@/lib/portal";
import {prisma} from "@/lib/db/client";
export async function GET(){return documentResponse("Preferencias de correo",'<form method="post"><button>Confirmar baja de novedades</button></form>')}
export async function POST(req:Request,ctx:{params:Promise<{key:string}>}){
 if(req.headers.get("origin")!==base())return new Response(null,{status:403});
 const m=/^([0-9a-f-]{36})\.([a-f0-9]{64})$/.exec((await ctx.params).key);
 if(!m||!timingSafeEqual(Buffer.from(m[2]),Buffer.from(unsubscribe(m[1]))))return new Response(null,{status:404});
 await prisma.$executeRaw`WITH updated AS (UPDATE vn_lead SET marketing=false,withdrawn=true WHERE id=${m[1]} AND NOT withdrawn RETURNING id) INSERT INTO vn_consent(lead,action) SELECT id,'baja-v1' FROM updated`;
 return documentResponse("Baja confirmada","<p>No recibirás novedades. Esto no elimina tu acceso al recurso que recibiste.</p>");
}
