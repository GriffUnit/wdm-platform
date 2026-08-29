import Link from "next/link";
import { Download, FilePlus2 } from "lucide-react";
import { notFound } from "next/navigation";
import { AdminPageHeader, StatusPill } from "@/components/admin/admin-ui";
import { MediaManager } from "@/components/admin/media-manager";
import { CommentModeration, ContactManager, EmptyOperations, RegistrationManager, SubscriberManager, UserManager } from "@/components/admin/operations-manager";
import { ResourceManager } from "@/components/admin/resource-manager";
import { SettingsForm } from "@/components/admin/settings-form";
import { getAdminOperations, getAdminResourceItems, getAdminTeachings, type ResourceKind } from "@/lib/admin-data";
import { formatDate } from "@/lib/utils";

const allowed=["teachings","series","topics","authors","media","comments","events","registrations","subscribers","contacts","users","settings"] as const;
const resources=new Set<string>(["series","topics","authors","events"]);
const titleMap:Record<string,[string,string]>={teachings:["Teachings","Create, schedule, publish, and archive the unified WDM teaching library."],series:["Series","Build ordered discipleship journeys from connected teachings."],topics:["Topics","Curate the themes visitors use to explore the library."],authors:["Authors & speakers","Manage biographies, profile images, and attribution."],media:["Media library","Upload and reuse carefully described image and audio assets."],comments:["Comment moderation","Keep WDM conversations gracious, relevant, and safe."],events:["Events","Publish gatherings and manage registration availability."],registrations:["Event registrations","Search, confirm, cancel, export, and check in attendees."],subscribers:["Newsletter subscribers","People who asked to receive the WDM letter."],contacts:["Contact messages","Read and resolve messages from the public contact form."],users:["Users & roles","Manage member access and server-enforced publishing roles."],settings:["Site settings","Organisation details, publishing defaults, and integrations."]};

type Row=Record<string,unknown>;
function rows(value:unknown):Row[]{return Array.isArray(value)?value as Row[]:[];}
function text(value:unknown,fallback=""){return typeof value==="string"?value:fallback;}
function number(value:unknown){return typeof value==="number"?value:0;}
function relatedTitle(value:unknown){const item=Array.isArray(value)?value[0]:value;return item&&typeof item==="object"&&"title" in item?text((item as Row).title,"Teaching"):"Teaching";}

export default async function AdminSectionPage({params}:{params:Promise<{section:string}>}){
  const{section}=await params;if(!allowed.includes(section as typeof allowed[number]))notFound();
  const[title,description]=titleMap[section];
  const action=section==="teachings"?<Link href="/admin/teachings/new" className="btn-primary"><FilePlus2 size={16}/>New teaching</Link>:section==="registrations"?<form action="/api/admin/registrations/export" method="get"><button className="btn-secondary"><Download size={16}/>Export CSV</button></form>:undefined;
  const adminTeachings=section==="teachings"?await getAdminTeachings():[];
  const resourceItems=resources.has(section)?await getAdminResourceItems(section as ResourceKind):[];
  const authorOptions=section==="series"?(await getAdminResourceItems("authors")).map((item)=>({label:item.title,value:item.id})):[];
  const operationalSections=["media","comments","registrations","subscribers","contacts","users"];
  const operations=operationalSections.includes(section)?await getAdminOperations():null;

  const commentRows=rows(operations?.comments).map((row)=>({id:text(row.id),body:text(row.body),author:text(row.author_name,"WDM member"),teaching:relatedTitle(row.teaching),status:text(row.moderation_status,"pending"),date:row.created_at?formatDate(text(row.created_at)):"",pinned:Boolean(row.pinned)}));
  const registrationRows=rows(operations?.registrations).map((row)=>({id:text(row.id),reference:text(row.reference),name:text(row.full_name),email:text(row.email),event:relatedTitle(row.event),status:text(row.status,"registered"),attending:number(row.number_attending)}));
  const subscriberRows=rows(operations?.subscribers).map((row)=>({id:text(row.id),name:text(row.first_name),email:text(row.email),status:text(row.status,"active"),date:row.subscribed_at?formatDate(text(row.subscribed_at)):""}));
  const contactRows=rows(operations?.contacts).map((row)=>({id:text(row.id),name:text(row.name),email:text(row.email),subject:text(row.subject),status:text(row.status,"new"),date:row.created_at?formatDate(text(row.created_at)):""}));
  const userRows=rows(operations?.users).map((row)=>({id:text(row.id),name:text(row.name),email:text(row.email),role:text(row.role,"member"),date:row.created_at?formatDate(text(row.created_at)):""}));
  const mediaRows=rows(operations?.media).map((row)=>({id:text(row.id),url:text(row.url),file_name:text(row.file_name),media_type:text(row.media_type),alt_text:text(row.alt_text),size_bytes:number(row.size_bytes)}));

  return <div className="p-4 sm:p-7 lg:p-9"><AdminPageHeader eyebrow="WDM Admin" title={title} description={description} action={action}/>
    {section==="teachings"&&<DataTable headers={["Teaching","Type","Author","Status","Published"]} rows={adminTeachings.map((item)=>[<Link key={item.id} href={`/admin/teachings/${item.id}`} className="font-bold">{item.title}</Link>,item.contentType,item.author.name,<StatusPill key="status" status={item.status}/>,item.publishedAt?formatDate(item.publishedAt):"Not published"])} />} 
    {resources.has(section)&&<ResourceManager resource={section as ResourceKind} initialItems={resourceItems} authorOptions={authorOptions}/>} 
    {section==="media"&&<MediaManager initialItems={mediaRows}/>} 
    {section==="comments"&&(commentRows.length?<CommentModeration initialRows={commentRows}/>:<EmptyOperations label="There are no comments awaiting or carrying moderation history."/>)} 
    {section==="registrations"&&(registrationRows.length?<RegistrationManager initialRows={registrationRows}/>:<EmptyOperations label="Event registrations will appear here as people reserve places."/>)} 
    {section==="subscribers"&&(subscriberRows.length?<SubscriberManager initialRows={subscriberRows}/>:<EmptyOperations label="New newsletter subscriptions will appear here."/>)} 
    {section==="contacts"&&(contactRows.length?<ContactManager initialRows={contactRows}/>:<EmptyOperations label="Messages from the public contact form will appear here."/>)} 
    {section==="users"&&(userRows.length?<UserManager initialRows={userRows}/>:<EmptyOperations label="Authenticated member accounts will appear here."/>)} 
    {section==="settings"&&<SettingsForm/>}
  </div>;
}

function DataTable({headers,rows}:{headers:string[];rows:(React.ReactNode[])[]}){return <div className="overflow-x-auto rounded-[1.2rem] border border-line bg-card"><table className="admin-table"><thead><tr>{headers.map((header)=><th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map((row,index)=><tr key={index}>{row.map((cell,cellIndex)=><td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>;}
