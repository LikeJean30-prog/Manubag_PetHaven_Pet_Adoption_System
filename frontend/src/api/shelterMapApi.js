import client from './client'

// FR-041, FR-042: public list of verified shelters with coordinates
export async function getShelterMap() {
  const res = await client.get('/shelters/map')
  return res.data
}
