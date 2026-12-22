import { JIGGER_SIDES_ML } from '../shop/catalog'
import { CoffeeQuiz } from '../home/CoffeeQuiz'
import { PageHeader, SiteFooter } from '../site/Chrome'
import { DrinkList } from '../site/sections'

const [SMALL, BIG] = JIGGER_SIDES_ML

/** every drink we make with it, then the three-tap quiz for anyone who can't pick */
export default function Recipes() {
  return (
    <>
      <PageHeader current="recipes" />
      <main>
        <DrinkList
          h="h1"
          title="Recipes"
          lede={
            <>
              One jigger of PRESSO, then whatever&rsquo;s in the fridge. {SMALL}&nbsp;ml for a normal cup, {BIG}&nbsp;ml for a strong
              one.
            </>
          }
        />
        <CoffeeQuiz />
      </main>
      <SiteFooter />
    </>
  )
}
