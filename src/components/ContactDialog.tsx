import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Close } from '../icons'
import { useTheme } from '../theme/ThemeContext'
import styles from './ContactDialog.module.css'
import { Button, TextArea, TextInput } from './ui'

// Web3Forms (https://web3forms.com) sends the message to me by e-mail. The key is public: it can
// only send messages to my own inbox. The same form is on my other project pages.
const CONTACT_KEY = '8674bf2a-c248-426a-aed4-379fa983cb34'
const CONTACT_URL = 'https://api.web3forms.com/submit'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

const STATUS_TEXT: Record<Status, string> = {
  idle: '',
  sending: '',
  sent: "Thank you! Your message is on its way, I'll write back soon.",
  failed: "Sorry, the message couldn't be sent. Please try again a bit later.",
}

/**
 * The Contact me window: a short message form in a modal <dialog>. Both the footer under the drawn
 * phone and the side menu open it. A modal dialog sits above the whole page, so it carries the
 * app's theme itself.
 */
export function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { mode } = useTheme()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setStatus('idle')
      // happy-dom has no showModal: the dialog is then simply open.
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const message = Object.fromEntries(new FormData(form))
    setStatus('sending')
    try {
      const response = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...message,
          access_key: CONTACT_KEY,
          subject: `RikaBuild: a message from ${String(message.name)}`,
          from_name: 'RikaBuild contact form',
        }),
      })
      const result = (await response.json()) as { success?: boolean }
      if (!result.success) throw new Error('Not sent')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the click is only for the backdrop; Escape closes the dialog by itself
    <dialog
      ref={dialogRef}
      className={`rb-theme ${styles.dialog}`}
      data-mode={mode}
      aria-labelledby="contact-title"
      onClose={onClose}
      // A click on the backdrop lands on the dialog itself, not on its content.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className={styles.top}>
        <div>
          <h2 id="contact-title" className={styles.title}>
            Drop me a line
          </h2>
          <p className={styles.lead}>A question, an idea or just a hello – my inbox isn't picky.</p>
        </div>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <Close size={22} />
        </button>
      </div>
      <form className={styles.form} onSubmit={send}>
        <TextInput label="Name" name="name" required maxLength={100} autoComplete="name" />
        <TextInput
          label="E-mail"
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
        />
        <TextArea label="Message" name="message" required maxLength={5000} rows={5} />
        {/* People don't see it, spam bots tick it. */}
        <input
          type="checkbox"
          name="botcheck"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          hidden
        />
        <div className={styles.actions}>
          <p role="status" className={styles.status}>
            {STATUS_TEXT[status]}
          </p>
          <Button type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </Button>
        </div>
        <p className={styles.note}>
          Your message reaches me through Web3Forms. I only use your name and e-mail address to
          reply.
        </p>
      </form>
    </dialog>
  )
}
