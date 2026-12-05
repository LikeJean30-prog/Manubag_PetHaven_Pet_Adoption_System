import client from './client'

export async function submitApplication(data) {
const res = await client.post('/applications', data)
return res.data
}

export async function getMyApplications() {
const res = await client.get('/applications/mine')
return res.data
}

export async function withdrawApplication(applicationId) {
const res = await client.patch(`/applications/${applicationId}/withdraw`)
return res.data
}

// Returns one page: { items, page, totalPages, totalItems, pageSize }
export async function getShelterApplications(status, page = 0, size = 20) {
const params = { page, size }
if (status) params.status = status
const res = await client.get('/shelter/applications', { params })
return res.data
}

export async function getShelterApplication(applicationId) {
const res = await client.get(`/shelter/applications/${applicationId}`)
return res.data
}

export async function decideApplication(applicationId, data) {
const res = await client.patch(`/applications/${applicationId}/decision`, data)
return res.data
}