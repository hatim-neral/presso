import { useId, useState, type FormEvent } from 'react'
import {
  FREQUENCIES,
  JIGGER_PRICE,
  JIGGER_SIDES_ML,
  PACKS,
  SUBSCRIBE_DISCOUNT,
  TRIPLE_SAVING,
  perBottle,
  rupees,
  shippingFor,
  subPrice,
  type FrequencyId,
  type PackId,
  type Plan,
} from '../shop/catalog'
import { PageHeader, SiteFooter } from '../site/Chrome'

const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]

type Fields = {
  name: string
  phone: string
  email: string
  line1: string
  line2: string
  city: string
  state: string
  pin: string
}

const EMPTY: Fields = { name: '', phone: '', email: '', line1: '', line2: '', city: '', state: '', pin: '' }

function validate(f: Fields): Partial<Record<keyof Fields, string>> {
  const e: Partial<Record<keyof Fields, string>> = {}
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')))
    e.phone = 'Enter a 10-digit mobile number.'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter an email address, like name@example.com.'
  if (!f.line1.trim()) e.line1 = 'Enter your house number and street.'
  if (!f.city.trim()) e.city = 'Enter your city.'
  if (!f.state) e.state = 'Choose your state.'
  if (!/^[1-9]\d{5}$/.test(f.pin.trim())) e.pin = 'Enter a 6-digit PIN code.'
  return e
}

function initialPack(): PackId {
  const p = new URLSearchParams(window.location.search).get('pack')
  // the 3-pack is the better deal, so it's chosen unless the link asked for one bottle
  return p === 'single' ? 'single' : 'triple'
}

function initialPlan(): Plan {
  return new URLSearchParams(window.location.search).get('plan') === 'monthly' ? 'monthly' : 'once'
}

const OFF = `${Math.round(SUBSCRIBE_DISCOUNT * 100)}%`

export default function Checkout() {
  const [pack, setPack] = useState<PackId>(initialPack)
  const [plan, setPlan] = useState<Plan>(initialPlan)
  const [freq, setFreq] = useState<FrequencyId>('1m')
  const [qty, setQty] = useState(1)
  const [addJigger, setAddJigger] = useState(false)
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({})
  const [submitted, setSubmitted] = useState(false)
  const id = useId()

  const bottles = PACKS[pack].bottles * qty
  const subscribed = plan === 'monthly'
  const unit = subscribed ? subPrice(pack) : PACKS[pack].price
  const subtotal = unit * qty
  const jiggerCost = addJigger ? JIGGER_PRICE : 0
  const shipping = shippingFor(fields.state)
  const total = subtotal + jiggerCost + (shipping?.price ?? 0)
  // what each later delivery costs: no jigger, same shipping
  const repeatTotal = subtotal + (shipping?.price ?? 0)
  const freqLabel = FREQUENCIES.find((f) => f.id === freq)!.short
  const saving = (pack === 'triple' ? TRIPLE_SAVING * qty : 0) + (subscribed ? (PACKS[pack].price - unit) * qty : 0)

  const set = (k: keyof Fields) => (ev: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: ev.target.value }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
    setSubmitted(false)
  }

  const onSubmit = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const e = validate(fields)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus()
      return
    }
    // Hook the payment provider in here (Razorpay, Cashfree, PayU…): create the order on your
    // server, open the provider's checkout with `total`, and show a confirmation page on success.
    if (import.meta.env.DEV) console.info('order', { pack, qty, plan, freq, addJigger, shipping, total, ...fields })
    setSubmitted(true)
  }

  const field = (k: keyof Fields, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={`field field-${k}`}>
      <label htmlFor={`${id}-${k}`}>{label}</label>
      <input
        id={`${id}-${k}`}
        name={k}
        value={fields[k]}
        onChange={set(k)}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `${id}-${k}-err` : undefined}
        {...props}
      />
      {errors[k] && (
        <p className="field-error" id={`${id}-${k}-err`}>
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <>
      <PageHeader hideBuy />
      <main className="checkout">
        <h1>Checkout</h1>

        <form id={`${id}-form`} className="checkout-grid" onSubmit={onSubmit} noValidate>
          <div className="checkout-steps">
            <fieldset className="block">
              <legend>Your order</legend>
              <div className="pack-options">
                {(Object.keys(PACKS) as PackId[]).map((p) => (
                  <label key={p} className={`pack-option${pack === p ? ' is-on' : ''}`}>
                    <input type="radio" name="pack" value={p} checked={pack === p} onChange={() => setPack(p)} />
                    <img src={`${import.meta.env.BASE_URL}img/packshot-800.webp`} alt="" width={800} height={1253} />
                    <span className="pack-option-text">
                      <strong>{PACKS[p].name}</strong>
                      {p === 'triple' ? (
                        <span>
                          Best value: {rupees(perBottle('triple'))} a bottle
                        </span>
                      ) : (
                        <span>300 ml</span>
                      )}
                    </span>
                    <span className="pack-option-price">
                      {subscribed && <s>{rupees(PACKS[p].price)}</s>}
                      {rupees(subscribed ? subPrice(p) : PACKS[p].price)}
                    </span>
                  </label>
                ))}
              </div>

              <div className="plan" role="radiogroup" aria-label="How often">
                <label className={`plan-option${!subscribed ? ' is-on' : ''}`}>
                  <input type="radio" name="plan" checked={!subscribed} onChange={() => setPlan('once')} />
                  <span>
                    <strong>Just this once</strong>
                  </span>
                </label>
                <label className={`plan-option${subscribed ? ' is-on' : ''}`}>
                  <input type="radio" name="plan" checked={subscribed} onChange={() => setPlan('monthly')} />
                  <span>
                    <strong>Subscribe and save {OFF}</strong>
                    <small>Delivered on repeat. Pause or cancel any time.</small>
                  </span>
                </label>
                {subscribed && (
                  <div className="freq">
                    <label htmlFor={`${id}-freq`}>Deliver</label>
                    <select id={`${id}-freq`} value={freq} onChange={(e) => setFreq(e.target.value as FrequencyId)}>
                      {FREQUENCIES.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <span className="freq-hint">One bottle lasts about a month at one drink a day.</span>
                  </div>
                )}
              </div>

              <div className="qty">
                <span id={`${id}-qty`}>Quantity</span>
                <div className="stepper" role="group" aria-labelledby={`${id}-qty`}>
                  <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="One fewer">
                    &minus;
                  </button>
                  <output aria-live="polite">{qty}</output>
                  <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} disabled={qty >= 10} aria-label="One more">
                    +
                  </button>
                </div>
              </div>
            </fieldset>

            <fieldset className="block">
              <legend>The jigger</legend>
              <p className="block-hint">
                Steel, with {JIGGER_SIDES_ML[0]}&nbsp;ml on one side and {JIGGER_SIDES_ML[1]}&nbsp;ml on the other. Your first order
                comes with one in the box.{subscribed ? ' An extra one added here comes with your first delivery only.' : ''}
              </p>
              <label className="addon">
                <input type="checkbox" checked={addJigger} onChange={(e) => setAddJigger(e.target.checked)} />
                <span>Add a jigger</span>
                <span className="addon-price">{rupees(JIGGER_PRICE)}</span>
              </label>
            </fieldset>

            <fieldset className="block">
              <legend>Contact</legend>
              <div className="fields">
                {field('name', 'Full name', { autoComplete: 'name' })}
                {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel-national', inputMode: 'numeric', placeholder: '98765 43210' })}
                {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
              </div>
              <p className="block-hint">We send order and delivery updates here.</p>
            </fieldset>

            <fieldset className="block">
              <legend>Delivery address</legend>
              <div className="fields">
                {field('line1', 'House number and street', { autoComplete: 'address-line1' })}
                {field('line2', 'Area or landmark (optional)', { autoComplete: 'address-line2' })}
                {field('city', 'City', { autoComplete: 'address-level2' })}
                <div className="field field-state">
                  <label htmlFor={`${id}-state`}>State</label>
                  <select
                    id={`${id}-state`}
                    name="state"
                    value={fields.state}
                    onChange={set('state')}
                    autoComplete="address-level1"
                    aria-invalid={errors.state ? true : undefined}
                    aria-describedby={errors.state ? `${id}-state-err` : undefined}
                  >
                    <option value="">Choose…</option>
                    {STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="field-error" id={`${id}-state-err`}>
                      {errors.state}
                    </p>
                  )}
                </div>
                {field('pin', 'PIN code', { autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 6 })}
              </div>
            </fieldset>
          </div>

          <aside className="summary" aria-labelledby={`${id}-summary`}>
            <h2 id={`${id}-summary`}>Summary</h2>
            <dl>
              <div>
                <dt>
                  {PACKS[pack].name} &times; {qty}
                  <small>
                    {bottles} {bottles === 1 ? 'bottle' : 'bottles'}, 300 ml each{subscribed ? `, ${freqLabel}` : ''}
                  </small>
                </dt>
                <dd>{rupees(subtotal)}</dd>
              </div>
              {addJigger && (
                <div>
                  <dt>PRESSO jigger</dt>
                  <dd>{rupees(JIGGER_PRICE)}</dd>
                </div>
              )}
              <div>
                <dt>
                  Shipping
                  {shipping && <small>{shipping.label}</small>}
                </dt>
                <dd>{shipping ? rupees(shipping.price) : <span className="summary-pending">Choose your state</span>}</dd>
              </div>
              <div className="summary-total">
                <dt>{subscribed ? 'Today' : 'Total'}</dt>
                <dd>
                  {rupees(total)}
                  {!shipping && <small>+ shipping</small>}
                </dd>
              </div>
            </dl>
            {subscribed && (
              <p className="summary-repeat">
                Then {rupees(repeatTotal)}
                {!shipping && ' + shipping'} {freqLabel}. Pause or cancel any time.
              </p>
            )}
            {saving > 0 && <p className="summary-saving">You save {rupees(saving)} on this order.</p>}
            <p className="summary-tax">Prices include all taxes.</p>
            <button type="submit" className="btn btn-red pay">
              {subscribed ? (shipping ? `Subscribe, ${rupees(total)} today` : 'Subscribe') : shipping ? `Pay ${rupees(total)}` : 'Pay'}
            </button>
            {submitted && (
              <p className="pay-note" role="status">
                Payments aren&rsquo;t connected yet, so this order wasn&rsquo;t placed. Once a payment provider is set up, this button
                opens its payment window.
              </p>
            )}
            <p className="summary-links">
              <a href={`${import.meta.env.BASE_URL}policies/#shipping`}>Shipping</a> and <a href={`${import.meta.env.BASE_URL}policies/#refunds`}>refund</a> policies.
            </p>
          </aside>
        </form>
      </main>
      {/* phones: the total and pay button stay in reach while filling in the form */}
      <div className="pay-bar">
        <p>
          <span>Total</span>
          <strong>{rupees(total)}</strong>
          {!shipping && <small>+ shipping</small>}
        </p>
        <button type="submit" form={`${id}-form`} className="btn btn-red">
          {subscribed ? 'Subscribe' : shipping ? 'Pay now' : 'Pay'}
        </button>
      </div>
      <SiteFooter />
    </>
  )
}
