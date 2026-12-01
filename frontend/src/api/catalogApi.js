import client from './client'

export async function getCatalog(params) {
const res = await client.get('/pets', { params })
return res.data
}

export async function getPetDetail(petId) {
const res = await client.get(`/pets/${petId}`)
return res.data
}