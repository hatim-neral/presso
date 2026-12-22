import type { ReactNode, Ref } from 'react'
import {
  BOTTLE_ML,
  DRINKS_PER_BOTTLE,
  JIGGER_SIDES_ML,
  PACKS,
  SHELF_LIFE,
  TRIPLE_SAVING,
  perBottle,
  perDrinkCeiling,
  rupees,
  subPrice,
} from '../shop/catalog'
import { Arrow, Note } from './Hand'
import { CafeMaths } from '../home/CafeMaths'
import { DRINKS, type Drink } from '../home/drinks'

/**
 * The site's big sections, shared by the pages that show them:
 * home (packs), product (bottle, how it works, maths, packs), about (story) and recipes (drink list).
 * `h` sets the heading level, so a section can open a page as its h1.
 */

const B = import.meta.env.BASE_URL
const [SMALL, BIG] = JIGGER_SIDES_ML

type H = 'h1' | 'h2'

export function Jiggers({ n }: { n: number }) {
  return (
    <span className="dots" role="img" aria-label={`${n * SMALL} ml`}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  )
}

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

/** a buy button with a different nudge each time it appears */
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

/** the problem, as a bill */
export function Maths({ h: Hd = 'h2' }: { h?: H }) {
  return (
    <section className="maths" aria-labelledby="maths-title">
      <div className="maths-text">
        <Hd id="maths-title">In college, our cold coffee habit cost more than our mess bill.</Hd>
        <p>
          The machine wanted counter space and a YouTube degree. Instant tasted like instant. The café two kilometres away tasted
          great and charged like it.
        </p>
        <p>So we made the thing we wanted: real espresso, already brewed, in a bottle you pour from.</p>
        <BuyLine>Try your own numbers on the receipt. Then try a bottle.</BuyLine>
      </div>

      <CafeMaths />
    </section>
  )
}

/** how it works, scribbled on the photo */
export function HowItWorks({ h: Hd = 'h2' }: { h?: H }) {
  return (
    <section id="how" className="how" aria-labelledby="how-title">
      <figure className="how-shot">
        <img
          src={`${B}img/pour-1400.webp`}
          srcSet={`${B}img/pour-800.webp 800w, ${B}img/pour-1400.webp 1400w`}
          sizes="(max-width: 760px) 100vw, 58vw"
          alt="PRESSO being poured from the bottle into a steel jigger etched with the PRESSO mark, above a glass of iced milk"
          width={1400}
          height={1556}
          loading="lazy"
        />
        <div className="scribble s-jigger">
          <Note tilt={-4}>
            {SMALL}&nbsp;ml side: a normal cup
            <br />
            flip it, {BIG}&nbsp;ml: deadline days
          </Note>
          <Arrow />
        </div>
        <div className="scribble s-glass">
          <Arrow flip />
          <Note tilt={3}>milk + ice. that&rsquo;s the recipe.</Note>
        </div>
        <div className="scribble s-cap">
          <Note tilt={-2}>no machine. nothing to wash.</Note>
        </div>
      </figure>

      <div className="how-text">
        <Hd id="how-title">The whole manual fits in three lines.</Hd>
        <ol className="steps">
          <li>
            <span className="step-word">Shake</span>
            <p>the bottle.</p>
          </li>
          <li>
            <span className="step-word">Pour</span>
            <p>
              {SMALL}&nbsp;ml into a glass, or {BIG}&nbsp;ml if you like it strong.
            </p>
          </li>
          <li>
            <span className="step-word">Top up</span>
            <p>with cold milk, hot water, tonic or just ice.</p>
          </li>
        </ol>
        <BuyLine>
          {rupees(PACKS.single.price)} a bottle. That&rsquo;s {DRINKS_PER_BOTTLE} drinks, so about a month of one a day. Or{' '}
          <a href={`${B}checkout/?pack=single&plan=monthly`}>get one every month</a> for {rupees(subPrice('single'))}.
        </BuyLine>
      </div>
    </section>
  )
}

/** our story, as a letter */
export function Story({ h: Hd = 'h2' }: { h?: H }) {
  return (
    <section id="story" className="story" aria-labelledby="story-title">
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
            <img
              src={`${B}img/cherries-700.webp`}
              alt="Ripe red coffee cherries on a branch at a Chikmagalur estate"
              width={700}
              height={953}
            />
          </figure>
          <Note className="photos-note" tilt={-3}>
            Chikmagalur. not our photos, we were too busy talking to take any.
          </Note>
        </div>

        <article className="letter">
          <Hd id="story-title">We went to Chikmagalur for a weekend. We came back with a company.</Hd>
          <p>It was supposed to be a college trip. Three days in Chikmagalur, a homestay, one trek, far too much Maggi.</p>
          <p>
            On the second morning we wandered into a coffee estate and asked the owner one question: how do you roast these beans?
            He put the kettle on. We didn&rsquo;t leave until it was dark.
          </p>
          <p>
            He walked us through the drying yards. He made us smell the beans at every stage of the roast. He brewed the same coffee
            five different ways just to prove a point: most of what makes coffee good happens long before it reaches your cup.
          </p>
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
          <Note className="letter-aside" tilt={2}>
            fun fact the owner told us: coffee in India started in these hills, with seven beans smuggled in from Yemen in the 1600s.
          </Note>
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

/** the bottle, read like its own label */
export function Bottle({ h: Hd = 'h2', ref }: { h?: H; ref?: Ref<HTMLElement> }) {
  return (
    <section ref={ref} id="bottle" className="bottle" aria-labelledby="bottle-title">
      <figure className="bottle-shot">
        <img
          src={`${B}img/packshot-1400.webp`}
          srcSet={`${B}img/packshot-800.webp 800w, ${B}img/packshot-1400.webp 1400w`}
          sizes="(max-width: 760px) 92vw, 40vw"
          alt="A 300 ml clear glass bottle of PRESSO espresso concentrate with a gold cap and a brown topographic label"
          width={1400}
          height={2193}
        />
        <a className="sticker" href={`${B}checkout/`} aria-label={`Buy a bottle for ${rupees(PACKS.single.price)}`}>
          <strong>{rupees(PACKS.single.price)}</strong>
          <span>{DRINKS_PER_BOTTLE} drinks</span>
        </a>
      </figure>

      <div className="bottle-text">
        <Hd id="bottle-title">One bottle, about a month of coffee.</Hd>

        <div className="label-card">
          <p className="label-title">
            100% Arabica Coffee
            <span>Espresso Concentrate</span>
          </p>
          <dl>
            <div>
              <dt>Roast</dt>
              <dd>
                Medium&ndash;dark <RoastScale level={3.5} />
              </dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>Nutty, caramel, milk chocolate</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>The hills of Chikmagalur, India</dd>
            </div>
            <div>
              <dt>Makes</dt>
              <dd>
                {DRINKS_PER_BOTTLE} drinks from {BOTTLE_ML}&nbsp;ml
              </dd>
            </div>
            <div>
              <dt>Keeps</dt>
              <dd>
                {SHELF_LIFE.sealed} sealed, {SHELF_LIFE.opened} once opened
              </dd>
            </div>
          </dl>
          <p className="label-foot">Pour it, Mix it, Sip it.</p>
          <Note className="label-note n-roast" tilt={-5}>
            dark enough for milk, not burnt
          </Note>
          <Note className="label-note n-notes" tilt={4}>
            we argued about &ldquo;caramel&rdquo; for a week
          </Note>
        </div>

        <p className="jigger-line">
          The steel jigger has a {SMALL}&nbsp;ml side and a {BIG}&nbsp;ml side, with our mark laser-etched in black. Your first one
          comes free.
        </p>
        <BuyLine href={`${B}checkout/?pack=triple`} label="Get three">
          Sharing with flatmates? Three bottles for {rupees(PACKS.triple.price)}, that&rsquo;s {rupees(perBottle('triple'))} each.
        </BuyLine>
      </div>
    </section>
  )
}

/** the drinks, as a café menu: the home page's picks, or every recipe */
export function DrinkList({ h: Hd = 'h2', drinks = DRINKS, title, lede }: { h?: H; drinks?: Drink[]; title: ReactNode; lede?: ReactNode }) {
  return (
    <section id="drinks" className="menu" aria-labelledby="drinks-title">
      <div className="menu-head">
        <div>
          <Hd id="drinks-title">{title}</Hd>
          {lede && <p className="menu-lede">{lede}</p>}
        </div>
        <p>
          Each dot is {SMALL}&nbsp;ml. <Jiggers n={1} />
        </p>
      </div>
      <ul className="menu-list">
        {drinks.map((d) => (
          <li key={d.id}>
            <span className="menu-name">
              {d.name}
              {d.who && (
                <Note as="span" className="menu-who" tilt={-3}>
                  {d.who}
                </Note>
              )}
            </span>
            <Jiggers n={d.ml / SMALL} />
            <span className="menu-recipe">{d.recipe}</span>
          </li>
        ))}
      </ul>
      <div className="buy-line buy-line-dark">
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
        <h2 id="order-title">
          <span>Pour it.</span> <span>Mix it.</span> <span>Sip it.</span>
        </h2>
        <p>
          {BOTTLE_ML}&nbsp;ml of 100% Arabica espresso concentrate. {DRINKS_PER_BOTTLE} drinks, ready when you are.
        </p>
        <ul className="packs">
          <li>
            <span className="pack-name">{PACKS.single.name}</span>
            <span className="pack-price">{rupees(PACKS.single.price)}</span>
            <a className="btn btn-cream" href={`${B}checkout/?pack=single`} aria-label={`Buy ${PACKS.single.name}`}>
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
            <a className="btn btn-cream" href={`${B}checkout/?pack=triple`} aria-label={`Buy ${PACKS.triple.name}`}>
              Buy
            </a>
          </li>
          <li className="pack-sub">
            <span className="pack-name">
              Every month
              <small>1 bottle, pause or cancel any time</small>
            </span>
            <span className="pack-price">{rupees(subPrice('single'))}</span>
            <a className="btn btn-cream" href={`${B}checkout/?pack=single&plan=monthly`} aria-label="Subscribe to a bottle every month">
              Subscribe
            </a>
          </li>
        </ul>
        <Note className="closer-note" tilt={-3}>
          the jigger&rsquo;s on us with your first order
        </Note>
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
