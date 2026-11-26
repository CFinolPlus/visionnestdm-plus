import {prisma} from "@/lib/db/client";
import {base,documentResponse,enroll,hash,html} from "@/lib/portal";
type Context={params:Promise<{id:string}>};
export async function GET(req:Request,{params}:Context){
 const {id}=await params,v=new URL(req.url).searchParams.get("v")??"";
 const [gift]=await prisma.$queryRaw<{title:string}[]>`SELECT g.title FROM vn_gift g JOIN vn_visit v ON v.gift=g.id WHERE g.id=${id} AND v.ticket=${hash(v)} AND v.lead IS NULL AND v.created>now()-interval '24 hours'`;
 if(!gift)return documentResponse("Abre el botón de la campaña","<p>Este acceso no existe, ya se utilizó o caducó.</p>",404);
 return documentResponse(gift.title,'<form method="post"><input type="hidden" name="v" value="'+html(v)+'"><label>Tu correo <input name="email" type="email" maxlength="254" required></label><label><input name="access" value="yes" type="checkbox" required> Acepto que se guarde mi correo para acceder a este recurso.</label><label><input name="marketing" value="yes" type="checkbox"> También quiero recibir novedades por email (opcional).</label><p><a href="/privacy">Privacidad</a></p><button>Abrir recurso</button></form>');
}
export async function POST(req:Request,{params}:Context){
 if(req.headers.get("origin")!==base())return new Response(null,{status:403});
 if(!req.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")||Number(req.headers.get('content-length')??0)>2048)return new Response(null,{status:415});
 const reader=req.body?.getReader();if(!reader)return new Response(null,{status:400});
 const parts:Uint8Array[]=[];let bytes=0;
 for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>2048){await reader.cancel();return new Response(null,{status:413})}parts.push(value)}
 const f=new URLSearchParams(Buffer.concat(parts).toString("utf8"));
 if(f.get("access")!=="yes")return new Response("Acepta el uso indicado.",{status:400});
 try{const r=await enroll((await params).id,f.get("v")??"",(f.get("email")??"").trim().toLowerCase(),f.get("marketing")==="yes");
 return documentResponse(r.title,'<pre>'+html(r.body)+'</pre><p><a href="/baja/'+r.off+'">Retirar permiso para novedades</a></p>');}
 catch(e){if(e instanceof Error && ["expired","invalid"].includes(e.message))return documentResponse("No se pudo abrir","Comprueba el correo y vuelve al botón original.",400);throw e}
}
