import client from './client'

export async function getMyFavorites() {
  const res = await client.get('/favorites')
  return res.data
}

export async function getFavoriteIds() {
  const res = await client.get('/favorites/ids')
  return res.data
}

export async function addFavorite(petId) {
  const res = await client.post('/favorites', { petId })
  return res.data
}

export async function removeFavorite(petId) {
  await client.delete(`/favorites/${petId}`)
}