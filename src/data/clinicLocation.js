export const CLINIC_ADDRESS = '' // TODO(confirmar dirección Rancagua)

export const getContactItems = (items) => {
    const contactItems = items.filter((item) => item.id !== 'address')
    if (!CLINIC_ADDRESS.trim()) return contactItems

    return [
        ...contactItems,
        { id: 'address', label: 'Dirección', value: CLINIC_ADDRESS },
    ]
}
