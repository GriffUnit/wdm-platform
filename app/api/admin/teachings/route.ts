import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth";
import { createTeaching } from "@/lib/admin-teachings";
import { teachingSchema } from "@/lib/validation";
export async function POST(request:Request){const user=await authorizeApi("author");if(!user)return NextResponse.json({error:"You are not authorized to create teachings."},{status:403});const parsed=teachingSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:parsed.error.issues[0]?.message??"Check the teaching fields."},{status:400});try{const data=await createTeaching(parsed.data,user);return NextResponse.json(data,{status:201});}catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Teaching could not be created."},{status:500});}}
