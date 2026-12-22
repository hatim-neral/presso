import { useId, useState } from 'react'
import { CAFE_CUP, JIGGER_SIDES_ML, PACKS, perDrink, rupees } from '../shop/catalog'
import { Note } from '../site/Hand'

const WEEKS = 52

/** the café receipt, worked out for your own habit */
export function CafeMaths() {
  const id = useId()
  const [perWeek, setPerWeek] = useState(5)
  const [cup, setCup] = useState(CAFE_CUP)

  const cups = perWeek * WEEKS
  const cafe = cups * cup
  const presso = Math.round(cups * perDrink('single'))
  const back = Math.max(0, Math.floor((cafe - presso) / 100) * 100)

  return (
    <figure className="receipt" aria-labelledby={`${id}-head`}>
      <div className="receipt-paper">
        <p className="receipt-head" id={`${id}-head`}>
          Your year of coffee
        </p>

        <div className="receipt-inputs">
          <div className="receipt-input">
            <span id={`${id}-week`}>Café coffees a week</span>
            <div className="stepper" role="group" aria-labelledby={`${id}-week`}>
              <button type="button" onClick={() => setPerWeek((n) => Math.max(1, n - 1))} disabled={perWeek <= 1} aria-label="One fewer a week">
                &minus;
              </button>
              <output aria-live="polite">{perWeek}</output>
              <button type="button" onClick={() => setPerWeek((n) => Math.min(21, n + 1))} disabled={perWeek >= 21} aria-label="One more a week">
                +
              </button>
            </div>
          </div>
          <div className="receipt-input receipt-range">
            <label htmlFor={`${id}-cup`}>You pay a cup</label>
            <output htmlFor={`${id}-cup`}>{rupees(cup)}</output>
            <input
              id={`${id}-cup`}
              type="range"
              min={80}
              max={500}
              step={10}
              value={cup}
              onChange={(e) => setCup(Number(e.target.value))}
            />
          </div>
        </div>

        <dl>
          <div>
            <dt>
              Café coffee &times; {cups}
              <small>at {rupees(cup)} a cup</small>
            </dt>
            <dd>{rupees(cafe)}</dd>
          </div>
          <div className="receipt-us">
            <dt>
              PRESSO &times; {cups}
              <small>
                {JIGGER_SIDES_ML[0]}&nbsp;ml each, from {rupees(PACKS.single.price)} bottles
              </small>
            </dt>
            <dd>{rupees(presso)}</dd>
          </div>
          <div>
            <dt>Milk and ice</dt>
            <dd>your fridge</dd>
          </div>
        </dl>
      </div>
      <Note className="receipt-note" tilt={-6}>
        <span aria-live="polite">that&rsquo;s {rupees(back)} back a year.</span>
      </Note>
    </figure>
  )
}
