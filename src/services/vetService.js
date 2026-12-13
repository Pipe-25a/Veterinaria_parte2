import { api, obtenerMensajeError } from './api'

const PETS_ENDPOINT = '/pets'
const ATTENTIONS_ENDPOINT = '/attentions'

// TODO(confirmar backend): historial = GET/POST/PUT /attentions; fichas = GET /pets enriquecido por petId.
// TODO(confirmar backend): confirmar campos de Pet/Attention y la ruta PUT /attentions/{id}.
export const normalizeAttention = (raw) => {
    if (!raw || typeof raw !== 'object') return null

    const pet = raw.pet && typeof raw.pet === 'object' ? raw.pet : {}
    const owner = pet.owner ?? raw.owner

    return {
        id: raw.idAttention ?? raw.id,
        petId: raw.petId ?? pet.idPet ?? pet.id ?? null,
        pet: raw.petName ?? pet.name ?? (typeof raw.pet === 'string' ? raw.pet : ''),
        species: raw.species ?? pet.species ?? '',
        dueno: raw.ownerName ?? pet.ownerName ?? (typeof owner === 'string' ? owner : owner?.name) ?? '',
        type: raw.type ?? raw.attentionType ?? raw.observations ?? '',
        date: raw.date ?? raw.attendedAt ?? raw.createdAt?.split('T')[0] ?? '',
        vet: raw.vetName ?? raw.vet?.name ?? raw.veterinarian?.name ?? '',
        diagnosis: raw.diagnosis ?? '',
        treatment: raw.treatment ?? '',
        condition: raw.condition ?? '',
        notes: raw.notes ?? '',
    }
}

export const normalizeVetRecord = (raw, lastAttention = null) => {
    if (!raw || typeof raw !== 'object') return null

    const owner = raw.owner
    return {
        id: raw.idPet ?? raw.id,
        pet: raw.name ?? raw.petName ?? '',
        species: raw.species ?? '',
        dueno: raw.ownerName ?? (typeof owner === 'string' ? owner : owner?.name) ?? raw.dueno ?? '',
        breed: raw.breed ?? '',
        age: raw.age ?? '',
        weight: raw.weight ?? '',
        condition: lastAttention?.condition ?? raw.condition ?? '',
        notes: lastAttention?.notes ?? raw.notes ?? '',
        lastAttention,
    }
}

const toAttentionRequest = ({ petId, type, diagnosis = '', treatment = '' }) => ({
    petId,
    observations: type, // el backend no tiene campo "tipo"
    diagnosis: diagnosis.trim(),
    treatment: treatment.trim(),
})

const fail = (error) => ({
    ok: false,
    error: obtenerMensajeError(error),
    status: error.response?.status,
})

const invalidList = () => ({
    ok: false,
    error: 'La API devolvió un formato de respuesta inválido.',
    status: undefined,
})

export const getVetHistory = async () => {
    try {
        const { data } = await api.get(ATTENTIONS_ENDPOINT)
        if (!Array.isArray(data)) return invalidList()

        return {
            ok: true,
            history: data.map(normalizeAttention).filter(Boolean),
        }
    } catch (error) {
        return fail(error)
    }
}

export const createVetHistory = async (attention) => {
    try {
        const { data } = await api.post(
            ATTENTIONS_ENDPOINT,
            toAttentionRequest(attention),
        )
        return { ok: true, attention: normalizeAttention(data) }
    } catch (error) {
        return fail(error)
    }
}

export const updateVetHistory = async (id, attention) => {
    try {
        const { data } = await api.put(
            `${ATTENTIONS_ENDPOINT}/${id}`,
            toAttentionRequest(attention),
        )
        return { ok: true, attention: normalizeAttention(data) }
    } catch (error) {
        return fail(error)
    }
}

export const getVetRecords = async () => {
    try {
        const [petsResponse, attentionsResponse] = await Promise.all([
            api.get(PETS_ENDPOINT),
            api.get(ATTENTIONS_ENDPOINT),
        ])
        if (!Array.isArray(petsResponse.data) || !Array.isArray(attentionsResponse.data)) {
            return invalidList()
        }

        const latestByPet = new Map()
        attentionsResponse.data
            .map(normalizeAttention)
            .filter((attention) => attention?.petId != null)
            .forEach((attention) => {
                const petId = String(attention.petId)
                const current = latestByPet.get(petId)
                if (!current || String(attention.date).localeCompare(String(current.date)) > 0) {
                    latestByPet.set(petId, attention)
                }
            })

        return {
            ok: true,
            records: petsResponse.data
                .map((pet) => normalizeVetRecord(
                    pet,
                    latestByPet.get(String(pet.id)) ?? null,
                ))
                .filter(Boolean),
        }
    } catch (error) {
        return fail(error)
    }
}
