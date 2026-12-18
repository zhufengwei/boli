import { NextResponse } from "next/server";
import config from "@payload-config";
import { getPayload } from "payload";
export async function POST(request: Request) {
 try {
  const body = await request.json();
  if (!body.name || !body.email || !body.message) return NextResponse.json({error:"Missing required fields"}, {status:400});
  const payload = await getPayload({config});
  await payload.create({collection:"inquiries", data:{
   name:String(body.name).slice(0,160), company:String(body.company||"").slice(0,200),
   email:String(body.email).slice(0,254), country:String(body.country||"").slice(0,100),
   whatsapp:String(body.whatsapp||"").slice(0,80), product:String(body.product||"").slice(0,200),
   message:String(body.message).slice(0,5000), status:"new", sourcePage:"website"
  }});
  return NextResponse.json({ok:true});
 } catch { return NextResponse.json({error:"Unable to save inquiry"}, {status:500}); }
}