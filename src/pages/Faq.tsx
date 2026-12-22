import type { ReactNode } from 'react'
import {
  BOTTLE_ML,
  DRINKS_PER_BOTTLE,
  INSTAGRAM,
  JIGGER_PRICE,
  JIGGER_SIDES_ML,
  PACKS,
  SHELF_LIFE,
  SUBSCRIBE_DISCOUNT,
  rupees,
} from '../shop/catalog'
import { PageHeader, Ph, SiteFooter } from '../site/Chrome'

const [SMALL, BIG] = JIGGER_SIDES_ML

const GROUPS: { title: string; items: { q: string; a: ReactNode }[] }[] = [
  {
    title: 'The coffee',
    items: [
      {
        q: 'What is PRESSO?',
        a: (
          <p>
            Espresso concentrate brewed from 100% Arabica beans grown in the hills of Chikmagalur and roasted medium&ndash;dark.
            You pour a little into a glass and top it up with milk, water, tonic or ice.
          </p>
        ),
      },
      {
        q: 'What does it taste like?',
        a: <p>Nutty, with caramel and milk chocolate. It&rsquo;s brewed from roasted beans, so it tastes like coffee, not instant.</p>,
      },
      {
        q: 'What’s in it?',
        a: (
          <p>
            <Ph>[Ingredients, exactly as on the label]</Ph>
          </p>
        ),
      },
      {
        q: 'Is it sweetened?',
        a: (
          <p>
            <Ph>[Yes or no. If yes, what with and how much per 10 ml]</Ph>
          </p>
        ),
      },
      {
        q: 'How much caffeine is in a drink?',
        a: (
          <p>
            About <Ph>[X] mg</Ph> in {SMALL}&nbsp;ml, and twice that in {BIG}&nbsp;ml.
          </p>
        ),
      },
    ],
  },
  {
    title: 'Making a drink',
    items: [
      {
        q: 'How much do I use?',
        a: (
          <p>
            {SMALL}&nbsp;ml for a regular cup, {BIG}&nbsp;ml if you like it strong. The PRESSO jigger has a {SMALL}&nbsp;ml side and
            a {BIG}&nbsp;ml side, so you don&rsquo;t have to guess.
          </p>
        ),
      },
      {
        q: 'How many drinks are in a bottle?',
        a: (
          <p>
            {DRINKS_PER_BOTTLE} from a {BOTTLE_ML}&nbsp;ml bottle, depending on how strong you make them.
          </p>
        ),
      },
      {
        q: 'Can I make it hot?',
        a: <p>Yes. Pour it into hot water for an Americano, or hot milk for a latte.</p>,
      },
      {
        q: 'Do I need to shake it?',
        a: <p>Yes, give the bottle a shake before you pour.</p>,
      },
    ],
  },
  {
    title: 'Storing it',
    items: [
      {
        q: 'How long does it keep?',
        a: (
          <p>
            {SHELF_LIFE.sealed} while the seal is unbroken. Once you open it, finish it within {SHELF_LIFE.opened}. The
            best-before date is printed on the bottle.
          </p>
        ),
      },
      {
        q: 'Does it go in the fridge?',
        a: (
          <p>
            <Ph>[Where to keep it before and after opening]</Ph>
          </p>
        ),
      },
    ],
  },
  {
    title: 'Orders and delivery',
    items: [
      {
        q: 'How much does it cost?',
        a: (
          <p>
            {rupees(PACKS.single.price)} for one bottle and {rupees(PACKS.triple.price)} for three. Prices include all taxes.
          </p>
        ),
      },
      {
        q: 'Can I subscribe?',
        a: (
          <p>
            Yes. Choose &ldquo;Subscribe and save&rdquo; at checkout and we&rsquo;ll send your bottles every 2 weeks, every month
            or every 2 months, for {Math.round(SUBSCRIBE_DISCOUNT * 100)}% less than a one-off order. You can pause, skip or
            cancel any time before your next delivery ships.
          </p>
        ),
      },
      {
        q: 'How much is shipping?',
        a: <p>It depends on where we&rsquo;re delivering. Checkout shows the cost as soon as you choose your state, before you pay.</p>,
      },
      {
        q: 'Does the jigger come with my order?',
        a: (
          <p>
            Your first order comes with one in the box. You can add an extra jigger to any order for {rupees(JIGGER_PRICE)}.
          </p>
        ),
      },
      {
        q: 'Where do you deliver?',
        a: (
          <p>
            <Ph>[All of India, or a list of cities or PIN codes]</Ph>
          </p>
        ),
      },
      {
        q: 'How long does delivery take?',
        a: (
          <p>
            We send orders out within <Ph>[X]</Ph> working days, and they usually arrive <Ph>[X–Y]</Ph> days after that.
            You&rsquo;ll get a tracking link by SMS and email.
          </p>
        ),
      },
      {
        q: 'My bottle arrived broken. What now?',
        a: (
          <p>
            Send us a photo within <Ph>[48 hours]</Ph> of delivery and we&rsquo;ll replace it or refund you. The details are in
            our <a href={`${import.meta.env.BASE_URL}policies/#refunds`}>refund policy</a>.
          </p>
        ),
      },
      {
        q: 'How do I reach you?',
        a: (
          <p>
            Message us on Instagram at <a href={INSTAGRAM.url}>{INSTAGRAM.handle}</a> or email <Ph>[hello@yourdomain]</Ph>.
          </p>
        ),
      },
    ],
  },
]

export default function Faq() {
  return (
    <>
      <PageHeader />
      <main className="page faq">
        <h1>Questions</h1>
        {GROUPS.map((g) => (
          <section key={g.title} className="faq-group" aria-label={g.title}>
            <h2>{g.title}</h2>
            <div className="faq-items">
              {g.items.map((it) => (
                <details key={it.q}>
                  <summary>{it.q}</summary>
                  <div className="faq-answer">{it.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="page-cta">
          <p>Still wondering? Try a bottle.</p>
          <a className="btn btn-red" href={`${import.meta.env.BASE_URL}checkout/`}>
            Get a bottle
          </a>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
