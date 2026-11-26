import {getCurrentWorkspaceContext,canManageWorkspace} from "@/lib/workspace-access";
import {prisma} from "@/lib/db/client";
import {base} from "@/lib/portal";
export async function GET(){const ctx=await getCurrentWorkspaceContext();if(!ctx)return new Response(null,{status:401});if(!canManageWorkspace(ctx.role))return new Response(null,{status:403});
 const gifts=await prisma.$queryRaw<{id:string,title:string}[]>`SELECT id,title FROM vn_gift WHERE workspace=${ctx.workspaceId} ORDER BY title`;
 return Response.json(gifts.map(g=>({title:g.title,url:base()+"/regalo/"+g.id})),{headers:{"Cache-Control":"private,no-store"}})}
