import { beforeEach, describe, expect, it } from 'vitest'
import {
    getVetRecords,
    saveVetRecords,
    getVetHistory,
    saveVetHistory,
    sendToHistory,
} from './vetService'

describe('vetService', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('inicializa registros e historial con los datos por defecto', () => {
        expect(getVetRecords()).toHaveLength(2)
        expect(getVetHistory()).toHaveLength(2)
        expect(JSON.parse(localStorage.getItem('vet_records'))).toHaveLength(2)
        expect(JSON.parse(localStorage.getItem('vet_history'))).toHaveLength(2)
    })

    it('recupera el valor inicial si el JSON almacenado está corrupto', () => {
        localStorage.setItem('vet_records', '{mal json')

        expect(getVetRecords()).toHaveLength(2)
    })

    it('persiste fichas e historial que recibe', () => {
        const records = [{ id: 9, pet: 'Nina' }]
        const history = [{ id: 10, pet: 'Nina' }]

        saveVetRecords(records)
        saveVetHistory(history)

        expect(getVetRecords()).toEqual(records)
        expect(getVetHistory()).toEqual(history)
    })

    it('añade la atención al historial y crea una ficha para una mascota nueva', () => {
        localStorage.setItem('vet_records', '[]')
        localStorage.setItem('vet_history', '[]')

        sendToHistory({
            pet: 'Nina',
            species: 'Gato',
            duenoName: 'Ana',
            type: 'Control',
            date: '2026-12-10',
        }, 'Dra. López')

        expect(getVetHistory()).toMatchObject([{
            pet: 'Nina',
            species: 'Gato',
            dueno: 'Ana',
            type: 'Control',
            vet: 'Dra. López',
        }])
        expect(getVetRecords()).toMatchObject([{
            pet: 'Nina',
            species: 'Gato',
            dueno: 'Ana',
            condition: 'En tratamiento',
        }])
    })

    it('no duplica la ficha de una mascota existente', () => {
        localStorage.setItem('vet_records', JSON.stringify([{ id: 1, pet: 'Nina' }]))
        localStorage.setItem('vet_history', '[]')

        sendToHistory({
            pet: 'nina',
            species: 'Gato',
            duenoName: 'Ana',
            type: 'Consulta',
            date: '2026-12-10',
        })

        expect(getVetRecords()).toHaveLength(1)
        expect(getVetHistory()).toHaveLength(1)
    })
})
