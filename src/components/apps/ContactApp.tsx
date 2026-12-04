import { useState } from 'react'

const email = 'fgillozano9@gmail.com'

const links = [
  {
    label: 'GitHub',
    value: 'github.com/frangilloz',
    href: 'https://github.com/frangilloz',
    icon: '🐙',
  },
  {
    label: 'LinkedIn',
    value: 'Francisco Gil',
    href: 'https://www.linkedin.com/in/francisco-gil-41095b422/',
    icon: '💼',
  },
]

function ContactApp() {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="contact">
      <p className="contact-intro">
        ¿Tienes una oferta o quieres hablar de un proyecto? Escríbeme.
      </p>

      <div className="contact-row">
        <span className="contact-icon">✉️</span>
        <div className="contact-info">
          <span className="contact-label">Email</span>
          <a href={`mailto:${email}`} className="contact-value">
            {email}
          </a>
        </div>
        <button className="contact-copy" onClick={copyEmail}>
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>

      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className="contact-row contact-link"
        >
          <span className="contact-icon">{link.icon}</span>
          <div className="contact-info">
            <span className="contact-label">{link.label}</span>
            <span className="contact-value">{link.value}</span>
          </div>
        </a>
      ))}
    </div>
  )
}

export default ContactApp