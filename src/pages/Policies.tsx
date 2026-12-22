import { INSTAGRAM, SHELF_LIFE } from '../shop/catalog'
import { PageHeader, Ph, SiteFooter } from '../site/Chrome'

const SECTIONS = [
  { id: 'shipping', title: 'Shipping' },
  { id: 'refunds', title: 'Refunds and cancellations' },
  { id: 'privacy', title: 'Privacy' },
  { id: 'terms', title: 'Terms of sale' },
  { id: 'contact', title: 'Contact and grievances' },
]

const EMAIL = <Ph>[hello@yourdomain]</Ph>

export default function Policies() {
  return (
    <>
      <PageHeader />
      <main className="page policies">
        <h1>Policies</h1>
        <p className="sample-note">
          Sample text. Fill in everything <Ph>[highlighted]</Ph> and have it checked before launch.
        </p>
        <p className="updated">
          Last updated <Ph>[date]</Ph>
        </p>

        <nav className="toc" aria-label="On this page">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.title}
            </a>
          ))}
        </nav>

        <section id="shipping" className="policy">
          <h2>Shipping</h2>
          <p>
            We deliver to <Ph>[all serviceable PIN codes in India]</Ph>.
          </p>
          <ul>
            <li>
              Orders are packed and handed to our courier within <Ph>[X]</Ph> working days.
            </li>
            <li>
              Delivery usually takes <Ph>[X–Y]</Ph> working days after that, depending on where you are.
            </li>
            <li>
              Shipping is charged by delivery location: <Ph>[rates per zone or region]</Ph>. Checkout shows the exact cost
              before you pay.
            </li>
            <li>We send a tracking link by SMS and email once your order ships.</li>
          </ul>
          <p>
            If the courier can&rsquo;t deliver because the address or phone number was wrong, we&rsquo;ll get in touch to arrange
            it again. Re-shipping may cost <Ph>[₹X]</Ph>.
          </p>
        </section>

        <section id="refunds" className="policy">
          <h2>Refunds and cancellations</h2>
          <h3>Cancelling an order</h3>
          <p>You can cancel any time before your order ships, for a full refund. Email us with your order number.</p>
          <h3>Returns</h3>
          <p>
            PRESSO is a food product, so we can&rsquo;t take back bottles once they&rsquo;ve been delivered, unless something is
            wrong with them.
          </p>
          <h3>Broken, leaking or wrong items</h3>
          <p>
            Email us within <Ph>[48 hours]</Ph> of delivery with your order number and a photo of the bottle and the box. We&rsquo;ll
            send a replacement or refund you, whichever you prefer. You don&rsquo;t need to send anything back.
          </p>
          <h3>How refunds are paid</h3>
          <p>
            Refunds go back to the way you paid, within <Ph>[5–7]</Ph> working days of us approving them. Your bank may take a few
            more days to show it.
          </p>
        </section>

        <section id="privacy" className="policy">
          <h2>Privacy</h2>
          <p>
            This explains what we collect when you buy from PRESSO, why, and what you can ask us to do with it. We follow the
            Digital Personal Data Protection Act, 2023.
          </p>
          <h3>What we collect</h3>
          <ul>
            <li>Your name, mobile number, email and delivery address.</li>
            <li>What you ordered and when.</li>
            <li>
              Payment details go straight to our payment provider, <Ph>[Razorpay]</Ph>. We never see or store your card or UPI
              details.
            </li>
            <li>
              Basic site usage, such as pages visited, through <Ph>[analytics tool, or remove this line]</Ph>.
            </li>
          </ul>
          <h3>Why we use it</h3>
          <ul>
            <li>To deliver your order and send you updates about it.</li>
            <li>To answer you when you contact us.</li>
            <li>To send you news and offers, only if you&rsquo;ve said yes. You can stop them at any time.</li>
          </ul>
          <h3>Who we share it with</h3>
          <p>
            Only those who help us get your order to you: our payment provider and our courier <Ph>[courier name]</Ph>. We share
            it with authorities only when the law requires it. We never sell your data.
          </p>
          <h3>How long we keep it</h3>
          <p>
            Order records are kept for <Ph>[8 years]</Ph> for tax purposes. Everything else is deleted when you ask, or after{' '}
            <Ph>[X]</Ph> years of not ordering.
          </p>
          <h3>Your choices</h3>
          <p>You can ask to see, correct or delete the details we hold about you. Email us and we&rsquo;ll reply within 30 days.</p>
        </section>

        <section id="terms" className="policy">
          <h2>Terms of sale</h2>
          <ul>
            <li>
              PRESSO is sold by <Ph>[registered business name]</Ph>, <Ph>[registered address]</Ph>. GSTIN <Ph>[number]</Ph>. FSSAI
              licence no. <Ph>[number]</Ph>.
            </li>
            <li>Prices are in Indian rupees and include all taxes. The price you pay is the one shown at checkout.</li>
            <li>
              An order is confirmed when payment goes through. If we can&rsquo;t fulfil it, we cancel it and refund you in full.
            </li>
            <li>
              Subscriptions renew automatically at the frequency you chose, at the subscription price shown at checkout, plus
              shipping. You can pause, skip or cancel any time up to <Ph>[X days]</Ph> before your next delivery ships. We&rsquo;ll
              tell you at least <Ph>[X days]</Ph> before any price change.
            </li>
            <li>
              Keep PRESSO as directed on the label. Once opened, use it within {SHELF_LIFE.opened}. It contains caffeine.{' '}
              <Ph>[Any other advisory the label carries]</Ph>
            </li>
            <li>
              These terms are governed by the laws of India. Any dispute goes to the courts of <Ph>[city]</Ph>.
            </li>
          </ul>
        </section>

        <section id="contact" className="policy">
          <h2>Contact and grievances</h2>
          <p>
            For anything about an order, email {EMAIL} or message us on Instagram at{' '}
            <a href={INSTAGRAM.url}>{INSTAGRAM.handle}</a>.
          </p>
          <p>
            Grievance officer: <Ph>[name]</Ph>, {EMAIL}, <Ph>[phone]</Ph>. We acknowledge complaints within 48 hours and resolve
            them within <Ph>[30]</Ph> days.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
