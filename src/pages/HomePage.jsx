import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { MainLayout } from '../components/templates/MainLayout'
import { HomeTemplate } from '../components/templates/HomeTemplate'
import { HeroSection } from '../components/organisms/HeroSection'
import { ServiceCard } from '../components/organisms/ServiceCard'
import { Footer } from '../components/organisms/Footer'
import { ClinicMap } from '../components/organisms/ClinicMap'
import contactData from '../data/contact.json'
import { getServices } from '../services/catalogService'
import { CLINIC_ADDRESS, getContactItems } from '../data/clinicLocation'

export function HomePage(props) {
  const serviceOverride = props.services ?? props.servicios
  const [apiServices, setApiServices] = useState([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState('')
  const contact = getContactItems(props.contact ?? props.contacto ?? contactData)
  const location = useLocation()

  useEffect(() => {
    if (serviceOverride) return

    let active = true
    const loadServices = async () => {
      const result = await getServices()
      if (!active) return
      setServicesError('')
      if (!result.ok) {
        setServicesError(result.error)
        setServicesLoading(false)
        return
      }
      setApiServices(result.services)
      setServicesLoading(false)
    }

    loadServices()
    return () => {
      active = false
    }
  }, [serviceOverride])

  const services = serviceOverride ?? apiServices
  const catalogLoading = serviceOverride ? false : servicesLoading
  const catalogError = serviceOverride ? '' : servicesError

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash)
      if (el) el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [location])

  return (
    <MainLayout>
      <div className="container py-4">
        <HomeTemplate
          actions={
            <>
              <HeroSection
                logoSrc="/logo.jpg"
                logoAlt='Logo Clínica San Marcos'
                title="Clínica Veterinaria"
                subtitle="Bienvenidos a nuestra clínica San Marcos"
              />
              <ServiceCard
                id="servicios"
                servicios={
                  serviceOverride
                    ? services
                    : (services.filter((service) => service.featured).length > 0
                      ? services.filter((service) => service.featured)
                      : services) // Si no hay destacados, muestra todos
                }
                loading={catalogLoading}
                error={catalogError}
              />
            </>
          }
        />
      </div>
      <div className="container pb-4">
        <ClinicMap address={CLINIC_ADDRESS} />
      </div>
      <Footer id="contacto" title="Información de contacto" items={contact} />
    </MainLayout>
  )
}