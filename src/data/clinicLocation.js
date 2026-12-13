export const CLINIC_ADDRESS = 'Plaza de los Héroes, Rancagua, Chile' // Dirección de ejemplo: cambiar por la de la clínica

export const getContactItems = (items) => {
    const contactItems = items.filter((item) => item.id !== 'address')
    if (!CLINIC_ADDRESS.trim()) return contactItems

    return [
        ...contactItems,
        { id: 'address', label: 'Dirección', value: CLINIC_ADDRESS },
    ]
}
