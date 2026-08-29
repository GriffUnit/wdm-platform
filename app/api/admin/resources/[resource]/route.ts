import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth";
import { sanitizePlainText } from "@/lib/sanitize";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const slug = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180);
const optionalUrl = z.union([z.literal(""), z.string().url()]);
const commonStatus = z.enum(["draft", "scheduled", "published", "archived"]);
const schemas = {
  topics: z.object({ id:z.string().uuid().optional(),name:z.string().trim().min(2).max(100),slug,description:z.string().trim().max(1000),accent:z.string().regex(/^#[0-9a-fA-F]{6}$/),active:z.boolean() }),
  authors: z.object({ id:z.string().uuid().optional(),name:z.string().trim().min(2).max(120),slug,roleTitle:z.string().trim().max(160),bio:z.string().trim().min(20).max(5000),profileImageUrl:optionalUrl,active:z.boolean() }),
  series: z.object({ id:z.string().uuid().optional(),title:z.string().trim().min(3).max(180),slug,description:z.string().trim().min(20).max(2000),coverImageUrl:optionalUrl,imageAlt:z.string().trim().max(180),authorId:z.union([z.literal(""),z.string().uuid()]),status:commonStatus,featured:z.boolean() }),
  events: z.object({
    id:z.string().uuid().optional(),title:z.string().trim().min(3).max(180),slug,excerpt:z.string().trim().min(20).max(500),description:z.string().trim().min(20).max(10000),
    featuredImageUrl:optionalUrl,imageAlt:z.string().trim().max(180),startsAt:z.string().datetime({offset:true}),endsAt:z.string().datetime({offset:true}),timezone:z.string().trim().min(2).max(80),
    venue:z.string().trim().max(180),address:z.string().trim().max(300),city:z.string().trim().max(100),country:z.string().trim().max(100),format:z.enum(["online","hybrid","in-person"]),
    registrationOpen:z.boolean(),registrationDeadline:z.union([z.literal(""),z.string().datetime({offset:true})]),capacity:z.number().int().min(0).max(100000),contactEmail:z.union([z.literal(""),z.string().email()]),status:commonStatus,featured:z.boolean(),
  }).refine((value)=>new Date(value.endsAt)>new Date(value.startsAt),{path:["endsAt"],message:"The event must end after it starts"}),
};

type Resource = keyof typeof schemas;
const tables: Record<Resource,string>={topics:"topics",authors:"authors",series:"series",events:"events"};

function dbRow(resource:Resource,value:Record<string,unknown>){
  if(resource==="topics")return{name:sanitizePlainText(String(value.name)),slug:value.slug,description:sanitizePlainText(String(value.description)),accent:value.accent,active:value.active};
  if(resource==="authors")return{name:sanitizePlainText(String(value.name)),slug:value.slug,role_title:sanitizePlainText(String(value.roleTitle)),bio:sanitizePlainText(String(value.bio)),profile_image_url:value.profileImageUrl||null,active:value.active};
  if(resource==="series")return{title:sanitizePlainText(String(value.title)),slug:value.slug,description:sanitizePlainText(String(value.description)),cover_image_url:value.coverImageUrl||null,image_alt:sanitizePlainText(String(value.imageAlt)),author_id:value.authorId||null,status:value.status,featured:value.featured};
  return{title:sanitizePlainText(String(value.title)),slug:value.slug,excerpt:sanitizePlainText(String(value.excerpt)),description:sanitizePlainText(String(value.description)),featured_image_url:value.featuredImageUrl||null,image_alt:sanitizePlainText(String(value.imageAlt)),starts_at:value.startsAt,ends_at:value.endsAt,timezone:sanitizePlainText(String(value.timezone)),venue:sanitizePlainText(String(value.venue)),address:sanitizePlainText(String(value.address))||null,city:sanitizePlainText(String(value.city)),country:sanitizePlainText(String(value.country)),format:value.format,registration_open:value.registrationOpen,registration_deadline:value.registrationDeadline||null,capacity:Number(value.capacity)>0?value.capacity:null,contact_email:value.contactEmail||null,status:value.status,featured:value.featured};
}

function resourceFrom(value:string):Resource|null{return value in schemas?value as Resource:null;}

async function save(request:Request,context:RouteContext<"/api/admin/resources/[resource]">,method:"POST"|"PATCH"){
  const user=await authorizeApi("editor");
  if(!user)return NextResponse.json({error:"You are not authorized to manage this collection."},{status:403});
  const resource=resourceFrom((await context.params).resource);
  if(!resource)return NextResponse.json({error:"Unknown content collection."},{status:404});
  const parsed=schemas[resource].safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message??"Check the form values."},{status:400});
  const values=parsed.data as unknown as Record<string,unknown>;
  const id=typeof values.id==="string"?values.id:null;
  if(method==="PATCH"&&!id)return NextResponse.json({error:"A record id is required."},{status:400});
  const supabase=createSupabaseAdminClient();
  if(!supabase)return NextResponse.json({error:"Supabase administration is not configured."},{status:503});
  const row=dbRow(resource,values) as never;
  const query=method==="POST"?supabase.from(tables[resource]).insert(row):supabase.from(tables[resource]).update(row).eq("id",id!);
  const{data,error}=await query.select("id").single();
  if(error?.code==="23505")return NextResponse.json({error:"That name or URL slug is already in use."},{status:409});
  if(error)return NextResponse.json({error:"The record could not be saved."},{status:500});
  return NextResponse.json({id:data.id},{status:method==="POST"?201:200});
}

export async function POST(request:Request,context:RouteContext<"/api/admin/resources/[resource]">){return save(request,context,"POST");}
export async function PATCH(request:Request,context:RouteContext<"/api/admin/resources/[resource]">){return save(request,context,"PATCH");}
export async function DELETE(request:Request,context:RouteContext<"/api/admin/resources/[resource]">){
  const user=await authorizeApi("editor");if(!user)return NextResponse.json({error:"You are not authorized to delete this record."},{status:403});
  const resource=resourceFrom((await context.params).resource);if(!resource)return NextResponse.json({error:"Unknown content collection."},{status:404});
  const id=new URL(request.url).searchParams.get("id");if(!id||!z.string().uuid().safeParse(id).success)return NextResponse.json({error:"A valid record id is required."},{status:400});
  const supabase=createSupabaseAdminClient();if(!supabase)return NextResponse.json({error:"Supabase administration is not configured."},{status:503});
  const{error}=await supabase.from(tables[resource]).delete().eq("id",id);
  if(error?.code==="23503")return NextResponse.json({error:"This record is still used by published content and cannot be deleted."},{status:409});
  return error?NextResponse.json({error:"The record could not be deleted."},{status:500}):new NextResponse(null,{status:204});
}
