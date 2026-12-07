import { Link } from 'react-router-dom';
import { ArrowRight, Check, Factory, FlaskConical, HeartPulse, ShieldCheck, Wheat } from 'lucide-react';
import './QualityPage.css';

const benefits = ['Premium Quality Products', 'Advanced Processing', 'Strict Quality Control', '100% Customer Satisfaction'];

const highlights = [
  { title: 'FSSAI Compliant', icon: ShieldCheck },
  { title: 'Modern Manufacturing Unit', icon: Factory },
  { title: 'Quality Testing', icon: FlaskConical },
  { title: 'Healthy Choice', icon: HeartPulse }
];

const processes = [
  {
    title: 'Automated Sortex & Milling',
    description: 'Zero-touch automated cleaning, grading, and grinding help preserve the grain’s natural aroma and nutrition.',
    image: '/images/processing.jpg',
    imageAlt: 'Grain moving through a modern food processing line',
    icon: Wheat
  },
  {
    title: 'In-House Quality Lab',
    description: 'Every batch is tested for moisture, purity, and nutritional value before packaging.',
    image: '/images/quality-check.jpg',
    imageAlt: 'Lab technician examining a grain sample',
    icon: FlaskConical
  }
];

export default function QualityPage() {
  return (
    <div className="quality-page">
      <section className="quality-hero" aria-labelledby="quality-title">
        <div className="quality-hero-inner">
          <div className="quality-hero-copy">
            <h1 id="quality-title">Quality &amp; <span>Manufacturing</span></h1>
            <p>FSSAI Compliant <span>•</span> Modern Processing <span>•</span> Strict Lab Testing</p>
            <p className="quality-tagline">Pure Goodness… Always!</p>
            <Link className="btn-enquiry quality-products-link" to="/products">Explore Our Products <ArrowRight size={19} /></Link>
          </div>
          <div className="quality-seal">Pure &amp;<br />Trusted</div>
        </div>
      </section>

      <div className="quality-content">
        <section className="quality-overview" aria-labelledby="quality-benefits">
          <div className="quality-benefits">
            <h2 id="quality-benefits">Why Choose <span>Shri Kamal?</span></h2>
            <ul>
              {benefits.map((benefit) => <li key={benefit}><Check size={13} aria-hidden="true" /> {benefit}</li>)}
            </ul>
          </div>
          <ul className="quality-highlights">
            {highlights.map(({ title, icon: Icon }) => (
              <li key={title}><Icon size={40} strokeWidth={2.25} aria-hidden="true" /><span>{title}</span></li>
            ))}
          </ul>
        </section>

        <section className="quality-processes" aria-label="Manufacturing and lab testing">
          {processes.map(({ title, description, image, imageAlt, icon: Icon }) => (
            <article className="quality-process" key={title}>
              <div className="quality-process-detail">
                <div className="quality-process-icon"><Icon size={28} aria-hidden="true" /></div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
              <img src={image} alt={imageAlt} loading="lazy" />
            </article>
          ))}
        </section>
      </div>
    </div>
  );
}
