"use client";

import { useState } from "react";
import { Check, LoaderCircle, Pin } from "lucide-react";
import { toast } from "sonner";

type CommentRow={id:string;body:string;author:string;teaching:string;status:string;date:string;pinned?:boolean};
type RegistrationRow={id:string;reference:string;name:string;email:string;event:string;status:string;attending:number};
type SubscriberRow={id:string;name:string;email:string;status:string;date:string};
type ContactRow={id:string;name:string;email:string;subject:string;status:string;date:string};
type UserRow={id:string;name:string;email:string;role:string;date:string};

function SelectAction({value,options,onChange}:{value:string;options:string[];onChange:(value:string)=>Promise<void>}){
  const[loading,setLoading]=useState(false);async function change(next:string){setLoading(true);await onChange(next);setLoading(false);}return <span className="inline-flex items-center gap-2">{loading&&<LoaderCircle size={13} className="animate-spin text-gold"/>}<select className="rounded-md border border-line bg-background px-2 py-1 text-xs capitalize" value={value} onChange={(event)=>change(event.target.value)} disabled={loading}>{options.map((option)=><option value={option} key={option}>{option.replace(/_/g," ")}</option>)}</select></span>;
}

async function patch(url:string,body:Record<string,unknown>){const response=await fetch(url,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const result=await response.json().catch(()=>({})) as {error?:string};if(!response.ok){toast.error(result.error??"The change could not be saved.");throw new Error("Update failed");}toast.success("Status updated.");}

export function CommentModeration({initialRows}:{initialRows:CommentRow[]}){const[rows,setRows]=useState(initialRows);async function update(id:string,body:Record<string,unknown>){await patch(`/api/admin/comments/${id}`,body);setRows((current)=>current.map((row)=>row.id===id?{...row,...(body.status?{status:String(body.status)}:{}),...(typeof body.pinned==="boolean"?{pinned:body.pinned}:{})}:row));}return <Table headers={["Comment","Member","Teaching","Status","Actions"]}>{rows.map((row)=><tr key={row.id}><td className="max-w-xs"><p className="line-clamp-2">{row.body}</p><span className="text-[10px] text-muted">{row.date}</span></td><td>{row.author}</td><td>{row.teaching}</td><td><SelectAction value={row.status} options={["pending","approved","rejected","spam"]} onChange={(status)=>update(row.id,{status})}/></td><td><button className={`icon-button size-8 ${row.pinned?"bg-gold text-charcoal":""}`} onClick={()=>update(row.id,{pinned:!row.pinned})} aria-label={row.pinned?"Unpin comment":"Pin comment"}><Pin size={13}/></button></td></tr>)}</Table>}

export function RegistrationManager({initialRows}:{initialRows:RegistrationRow[]}){const[rows,setRows]=useState(initialRows);async function update(id:string,status:string){await patch(`/api/admin/registrations/${id}`,{status,checkedIn:status==="attended"});setRows((current)=>current.map((row)=>row.id===id?{...row,status}:row));}return <Table headers={["Reference","Attendee","Email","Event","Status","Places"]}>{rows.map((row)=><tr key={row.id}><td className="font-bold">{row.reference}</td><td>{row.name}</td><td>{row.email}</td><td>{row.event}</td><td><SelectAction value={row.status} options={["registered","confirmed","cancelled","attended"]} onChange={(status)=>update(row.id,status)}/></td><td>{row.attending}</td></tr>)}</Table>}

export function SubscriberManager({initialRows}:{initialRows:SubscriberRow[]}){const[rows,setRows]=useState(initialRows);async function update(id:string,status:string){await patch(`/api/admin/operations/subscribers/${id}`,{status});setRows((current)=>current.map((row)=>row.id===id?{...row,status}:row));}return <Table headers={["Name","Email","Status","Subscribed"]}>{rows.map((row)=><tr key={row.id}><td>{row.name||"—"}</td><td>{row.email}</td><td><SelectAction value={row.status} options={["active","unsubscribed"]} onChange={(status)=>update(row.id,status)}/></td><td>{row.date}</td></tr>)}</Table>}

export function ContactManager({initialRows}:{initialRows:ContactRow[]}){const[rows,setRows]=useState(initialRows);async function update(id:string,status:string){await patch(`/api/admin/operations/contacts/${id}`,{status});setRows((current)=>current.map((row)=>row.id===id?{...row,status}:row));}return <Table headers={["Sender","Email","Subject","Status","Received"]}>{rows.map((row)=><tr key={row.id}><td>{row.name}</td><td>{row.email}</td><td>{row.subject}</td><td><SelectAction value={row.status} options={["new","in_progress","resolved","spam"]} onChange={(status)=>update(row.id,status)}/></td><td>{row.date}</td></tr>)}</Table>}

export function UserManager({initialRows}:{initialRows:UserRow[]}){const[rows,setRows]=useState(initialRows);async function update(id:string,role:string){await patch(`/api/admin/operations/users/${id}`,{role});setRows((current)=>current.map((row)=>row.id===id?{...row,role}:row));}return <Table headers={["Name","Email","Role","Joined"]}>{rows.map((row)=><tr key={row.id}><td>{row.name}</td><td>{row.email}</td><td><SelectAction value={row.role} options={["member","author","editor","admin"]} onChange={(role)=>update(row.id,role)}/></td><td>{row.date}</td></tr>)}</Table>}

function Table({headers,children}:{headers:string[];children:React.ReactNode}){return <div className="overflow-x-auto rounded-[1.2rem] border border-line bg-card"><table className="admin-table"><thead><tr>{headers.map((header)=><th key={header}>{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}

export function EmptyOperations({label}:{label:string}){return <div className="rounded-[1.2rem] border border-dashed border-line p-12 text-center"><Check className="mx-auto text-gold"/><h2 className="mt-3 font-display text-3xl font-semibold">Nothing waiting here.</h2><p className="mt-2 text-sm text-muted">{label}</p></div>}
