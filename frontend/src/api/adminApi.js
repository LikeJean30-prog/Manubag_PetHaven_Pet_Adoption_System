import client from './client'

// Paginated lists return { items, page, totalPages, totalItems, pageSize }
export const listShelters = (status, page = 0, size = 20) =>
  client.get('/admin/shelters', { params: { status, page, size } }).then((res) => res.data)

export const decideShelter = (id, body) =>
  client.patch(`/admin/shelters/${id}/verification`, body).then((res) => res.data)


// FR-056 to FR-059, FR-062: listing moderation and statistics
export const listAdminPets = (filters, page = 0, size = 20) =>
  client.get('/admin/pets', { params: { ...filters, page, size } }).then((res) => res.data)

export const suspendPet = (petId, reason) =>
  client.patch(`/admin/pets/${petId}/suspend`, { reason }).then((res) => res.data)

export const reinstatePet = (petId) =>
  client.patch(`/admin/pets/${petId}/reinstate`).then((res) => res.data)

export const getModerationLog = () =>
  client.get('/admin/moderation-actions').then((res) => res.data)

export const getStatistics = () =>
  client.get('/admin/statistics').then((res) => res.data)