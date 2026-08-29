import { AdminPageHeader } from "@/components/admin/admin-ui";
import { TeachingEditor } from "@/components/admin/teaching-editor";
import { getAuthors, getSeries, getTopics } from "@/lib/data";
export default async function NewTeachingPage(){const[authors,series,topics]=await Promise.all([getAuthors(),getSeries(),getTopics()]);return <div className="p-4 sm:p-7 lg:p-9"><AdminPageHeader eyebrow="Publishing" title="New teaching" description="Create an article, video, audio episode, or mixed-media teaching from one unified editor."/><TeachingEditor authors={authors} series={series} topics={topics}/></div>;}
