/**
 * Every drink on the site, in one list: the menu shows the ones marked `menu`,
 * and the "What's your coffee?" quiz picks from all of them.
 * `ml` is the PRESSO that goes in: 10 (the jigger's small side) or 20 (the big side).
 */
export type Temp = 'hot' | 'cold'
export type Milk = 'milk' | 'black'
export type Strength = 'mild' | 'strong'

/** what's in the glass, bottom to top, for the drawn glasses on the recipes page */
export type LayerKind = 'presso' | 'milk' | 'water' | 'tonic' | 'shaken' | 'foam' | 'scoop'
export type Layer = { kind: LayerKind; ml: number }
export type Vessel = 'tall' | 'cup' | 'small' | 'bowl'

export type Drink = {
  id: string
  vessel: Vessel
  layers: Layer[]
  ice?: boolean
  orange?: boolean
  name: string
  ml: 10 | 20
  recipe: string
  who?: string
  menu?: boolean
  /** the quiz answer that leads here */
  pick?: [Temp, Milk, Strength]
}

export const DRINKS: Drink[] = [
  { id: 'iced-latte', vessel: 'tall', ice: true, layers: [{ kind: 'milk', ml: 150 }, { kind: 'presso', ml: 10 }], name: 'Iced latte', ml: 10, recipe: '150 ml cold milk over ice', who: 'Hatim’s every day', menu: true, pick: ['cold', 'milk', 'mild'] },
  { id: 'americano', vessel: 'cup', layers: [{ kind: 'water', ml: 150 }, { kind: 'presso', ml: 10 }], name: 'Americano', ml: 10, recipe: '150 ml hot water', menu: true, pick: ['hot', 'black', 'mild'] },
  { id: 'tonic', vessel: 'tall', ice: true, orange: true, layers: [{ kind: 'tonic', ml: 120 }, { kind: 'presso', ml: 10 }], name: 'Espresso tonic', ml: 10, recipe: '120 ml tonic over ice, a twist of orange', who: 'Alanwar’s 4 pm', menu: true, pick: ['cold', 'black', 'mild'] },
  { id: 'shaken', vessel: 'tall', ice: true, layers: [{ kind: 'shaken', ml: 50 }, { kind: 'foam', ml: 20 }], name: 'Shaken espresso', ml: 20, recipe: 'Ice, a hard shake, a splash of milk', menu: true, pick: ['cold', 'milk', 'strong'] },
  { id: 'affogato', vessel: 'bowl', layers: [{ kind: 'scoop', ml: 70 }, { kind: 'presso', ml: 10 }], name: 'Affogato', ml: 10, recipe: 'Over one scoop of vanilla ice cream', who: 'guests always ask for this one', menu: true },
  { id: 'hot-latte', vessel: 'cup', layers: [{ kind: 'presso', ml: 10 }, { kind: 'milk', ml: 130 }, { kind: 'foam', ml: 20 }], name: 'Hot latte', ml: 10, recipe: '150 ml hot milk, frothed if you can be bothered', pick: ['hot', 'milk', 'mild'] },
  { id: 'cortado', vessel: 'small', layers: [{ kind: 'presso', ml: 20 }, { kind: 'milk', ml: 40 }], name: 'Cortado', ml: 20, recipe: 'An equal splash of hot milk, about 40 ml', pick: ['hot', 'milk', 'strong'] },
  { id: 'iced-black', vessel: 'tall', ice: true, layers: [{ kind: 'water', ml: 100 }, { kind: 'presso', ml: 20 }], name: 'Iced black', ml: 20, recipe: '100 ml cold water over lots of ice', pick: ['cold', 'black', 'strong'] },
  { id: 'long-black', vessel: 'cup', layers: [{ kind: 'water', ml: 100 }, { kind: 'presso', ml: 20 }], name: 'Long black', ml: 20, recipe: '100 ml hot water, PRESSO poured in last', pick: ['hot', 'black', 'strong'] },
]

export const drinkFor = (t: Temp, m: Milk, s: Strength) =>
  DRINKS.find((d) => d.pick && d.pick[0] === t && d.pick[1] === m && d.pick[2] === s)!
