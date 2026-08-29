import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const schemas={
  contacts:z.object({status:z.enum(["new","in_progress","resolved","spam"])}),
  subscribers:z.object({status:z.enum(["active","unsubscribed"])}),
  users:z.object({role:z.enum(["admin","editor","author","member"])}),
};
type Resource=keyof typeof schemas;
function resourceFrom(value:string):Resource|null{return value in schemas?value as Resource:null;}

export async function PATCH(request:Request,context:RouteContext<"/api/admin/operations/[resource]/[id]">){
  const{resource:resourceValue,id}=await context.params;const resource=resourceFrom(resourceValue);if(!resource)return NextResponse.json({error:"Unknown operation."},{status:404});
  const user=await authorizeApi(resource==="users"?"admin":"editor");if(!user)return NextResponse.json({error:"You are not authorized to make this change."},{status:403});
  const parsed=schemas[resource].safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"Invalid status value."},{status:400});
  const values=parsed.data as unknown as {status?:"spam"|"new"|"in_progress"|"resolved"|"active"|"unsubscribed";role?:"admin"|"editor"|"author"|"member"};
  const supabase=createSupabaseAdminClient();if(!supabase)return NextResponse.json({error:"Supabase administration is not configured."},{status:503});
  if(resource==="contacts"){
    const{error}=await supabase.from("contact_submissions").update({status:values.status!,updated_at:new Date().toISOString()}).eq("id",id);
    return error?NextResponse.json({error:"Contact status could not be updated."},{status:500}):NextResponse.json({success:true});
  }
  if(resource==="subscribers"){
    const status=values.status!;const{error}=await supabase.from("newsletter_subscribers").update({status,unsubscribed_at:status==="unsubscribed"?new Date().toISOString():null}).eq("id",id);
    return error?NextResponse.json({error:"Subscriber status could not be updated."},{status:500}):NextResponse.json({success:true});
  }
  const role=values.role!;
  const[{error:profileError},{error:authError}]=await Promise.all([
    supabase.from("profiles").upsert({id,role,updated_at:new Date().toISOString()},{onConflict:"id"}),
    supabase.auth.admin.updateUserById(id,{app_metadata:{role}}),
  ]);
  return profileError||authError?NextResponse.json({error:"The user role could not be updated."},{status:500}):NextResponse.json({success:true});
}
