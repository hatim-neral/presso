import { CoffeeQuiz } from '../home/CoffeeQuiz'
import { PageHeader, SiteFooter } from '../site/Chrome'
import { PourTitle } from '../site/PourTitle'
import { Glasses } from '../site/sections'

/** every drink, drawn to scale in its glass, then the three-tap quiz for anyone who can't pick */
export default function Recipes() {
  return (
    <>
      <PageHeader current="recipes" overlay />
      <main>
        <PourTitle title="Recipes" lede="One jigger of PRESSO, then whatever's in your fridge. Every glass is drawn to scale." />
        <Glasses />
        <CoffeeQuiz />
      </main>
      <SiteFooter />
    </>
  )
}
