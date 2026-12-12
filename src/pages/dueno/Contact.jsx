// Contacto del dueño: aporta los datos y el envío del correo; el layout lo pone el template.
import { useAuth } from '../../context/AuthContext'
import { usePageTitle } from '../../hooks/usePageTitle'
import { sendMessage } from '../../services/messageService'
import contactItems from '../../data/contact.json'
import { CLINIC_ADDRESS, getContactItems } from '../../data/clinicLocation'
import { ContactTemplate } from '../../components/templates/ContactTemplate'
import { ContactInfo } from '../../components/organisms/ContactInfo'
import { ClinicMap } from '../../components/organisms/ClinicMap'
import { EmailForm } from '../../components/organisms/EmailForm'

export function Contact() {
  const { user } = useAuth()
  usePageTitle('Contacto')

  const handleSendMessage = async (form) => {
    const result = await sendMessage(form)
    if (!result.ok && result.error && !result.errors?.form) {
      return { ...result, errors: { ...result.errors, form: result.error } }
    }
    return result
  }

  return (
    <ContactTemplate
      title="Contacto"
      subtitle="Escríbenos o visítanos, con gusto te ayudamos."
      info={
        <div className="d-grid gap-4">
          <ContactInfo items={getContactItems(contactItems)} />
          <ClinicMap address={CLINIC_ADDRESS} />
        </div>
      }
      form={
        <EmailForm
          onSubmit={handleSendMessage}
          initialValues={{ name: user?.name ?? '', email: user?.email ?? '' }}
        />
      }
    />
  )
}
