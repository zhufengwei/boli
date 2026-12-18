import { InquiryForm } from "@/components/InquiryForm";
export default async function ContactPage({ searchParams }: { searchParams: Promise<{product?:string}> }) {
 const params = await searchParams;
 return <div className="page-shell contact-page"><div><p className="eyebrow">LET'S TALK</p><h1>Tell us what<br /><em>you have in mind.</em></h1><p className="lead">Share a few details about your project. Our team can follow up to clarify product specifications and next steps.</p><p className="contact-note">Product details, MOQ and project feasibility are confirmed individually.</p></div><InquiryForm initialProduct={params.product || ""} /></div>;
}