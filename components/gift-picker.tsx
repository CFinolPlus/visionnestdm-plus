"use client";
import {useEffect,useState} from "react";
export function GiftPicker({value,choose}:{value:string,choose:(v:string)=>void}){
 const [rows,set]=useState<{url:string,title:string}[]>([]);useEffect(()=>{let ok=true;fetch("/api/gifts").then(async r=>{if(r.ok&&ok)set(await r.json())}).catch(()=>{});return()=>{ok=false}},[]);
 return rows.length?<label>Regalo de tu catálogo<select className="block w-full rounded border border-border bg-surface p-2" value={rows.some(r=>r.url===value)?value:""} onChange={e=>{if(e.target.value)choose(e.target.value)}}><option value="">Seleccionar recurso</option>{rows.map(r=><option key={r.url} value={r.url}>{r.title}</option>)}</select></label>:null;
}
