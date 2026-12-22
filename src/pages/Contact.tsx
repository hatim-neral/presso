import { useId, useState, type FormEvent } from 'react'
import { EMAIL, INSTAGRAM } from '../shop/catalog'
import { PageHeader, Ph, SiteFooter } from '../site/Chrome'
import { PourTitle } from '../site/PourTitle'

const B = import.meta.env.BASE_URL

type Form = { name: string; email: string; order: string; message: string }
const EMPTY: Form = { name: '', email: '', order: '', message: '' }

/**
 * Contact: Instagram, email, and a short form.
 * There is no server, so the form opens the visitor's email app with the message filled in, addressed to EMAIL.
 */
export default function Contact() {
  const id = useId()
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [sent, setSent] = useState(false)

  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: typeof errors = {}
    if (!f.name.trim()) err.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) err.email = 'Enter an email address, like name@example.com.'
    if (!f.message.trim()) err.message = 'Write a message.'
    setErrors(err)
    if (Object.keys(err).length) {
      document.getElementById(`${id}-${Object.keys(err)[0]}`)?.focus()
      return
    }
    const subject = f.order.trim() ? `Order ${f.order.trim()}` : `Hello from ${f.name.trim()}`
    const body = `${f.message.trim()}\n\n${f.name.trim()}\n${f.email.trim()}${f.order.trim() ? `\nOrder: ${f.order.trim()}` : ''}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={`field field-${k}`}>
      <label htmlFor={`${id}-${k}`}>{label}</label>
      <input
        id={`${id}-${k}`}
        value={f[k]}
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
      <PageHeader current="contact" overlay />
      <PourTitle title="Contact" lede="Questions about an order, the coffee or anything else? Write to us. It's the two of us who reply." />
      <main className="page contact">

        <div className="contact-grid">
          <dl className="contact-ways">
            <div>
              <dt>Instagram</dt>
              <dd>
                <a className="contact-big" href={INSTAGRAM.url} target="_blank" rel="noopener">
                  {INSTAGRAM.handle}
                </a>
                <span>The quickest way to reach us.</span>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                {/* PLACEHOLDER: drop the <Ph> once EMAIL in catalog.ts is the real inbox */}
                <Ph>
                  <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                </Ph>
              </dd>
            </div>
            <div>
              <dt>Orders</dt>
              <dd>
                Delivery, returns and refunds are in the <a href={`${B}faq/`}>FAQ</a> and our{' '}
                <a href={`${B}policies/#shipping`}>policies</a>.
              </dd>
            </div>
          </dl>

          <form className="contact-form" onSubmit={submit} noValidate>
            <div className="fields">
              {field('name', 'Name', { autoComplete: 'name' })}
              {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
              {field('order', 'Order number (optional)')}
            </div>
            <div className="field field-message">
              <label htmlFor={`${id}-message`}>Message</label>
              <textarea
                id={`${id}-message`}
                rows={6}
                value={f.message}
                onChange={set('message')}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={errors.message ? `${id}-message-err` : undefined}
              />
              {errors.message && (
                <p className="field-error" id={`${id}-message-err`}>
                  {errors.message}
                </p>
              )}
            </div>
            <button className="btn btn-red" type="submit">
              Send message
            </button>
            <p className="contact-note" role="status">
              {sent
                ? `Your email app should now be open with the message ready to send. If it didn't open, write to ${EMAIL}.`
                : 'This opens your email app with the message filled in.'}
            </p>
          </form>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
