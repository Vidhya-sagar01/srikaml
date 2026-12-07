import React from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../data/siteData';

export default function ProductsPage({ onSelectProduct, onOpenEnquiry }) {
  return (
    <div style={{ background: 'var(--cream-bg)', minHeight: '70vh' }}>
      <div style={{ background: 'linear-gradient(135deg, #A50F15, #7D090D)', color: '#fff', padding: '44px 20px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Merriweather, serif', fontSize: '34px', marginBottom: '8px' }}>Our Product Range</h1>
        <p style={{ color: '#FFE082', fontSize: '15px' }}>100% Pure, Hygienic &amp; Nutritious Food Staples</p>
      </div>

      <section className="products-section" style={{ border: 'none', padding: '46px 0' }}>
        <div className="container">
          <div className="products-grid">
            {PRODUCTS.map((product) => (
              <div className="product-card" key={product.name}>
                <div className="product-img-wrap">
                  <img src={product.image} alt={product.name} />
                </div>
                <div className="product-band">{product.name}</div>
                <div className="product-meta">
                  <p>{product.tagline}</p>
                  <p style={{ fontSize: '11px', color: '#1E5F20', fontWeight: 600 }}>Pack: {product.weight}</p>
                  <button className="view-details-link" onClick={() => onSelectProduct(product)}>
                    View Details <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '36px' }}>
            <button className="btn-maroon" onClick={onOpenEnquiry}>
              Bulk / Wholesale Enquiry <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
