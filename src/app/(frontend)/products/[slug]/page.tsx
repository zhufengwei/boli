import Link from "next/link";
import { notFound } from "next/navigation";
const products = [
 { slug: "classic-tumbler", name: "Classic Tumbler", type: "SINGLE-WALL GLASSWARE", image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=1200&q=85", summary: "A versatile everyday glass form." },
 { slug: "double-wall-cup", name: "Double-wall Cup", type: "DOUBLE-WALL GLASSWARE", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=85", summary: "A layered silhouette for contemporary serving." },
 { slug: "glass-pitcher", name: "Glass Pitcher", type: "PITCHERS & BOTTLES", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85", summary: "A clean profile for the table." }
];
export function generateStaticParams() { return products.map(p => ({ slug: p.slug })); }
export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
 const { slug } = await params; const product = products.find(p => p.slug === slug); if (!product) notFound();
 return <div className="page-shell product-detail"><div className="detail-image" style={{ backgroundImage: `url(${product.image})` }} /><div className="detail-copy"><p className="eyebrow">{product.type}</p><h1>{product.name}</h1><p>{product.summary}</p><h3>Specifications</h3><dl><div><dt>Material</dt><dd>To be confirmed</dd></div><div><dt>Capacity</dt><dd>To be confirmed</dd></div><div><dt>Customization</dt><dd>Discuss your requirements</dd></div><div><dt>MOQ</dt><dd>Confirmed on inquiry</dd></div></dl><p className="notice">Illustrative product entry. Final product data must be confirmed by the customer.</p><Link className="button button-dark" href={`/contact?product=${encodeURIComponent(product.name)}`}>Request information ↗</Link></div></div>;
}