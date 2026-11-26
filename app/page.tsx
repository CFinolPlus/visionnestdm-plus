import Link from "next/link";
import { SitePage } from "@/components/site/shell";
export default function Page() {
  return <SitePage><section className="wrap-narrow legal"><h1 className="heading-3">VisionNestDM+</h1><p className="body-5">Gestiona tus campañas de Instagram, los recursos que entregas y los contactos de cada campaña.</p><Link className="btn btn-primary button-md" href="/login">Entrar al panel</Link>{process.env.VN_MODE==="demo"&&<p><Link href="/demo">Probar sin Instagram</Link></p>}</section></SitePage>;
}
