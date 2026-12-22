import { INSTAGRAM } from '../shop/catalog'
import { PageHeader, SiteFooter } from '../site/Chrome'
import { Story } from '../site/sections'

const B = import.meta.env.BASE_URL

/** who we are: the letter from the trip, and where to find us */
export default function About() {
  return (
    <>
      <PageHeader current="about" />
      <main>
        <Story h="h1" />
        <section className="next-step" aria-label="What next">
          <p>Taste what the estate owner showed us.</p>
          <div className="next-step-actions">
            <a className="btn btn-red" href={`${B}checkout/`}>
              Get a bottle
            </a>
            <a className="btn btn-quiet" href={INSTAGRAM.url} target="_blank" rel="noopener">
              Say hi on Instagram
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
