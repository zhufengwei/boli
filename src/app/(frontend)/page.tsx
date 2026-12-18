import Link from "next/link";
import { ProductGrid } from "@/components/ProductGrid";

const collections = [
  { title: "Single-wall glassware", note: "Everyday forms, clean silhouettes", image: "https://images.unsplash.com/photo-1513558161293-cdaf765edfd4?auto=format&fit=crop&w=900&q=85" },
  { title: "Double-wall glassware", note: "A considered balance of form and function", image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85" },
  { title: "Pitchers & bottles", note: "Designed for serving and daily use", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85" },
];

export default function HomePage() {
  return <div>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">GLASSWARE · OEM / ODM</p>
        <h1>Glassware made<br /><em>for the moments</em><br />that matter.</h1>
        <p className="hero-desc">A focused glassware collection for brands, retailers and distributors. Tell us what you are building — we will help shape the right product.</p>
        <div className="actions"><Link className="button button-dark" href="/products">Explore products <span>↗</span></Link><Link className="text-link" href="/contact">Discuss a project <span>→</span></Link></div>
      </div>
      <div className="hero-image" role="img" aria-label="Elegant glassware on a warm neutral table"><div className="image-note">FORM / FUNCTION / DETAIL <span>01 — 03</span></div></div>
    </section>
    <section className="intro section-wrap">
      <div><p className="eyebrow">OUR APPROACH</p><h2>Good design starts<br />with <em>the details.</em></h2></div>
      <p className="intro-copy">From the first sketch to the final specification, every glassware project begins with understanding how the product will be used, presented and experienced.</p>
    </section>
    <section className="collection-section section-wrap">
      <div className="section-heading"><div><p className="eyebrow">THE COLLECTION</p><h2>Explore our <em>forms.</em></h2></div><Link className="text-link" href="/products">View all products →</Link></div>
      <div className="collection-grid">{collections.map((c, i) => <Link href="/products" className="collection-card" key={c.title}><div className={`collection-photo collection-photo-${i+1}`} /><div className="collection-meta"><div><h3>{c.title}</h3><p>{c.note}</p></div><span>↗</span></div></Link>)}</div>
    </section>
    <section className="capability-band"><div className="section-wrap capability-inner"><p className="eyebrow">BEYOND THE PRODUCT</p><h2>From idea to<br /><em>your own collection.</em></h2><p>OEM / ODM collaboration, specification alignment and project communication — built around your brief.</p><Link className="button button-light" href="/oem-odm">Explore capabilities <span>↗</span></Link></div></section>
    <section className="closing section-wrap"><p className="eyebrow">HAVE A PROJECT IN MIND?</p><h2>Let's make something<br /><em>worth keeping.</em></h2><Link className="button button-dark" href="/contact">Start a conversation <span>↗</span></Link></section>
  </div>;
}