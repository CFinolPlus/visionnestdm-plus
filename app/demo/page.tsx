import {notFound} from "next/navigation";
import Link from "next/link";
import {matchKeywords} from "@/lib/utils/keyword-matcher";
import {prisma} from "@/lib/db/client";
export const dynamic="force-dynamic";
export default async function Demo({searchParams}:{searchParams:Promise<{comentario?:string}>}){
 if(process.env.VN_MODE!=="demo")notFound();
 const text=((await searchParams).comentario??"").slice(0,200);
 const rows=await prisma.trackedLink.findMany({where:{slug:{in:["demo-1","demo-2"]},automation:{instagramAccount:{instagramId:"demo_offline_no_meta"}}},include:{automation:{select:{keywords:true}}}});
 const hit=rows.find(r=>matchKeywords(text,r.automation.keywords,true).matched);
 return <main className="mx-auto max-w-xl space-y-5 p-8"><h1 className="text-2xl font-bold">VisionNestDM+ · Simulador local</h1><p>No hay conexión con Instagram. Escribe PLANTILLA o GUÍA como si comentaras un reel.</p><form><label>Comentario <input name="comentario" maxLength={200} className="border p-2"/></label><button className="ml-2 border p-2">Simular</button></form>{text&&(hit?<section><h2>Vista previa del DM, no enviado</h2><Link prefetch={false} href={"/r/"+hit.slug}>Abrir {hit.label}</Link></section>:<p>No coincide con ninguna campaña de ejemplo.</p>)}<Link href="/embudo">Ver el informe privado</Link></main>
}
