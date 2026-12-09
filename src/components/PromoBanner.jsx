import { ArrowUpRight, BadgePercent, Sparkles } from 'lucide-react'

export default function PromoBanner() {
  return (
    <section className="promo-banner">
      <div className="promo-stamp"><BadgePercent size={27} /></div>
      <div className="promo-copy"><span>THE LITTLE THINGS, A LITTLE FASTER</span><h2>Fresh picks. <em>Crazy quick</em> delivery.</h2></div>
      <div className="promo-offer"><Sparkles size={15} /><span>Free delivery on orders over <b>₹299</b></span></div>
      <a className="promo-link" href="#products" aria-label="Explore products"><ArrowUpRight size={21} /></a>
      <div className="promo-decoration" aria-hidden="true">FRESH<br />& FAST</div>
    </section>
  )
}
