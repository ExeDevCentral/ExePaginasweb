'use client'

import { Bot } from 'lucide-react'
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon'
import { getWhatsAppUrl } from '@/core/utils/whatsappUtils'
import { trackEvent } from '@/core/analytics/trackEvent'
import styles from './ContactTabs.module.css'

export default function ContactTabs() {
  const openBot = () => {
    trackEvent('chat_widget_opened', { source: 'side_contact_tab' })
    window.dispatchEvent(new CustomEvent('exe:open-ai-chat'))
  }

  return (
    <aside className={styles.tabs} aria-label="Canales de contacto">
      <a
        href={getWhatsAppUrl('¡Hola Exequiel! Quiero conversar sobre un proyecto web.')}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.tab}
        aria-label="Hablar con Exequiel por WhatsApp (abre en una pestaña nueva)"
        title="Hablar con Exequiel por WhatsApp"
        onClick={() => trackEvent('contact_whatsapp_clicked', { source: 'side_contact_tab' })}
      >
        <span className={styles.iconWell} aria-hidden="true">
          <WhatsAppIcon className={styles.icon!} />
        </span>
        <span className={styles.label}>Hablar</span>
      </a>
      <button
        type="button"
        className={styles.tab}
        onClick={openBot}
        aria-label="Abrir bot de asistencia"
        title="Abrir bot de asistencia"
      >
        <span className={styles.iconWell} aria-hidden="true">
          <Bot className={styles.icon} strokeWidth={1.8} />
        </span>
        <span className={styles.label}>Bot</span>
      </button>
    </aside>
  )
}
