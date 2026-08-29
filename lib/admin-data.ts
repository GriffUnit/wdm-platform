import "server-only";

import { authors, comments, events, series, teachings, topics } from "@/lib/demo-data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Author, ContentStatus, ContentType, Series, Teaching, Topic } from "@/lib/types";

export type ResourceKind = "topics" | "series" | "authors" | "events";
export type ResourceValue = string | number | boolean | null;
export interface AdminResourceItem {
  id: string;
  title: string;
  meta: string;
  description: string;
  values: Record<string, ResourceValue>;
}

function missingAdminData() {
  if (!isSupabaseConfigured()) return null;
  throw new Error("Supabase is configured, but the server administration key is unavailable.");
}

function relation<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

interface AuthorRow { id:string;name:string;slug:string;role_title:string|null;bio:string;profile_image_url:string|null;social_links:Author["socials"]|null }
interface TopicRow { id:string;name:string;slug:string;description:string;accent:string|null }
interface SeriesRow { id:string;title:string;slug:string;description:string;cover_image_url:string|null;featured:boolean;author_id:string|null }
interface TeachingTopicRow { topic: TopicRow | TopicRow[] | null }
interface ScriptureRow { reference_text:string;display_order:number }
interface TeachingRow {
  id:string;title:string;slug:string;subtitle:string|null;excerpt:string;body_html:string;content_type:ContentType;
  featured_image_url:string|null;image_alt:string|null;video_url:string|null;video_provider:"youtube"|"vimeo"|"other"|null;
  audio_url:string|null;audio_duration_seconds:number|null;audio_download_enabled:boolean;transcript:string|null;
  status:ContentStatus;featured:boolean;comments_enabled:boolean;published_at:string|null;created_at:string;updated_at:string;
  read_minutes:number|null;media_minutes:number|null;seo_title:string|null;seo_description:string|null;social_image_url:string|null;
  series_order:number|null;tags:string[]|null;author:AuthorRow|AuthorRow[];series:SeriesRow|SeriesRow[]|null;
  teaching_topics:TeachingTopicRow[]|null;scripture_references:ScriptureRow[]|null;
}

function mapAuthor(row: AuthorRow): Author {
  return { id:row.id,name:row.name,slug:row.slug,role:row.role_title??"WDM contributor",bio:row.bio,image:row.profile_image_url??"/og.png",socials:row.social_links??undefined };
}
function mapTopic(row: TopicRow): Topic {
  return { id:row.id,name:row.name,slug:row.slug,description:row.description,accent:row.accent??undefined };
}

export async function getAdminTeachings(): Promise<Teaching[]> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) return missingAdminData() ?? teachings;
  const { data, error } = await supabase
    .from("teachings")
    .select("id,title,slug,subtitle,excerpt,body_html,content_type,featured_image_url,image_alt,video_url,video_provider,audio_url,audio_duration_seconds,audio_download_enabled,transcript,status,featured,comments_enabled,published_at,created_at,updated_at,read_minutes,media_minutes,seo_title,seo_description,social_image_url,series_order,tags,author:authors(id,name,slug,role_title,bio,profile_image_url,social_links),series:series(id,title,slug,description,cover_image_url,featured,author_id),teaching_topics(topic:topics(id,name,slug,description,accent)),scripture_references(reference_text,display_order)")
    .order("updated_at", { ascending: false });
  if (error) throw new Error("The administration teaching library could not be loaded.");
  return ((data ?? []) as unknown as TeachingRow[]).flatMap((row) => {
    const author = relation(row.author);
    if (!author) return [];
    const seriesRow = relation(row.series);
    const teachingSeries: Series | undefined = seriesRow ? {
      id:seriesRow.id,title:seriesRow.title,slug:seriesRow.slug,description:seriesRow.description,
      image:seriesRow.cover_image_url??"/og.png",featured:seriesRow.featured,teachingCount:0,
    } : undefined;
    return [{
      id:row.id,title:row.title,slug:row.slug,subtitle:row.subtitle??undefined,excerpt:row.excerpt,body:row.body_html,
      contentType:row.content_type,featuredImage:row.featured_image_url??"",imageAlt:row.image_alt??"",
      videoUrl:row.video_url??undefined,videoProvider:row.video_provider??undefined,audioUrl:row.audio_url??undefined,
      audioDuration:row.audio_duration_seconds??undefined,audioDownloadEnabled:row.audio_download_enabled,transcript:row.transcript??undefined,
      author:mapAuthor(author),status:row.status,featured:row.featured,commentsEnabled:row.comments_enabled,
      publishedAt:row.published_at??row.created_at,createdAt:row.created_at,updatedAt:row.updated_at,
      readingMinutes:row.read_minutes??undefined,mediaMinutes:row.media_minutes??undefined,seoTitle:row.seo_title??undefined,
      seoDescription:row.seo_description??undefined,socialImage:row.social_image_url??undefined,
      scriptureReferences:(row.scripture_references??[]).sort((a,b)=>a.display_order-b.display_order).map((item)=>item.reference_text),
      series:teachingSeries,seriesOrder:row.series_order??undefined,
      topics:(row.teaching_topics??[]).flatMap((item)=>{const topic=relation(item.topic);return topic?[mapTopic(topic)]:[];}),tags:row.tags??[],
    }];
  });
}

export async function getAdminResourceItems(kind: ResourceKind): Promise<AdminResourceItem[]> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    const unavailable = missingAdminData();
    if (unavailable) return unavailable;
    if (kind === "topics") return topics.map((item)=>({id:item.id,title:item.name,meta:item.slug,description:item.description,values:{name:item.name,slug:item.slug,description:item.description,accent:item.accent??"#5c684e",active:true}}));
    if (kind === "authors") return authors.map((item)=>({id:item.id,title:item.name,meta:item.role,description:item.bio,values:{name:item.name,slug:item.slug,roleTitle:item.role,bio:item.bio,profileImageUrl:item.image,active:true}}));
    if (kind === "series") return series.map((item)=>({id:item.id,title:item.title,meta:`${item.teachingCount} teachings`,description:item.description,values:{title:item.title,slug:item.slug,description:item.description,coverImageUrl:item.image,imageAlt:item.title,authorId:item.author?.id??"",status:"published",featured:item.featured}}));
    return events.map((item)=>({id:item.id,title:item.title,meta:item.format,description:item.excerpt,values:{title:item.title,slug:item.slug,excerpt:item.excerpt,description:item.description,featuredImageUrl:item.image,imageAlt:item.imageAlt,startsAt:item.startsAt,endsAt:item.endsAt,timezone:item.timezone,venue:item.venue,address:item.address??"",city:item.city,country:item.country,format:item.format,registrationOpen:item.registrationOpen,registrationDeadline:item.registrationDeadline??"",capacity:item.capacity??0,contactEmail:item.contactEmail,status:"published",featured:item.featured}}));
  }

  if (kind === "topics") {
    const { data, error } = await supabase.from("topics").select("id,name,slug,description,accent,active").order("name");
    if (error) throw new Error("Topics could not be loaded.");
    return (data??[]).map((row)=>({id:row.id,title:row.name,meta:row.slug,description:row.description,values:{name:row.name,slug:row.slug,description:row.description,accent:row.accent??"#5c684e",active:row.active}}));
  }
  if (kind === "authors") {
    const { data, error } = await supabase.from("authors").select("id,name,slug,role_title,bio,profile_image_url,active").order("name");
    if (error) throw new Error("Authors could not be loaded.");
    return (data??[]).map((row)=>({id:row.id,title:row.name,meta:row.role_title??"Contributor",description:row.bio,values:{name:row.name,slug:row.slug,roleTitle:row.role_title??"",bio:row.bio,profileImageUrl:row.profile_image_url??"",active:row.active}}));
  }
  if (kind === "series") {
    const { data, error } = await supabase.from("series").select("id,title,slug,description,cover_image_url,image_alt,author_id,status,featured,teachings(count)").order("updated_at",{ascending:false});
    if (error) throw new Error("Series could not be loaded.");
    return (data??[]).map((row)=>({id:row.id,title:row.title,meta:`${row.teachings?.[0]?.count??0} teachings · ${row.status}`,description:row.description,values:{title:row.title,slug:row.slug,description:row.description,coverImageUrl:row.cover_image_url??"",imageAlt:row.image_alt??"",authorId:row.author_id??"",status:row.status,featured:row.featured}}));
  }
  const { data, error } = await supabase.from("events").select("id,title,slug,excerpt,description,featured_image_url,image_alt,starts_at,ends_at,timezone,venue,address,city,country,format,registration_open,registration_deadline,capacity,contact_email,status,featured").order("starts_at",{ascending:false});
  if (error) throw new Error("Events could not be loaded.");
  return (data??[]).map((row)=>({id:row.id,title:row.title,meta:`${row.format} · ${row.status}`,description:row.excerpt,values:{title:row.title,slug:row.slug,excerpt:row.excerpt,description:row.description,featuredImageUrl:row.featured_image_url??"",imageAlt:row.image_alt??"",startsAt:row.starts_at,endsAt:row.ends_at,timezone:row.timezone,venue:row.venue??"",address:row.address??"",city:row.city??"",country:row.country??"",format:row.format,registrationOpen:row.registration_open,registrationDeadline:row.registration_deadline??"",capacity:row.capacity??0,contactEmail:row.contact_email??"",status:row.status,featured:row.featured}}));
}

export async function getAdminOperations() {
  const supabase=createSupabaseAdminClient();
  if(!supabase){missingAdminData();return{
    comments:comments.map((item)=>({id:item.id,body:item.body,author_name:item.authorName,moderation_status:"approved",created_at:item.createdAt,teaching:{title:teachings.find((teaching)=>teaching.id===item.teachingId)?.title??"Teaching"}})),
    registrations:[],subscribers:[],contacts:[],users:[],media:[],
  };}
  const [commentResult,registrationResult,subscriberResult,contactResult,mediaResult,userResult]=await Promise.all([
    supabase.from("comments").select("id,body,author_name,moderation_status,pinned,official_response,created_at,teaching:teachings(title)").order("created_at",{ascending:false}),
    supabase.from("event_registrations").select("id,reference,full_name,email,number_attending,status,created_at,event:events(title)").order("created_at",{ascending:false}),
    supabase.from("newsletter_subscribers").select("id,first_name,email,status,subscribed_at").order("subscribed_at",{ascending:false}),
    supabase.from("contact_submissions").select("id,name,email,subject,status,created_at").order("created_at",{ascending:false}),
    supabase.from("media_library").select("id,file_name,url,media_type,alt_text,size_bytes,created_at").order("created_at",{ascending:false}),
    supabase.auth.admin.listUsers({page:1,perPage:100}),
  ]);
  const firstError=commentResult.error??registrationResult.error??subscriberResult.error??contactResult.error??mediaResult.error??userResult.error;
  if(firstError)throw new Error("Administrative operational data could not be loaded.");
  return{comments:commentResult.data??[],registrations:registrationResult.data??[],subscribers:subscriberResult.data??[],contacts:contactResult.data??[],media:mediaResult.data??[],users:(userResult.data.users??[]).map((user)=>({id:user.id,name:user.user_metadata?.full_name??user.email?.split("@")[0]??"Member",email:user.email??"",role:user.app_metadata?.role??"member",created_at:user.created_at}))};
}
