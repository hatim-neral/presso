import type { ReactNode, Ref } from 'react'
import {
  BOTTLE_ML,
  DRINKS_PER_BOTTLE,
  JIGGER_PRICE,
  JIGGER_SIDES_ML,
  PACKS,
  SHELF_LIFE,
  TRIPLE_SAVING,
  perBottle,
  perDrinkCeiling,
  rupees,
  subPrice,
} from '../shop/catalog'
import { Note } from './Hand'
import { DrinkGlass } from './DrinkGlass'
import { CafeMaths } from '../home/CafeMaths'
import { DRINKS } from '../home/drinks'

/**
 * The site's big sections, shared by the pages that show them:
 * home (packs), product (bottle, how it works, maths, packs), about (story) and recipes (the glasses).
 */

const B = import.meta.env.BASE_URL
const [SMALL, BIG] = JIGGER_SIDES_ML

/** the box's roast scale: filled, half and empty beans out of five */
function RoastScale({ level }: { level: number }) {
  return (
    <span className="roast" role="img" aria-label={`Roast ${level} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={level >= i + 1 ? 'full' : level > i ? 'half' : ''} />
      ))}
    </span>
  )
}

/** a buy button with a line of reason beside it */
export function BuyLine({ href = `${B}checkout/`, label = 'Get a bottle', children }: { href?: string; label?: string; children: ReactNode }) {
  return (
    <div className="buy-line">
      <a className="btn btn-red" href={href}>
        {label}
      </a>
      <p>{children}</p>
    </div>
  )
}

/** the bottle: a photo, a price you can't miss, and the label read out as a spec sheet */
export function Bottle({ ref }: { ref?: Ref<HTMLElement> }) {
  return (
    <section ref={ref} id="bottle" className="bottle" aria-label="The bottle">
      <figure className="bottle-shot">
        <img
          src={`${B}img/packshot-1400.webp`}
          srcSet={`${B}img/packshot-800.webp 800w, ${B}img/packshot-1400.webp 1400w`}
          sizes="(max-width: 760px) 92vw, 42vw"
          alt="A 300 ml clear glass bottle of PRESSO espresso concentrate with a gold cap and a brown topographic label"
          width={1400}
          height={2193}
        />
      </figure>

      <div className="bottle-info">
        <p className="bottle-price">
          <span className="display">{rupees(PACKS.single.price)}</span>
          <span>
            a bottle of {BOTTLE_ML}&nbsp;ml.
            <br />
            {DRINKS_PER_BOTTLE} drinks, about a month of one a day.
          </span>
        </p>

        <dl className="spec">
          <div>
            <dt>Coffee</dt>
            <dd>100% Arabica, from the hills of Chikmagalur</dd>
          </div>
          <div>
            <dt>Roast</dt>
            <dd>
              Medium&ndash;dark <RoastScale level={3.5} />
            </dd>
          </div>
          <div>
            <dt>Tastes of</dt>
            <dd>Nuts, caramel, milk chocolate</dd>
          </div>
          <div>
            <dt>Keeps</dt>
            <dd>
              {SHELF_LIFE.sealed} sealed, {SHELF_LIFE.opened} in the fridge once opened
            </dd>
          </div>
          <div>
            <dt>Jigger</dt>
            <dd>
              Steel, {SMALL}&nbsp;ml one side and {BIG}&nbsp;ml the other. Free with your first order, {rupees(JIGGER_PRICE)} after.
            </dd>
          </div>
        </dl>

        <div className="bottle-buy">
          <a className="btn btn-red" href={`${B}checkout/?pack=single`}>
            Get a bottle
          </a>
          <a className="btn btn-line" href={`${B}checkout/?pack=triple`}>
            Three for {rupees(PACKS.triple.price)}
          </a>
        </div>
        <p className="bottle-small">
          Or <a href={`${B}checkout/?pack=single&plan=monthly`}>one every month</a> for {rupees(subPrice('single'))}, pause any time.
        </p>
      </div>
    </section>
  )
}

/** how it works: three words, as big as the page allows */
export function HowItWorks() {
  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <h2 id="how-title" className="section-title">
        How it works
      </h2>
      <div className="how-grid">
        <ol className="how-steps">
          <li>
            <span className="how-word">Shake.</span>
            <p>It settles while it sits in the fridge, so give it a few shakes first.</p>
          </li>
          <li>
            <span className="how-word">Pour.</span>
            <p>
              {SMALL}&nbsp;ml into a glass with the jigger. Flip it for {BIG}&nbsp;ml on a deadline day.
            </p>
          </li>
          <li>
            <span className="how-word">Top up.</span>
            <p>Cold milk, hot water, tonic or just ice. No machine, nothing to wash.</p>
          </li>
        </ol>
        <figure className="how-shot">
          <img
            src={`${B}img/pour-1400.webp`}
            srcSet={`${B}img/pour-800.webp 800w, ${B}img/pour-1400.webp 1400w`}
            sizes="(max-width: 760px) 100vw, 44vw"
            alt="PRESSO being poured from the bottle into a steel jigger etched with the PRESSO mark, above a glass of iced milk"
            width={1400}
            height={1556}
            loading="lazy"
          />
        </figure>
      </div>
    </section>
  )
}

/** the problem, as a bill */
export function Maths() {
  return (
    <section className="maths" aria-labelledby="maths-title">
      <div className="maths-text">
        <h2 id="maths-title">In college, our cold coffee habit cost more than our mess bill.</h2>
        <p>
          The machine wanted counter space and a YouTube degree. Instant tasted like instant. The café two kilometres away tasted
          great and charged like it. So we made the thing we wanted.
        </p>
        <p>Put in your own habit. The receipt does the rest.</p>
      </div>
      <CafeMaths />
    </section>
  )
}

/** our story, as a letter */
export function Story() {
  return (
    <section id="story" className="story" aria-label="Our story">
      <div className="story-inner">
        <div className="story-photos">
          <figure className="taped t1">
            <img
              src={`${B}img/hills-900.webp`}
              srcSet={`${B}img/hills-900.webp 900w, ${B}img/hills-1800.webp 1800w`}
              sizes="(max-width: 760px) 80vw, 30vw"
              alt="Forested hills of shade-grown coffee in Chikmagalur"
              width={900}
              height={673}
            />
          </figure>
          <figure className="taped t2">
            <img src={`${B}img/cherries-700.webp`} alt="Ripe red coffee cherries on a branch at a Chikmagalur estate" width={700} height={953} />
          </figure>
          <p className="photos-note">Chikmagalur. Not our photos: we were too busy talking to take any.</p>
        </div>

        <article className="letter">
          <h2>We went to Chikmagalur for a weekend. We came back with a company.</h2>
          <p>It was supposed to be a college trip. Three days in Chikmagalur, a homestay, one trek, far too much Maggi.</p>
          <p>
            On the second morning we wandered into a coffee estate and asked the owner one question: how do you roast these beans?
            He put the kettle on. We didn&rsquo;t leave until it was dark.
          </p>
          <p>
            He walked us through the drying yards. He made us smell the beans at every stage of the roast. He brewed the same coffee
            five different ways just to prove a point: most of what makes coffee good happens long before it reaches your cup.
          </p>
          <blockquote className="letter-pull">
            <p>Coffee in India started in these hills, with seven beans smuggled in from Yemen.</p>
            <footer>What the owner told us, somewhere around the third cup</footer>
          </blockquote>
          <p>
            On the bus back we couldn&rsquo;t stop talking about it. Back at college, all we had was a jar of instant and a café we
            couldn&rsquo;t afford every day. Good coffee at home seemed to need a machine, a barista course or a lot of money.
          </p>
          <p>
            So we started brewing. Plenty of bad batches later, we had a concentrate that tasted like that day on the estate: nutty,
            a little caramel, smooth enough for just milk and ice. We put it in a glass bottle, made a jigger so nobody has to guess,
            and called it PRESSO.
          </p>
          <p>That&rsquo;s the story so far. The next part has you in it.</p>
          <div className="sign">
            <Note tilt={-4} className="sign-names">
              Hatim &amp; Alanwar
            </Note>
            <p>Hatim Neral and Alanwar Telia, the two people behind PRESSO</p>
          </div>
        </article>
      </div>
      <p className="credit">
        Photos:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Shade_coffee_plantation_landscape_Chikmagalur.jpg" rel="noopener">
          Anand Osuri
        </a>{' '}
        (<a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license noopener">CC BY-SA 4.0</a>),{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Chikmagalur_Coffee_Estate_(8322311510).jpg" rel="noopener">
          Ashwin Kumar
        </a>{' '}
        (<a href="https://creativecommons.org/licenses/by-sa/2.0/" rel="license noopener">CC BY-SA 2.0</a>), via Wikimedia
        Commons.
      </p>
    </section>
  )
}

/** every drink we make, each drawn in its glass to scale */
export function Glasses() {
  return (
    <section id="drinks" className="glasses" aria-labelledby="drinks-title">
      <h2 id="drinks-title" className="visually-hidden">
        Every drink
      </h2>
      <ul className="glasses-list">
        {DRINKS.map((d) => (
          <li key={d.id} className="glasses-item">
            <DrinkGlass drink={d} />
            <h3>{d.name}</h3>
            <p className="glasses-dose">{d.ml}&nbsp;ml PRESSO</p>
            <p className="glasses-recipe">{d.recipe}</p>
            {d.who && (
              <Note className="glasses-who" tilt={-3}>
                {d.who}
              </Note>
            )}
          </li>
        ))}
      </ul>
      <div className="buy-line glasses-buy">
        <a className="btn btn-red" href={`${B}checkout/`}>
          Make your first one
        </a>
        <p>Under {rupees(perDrinkCeiling('single'))} a drink, whichever one you pick.</p>
      </div>
    </section>
  )
}

/** the priced packs on the splash shot: the last stop before checkout */
export function Packs() {
  return (
    <section id="order" className="closer" aria-labelledby="order-title">
      <div className="closer-text">
        <h2 id="order-title">Get yours.</h2>
        <p>
          {BOTTLE_ML}&nbsp;ml of 100% Arabica espresso concentrate. {DRINKS_PER_BOTTLE} drinks, ready when you are.
        </p>
        <ul className="packs">
          <li>
            <span className="pack-name">{PACKS.single.name}</span>
            <span className="pack-price">{rupees(PACKS.single.price)}</span>
            <a className="btn btn-red" href={`${B}checkout/?pack=single`} aria-label={`Buy ${PACKS.single.name}`}>
              Buy
            </a>
          </li>
          <li>
            <span className="pack-name">
              {PACKS.triple.name}
              <small>
                {rupees(perBottle('triple'))} a bottle, save {rupees(TRIPLE_SAVING)}
              </small>
            </span>
            <span className="pack-price">{rupees(PACKS.triple.price)}</span>
            <a className="btn btn-red" href={`${B}checkout/?pack=triple`} aria-label={`Buy ${PACKS.triple.name}`}>
              Buy
            </a>
          </li>
          <li>
            <span className="pack-name">
              Every month
              <small>1 bottle, pause or cancel any time</small>
            </span>
            <span className="pack-price">{rupees(subPrice('single'))}</span>
            <a className="btn btn-line" href={`${B}checkout/?pack=single&plan=monthly`} aria-label="Subscribe to a bottle every month">
              Subscribe
            </a>
          </li>
        </ul>
        <p className="closer-small">The steel jigger comes free with your first order.</p>
      </div>
      <figure className="closer-shot">
        <img
          src={`${B}img/splash-1400.webp`}
          srcSet={`${B}img/splash-800.webp 800w, ${B}img/splash-1400.webp 1400w`}
          sizes="(max-width: 760px) 100vw, 50vw"
          alt="A PRESSO bottle tilted mid-air in front of a splash of espresso"
          width={1400}
          height={2352}
          loading="lazy"
        />
      </figure>
    </section>
  )
}
