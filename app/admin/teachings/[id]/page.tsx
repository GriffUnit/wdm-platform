import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { TeachingEditor } from "@/components/admin/teaching-editor";
import { getAuthors, getSeries, getTopics } from "@/lib/data";
import { getAdminTeachings } from "@/lib/admin-data";
export default async function EditTeachingPage({params}:{params:Promise<{id:string}>}){const{id}=await params;const[teachings,authors,series,topics]=await Promise.all([getAdminTeachings(),getAuthors(),getSeries(),getTopics()]);const teaching=teachings.find((item)=>item.id===id);if(!teaching)notFound();return <div className="p-4 sm:p-7 lg:p-9"><AdminPageHeader eyebrow="Publishing" title={`Edit: ${teaching.title}`} description="Changes are validated and authorized again on the server when saved."/><TeachingEditor teaching={teaching} authors={authors} series={series} topics={topics}/></div>;}
