import Link from "next/link";
import type { ReactNode } from "react";
import { geist, inter } from "./font";
import "@/app/site.css";
export const siteClass = `site ${geist.className} ${inter.variable}`;
export function SiteHeader(_props:{active?:string}) {
 return <header className="wrap"><Link className="wordmark" href="/">VisionNestDM+</Link></header>;
}
export function SiteFooter() {
 return <footer className="footer"><nav className="wrap footer-bottom caption-5" aria-label="Información"><span>VisionNestDM+</span><Link href="/privacy">Privacidad</Link><Link href="/terms">Condiciones</Link><Link href="/data-deletion">Eliminación de datos</Link></nav></footer>;
}
export function SitePage({children,active}:{children:ReactNode;active?:string}){
 return <div className={siteClass}><a className="skip button-sm" href="#main">Saltar al contenido</a><SiteHeader active={active}/><main id="main">{children}</main><SiteFooter/></div>;
}
