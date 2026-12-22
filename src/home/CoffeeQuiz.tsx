import { useEffect, useId, useRef, useState } from 'react'
import { BOTTLE_ML, PACKS, perBottle, rupees, type PackId } from '../shop/catalog'
import { Note } from '../site/Hand'
import { drinkFor, type Milk, type Strength, type Temp } from './drinks'

type Answers = { temp?: Temp; milk?: Milk; strength?: Strength }

const STEPS = [
  {
    key: 'temp',
    question: 'Hot or cold?',
    options: [
      { value: 'cold', label: 'Cold', hint: 'ice, always' },
      { value: 'hot', label: 'Hot', hint: 'even in May' },
    ],
  },
  {
    key: 'milk',
    question: 'Milk or no milk?',
    options: [
      { value: 'milk', label: 'Milk', hint: 'smooth' },
      { value: 'black', label: 'No milk', hint: 'just coffee' },
    ],
  },
  {
    key: 'strength',
    question: 'Mild or strong?',
    options: [
      { value: 'mild', label: 'Mild', hint: 'a normal day' },
      { value: 'strong', label: 'Strong', hint: 'a deadline day' },
    ],
  },
] as const

/** "What's your coffee?": three taps, one drink, the right pack, then checkout */
export function CoffeeQuiz() {
  const id = useId()
  const [answers, setAnswers] = useState<Answers>({})
  const headingRef = useRef<HTMLHeadingElement>(null)
  const touched = useRef(false)

  const step = answers.temp === undefined ? 0 : answers.milk === undefined ? 1 : answers.strength === undefined ? 2 : 3
  const done = step === 3

  // move focus to the new question (or the result) after a tap, so keyboard and screen reader users follow along
  useEffect(() => {
    if (touched.current) headingRef.current?.focus()
  }, [step])

  const choose = (key: keyof Answers, value: string) => {
    touched.current = true
    setAnswers((a) => ({ ...a, [key]: value }))
  }
  const back = () => {
    touched.current = true
    setAnswers((a) => (a.strength ? { ...a, strength: undefined } : a.milk ? { ...a, milk: undefined } : {}))
  }
  const restart = () => {
    touched.current = true
    setAnswers({})
  }

  const drink = done ? drinkFor(answers.temp!, answers.milk!, answers.strength!) : null
  // strong drinks use the 20 ml side, so a bottle goes twice as fast: point them at the 3-pack
  const pack: PackId = drink?.ml === 20 ? 'triple' : 'single'
  const perBottleDrinks = drink ? Math.floor(BOTTLE_ML / drink.ml) : 0

  return (
    <section id="find" className="quiz" aria-labelledby={`${id}-title`}>
      <div className="quiz-inner">
        <div className="quiz-intro">
          <h2 id={`${id}-title`}>What&rsquo;s your coffee?</h2>
          <p>Three taps. We&rsquo;ll tell you what to make and which box to get.</p>
          <ol className="quiz-progress" aria-label="Progress">
            {STEPS.map((s, i) => {
              const v = answers[s.key as keyof Answers]
              const label = v ? s.options.find((o) => o.value === v)!.label : s.question
              return (
                <li key={s.key} className={i < step ? 'is-done' : i === step ? 'is-now' : ''}>
                  {label}
                </li>
              )
            })}
          </ol>
        </div>

        <div className="quiz-card" aria-live="polite">
          {!done ? (
            <div className="quiz-step" key={step}>
              <p className="quiz-count">{step + 1} of 3</p>
              <h3 ref={headingRef} tabIndex={-1}>
                {STEPS[step].question}
              </h3>
              <div className="quiz-options">
                {STEPS[step].options.map((o) => (
                  <button key={o.value} type="button" className="quiz-option" onClick={() => choose(STEPS[step].key, o.value)}>
                    <strong>{o.label}</strong>
                    <span>{o.hint}</span>
                  </button>
                ))}
              </div>
              {step > 0 && (
                <button type="button" className="quiz-back" onClick={back}>
                  Back
                </button>
              )}
            </div>
          ) : (
            drink && (
              <div className="quiz-result" key="result">
                <p className="quiz-count">Your coffee</p>
                <h3 ref={headingRef} tabIndex={-1}>
                  {drink.name}
                </h3>
                {drink.who && (
                  <Note className="quiz-who" tilt={-3}>
                    {drink.who}
                  </Note>
                )}
                <p className="quiz-recipe">
                  <strong>{drink.ml}&nbsp;ml of PRESSO</strong> ({drink.ml === 10 ? 'the small side' : 'the big side'} of the jigger),
                  then {drink.recipe.charAt(0).toLowerCase() + drink.recipe.slice(1)}.
                </p>
                <div className="quiz-pack">
                  <p>
                    {pack === 'triple' ? (
                      <>
                        At {drink.ml}&nbsp;ml a cup, a bottle makes about {perBottleDrinks} of these. Get three:{' '}
                        <strong>{rupees(PACKS.triple.price)}</strong>, that&rsquo;s {rupees(perBottle('triple'))} a bottle.
                      </>
                    ) : (
                      <>
                        A bottle makes {perBottleDrinks} of these, about a month of one a day.{' '}
                        <strong>{rupees(PACKS.single.price)}</strong>, and the jigger comes free with your first order.
                      </>
                    )}
                  </p>
                  <a className="btn btn-red" href={`${import.meta.env.BASE_URL}checkout/?pack=${pack}`}>
                    Get {PACKS[pack].name}
                  </a>
                </div>
                <button type="button" className="quiz-back" onClick={restart}>
                  Start over
                </button>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  )
}
