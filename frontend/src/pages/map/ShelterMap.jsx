import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getShelterMap } from '../../api/shelterMapApi'
import { distanceKm, formatDuration } from '../../utils/geo'
import '../../styles/ShelterMap.css'

const CEBU = [10.3157, 123.8854]

// FR-046 (Could): travel modes offered by the free OSRM servers of routing.openstreetmap.de
const TRAVEL_MODES = [
  { value: 'routed-car', label: 'Driving' },
  { value: 'routed-foot', label: 'Walking' },
  { value: 'routed-bike', label: 'Cycling' },
]

const toPoint = (s) => ({ lat: Number(s.latitude), lng: Number(s.longitude) })

function pinIcon(selected) {
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="map-pin${selected ? ' is-selected' : ''}"></span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -28],
  })
}

const youIcon = L.divIcon({
  className: 'map-pin-wrap',
  html: '<span class="you-dot"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

// FR-041 to FR-046: OpenStreetMap map of verified shelters, info popups, directions, nearest first
export default function ShelterMap() {
  const [shelters, setShelters] = useState(null)
  const [error, setError] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [routeFor, setRouteFor] = useState(null)
  const [route, setRoute] = useState(null)
  const [userPos, setUserPos] = useState(null)
  const [locationMsg, setLocationMsg] = useState('')
  const markerRefs = useRef({})

  useEffect(() => {
    getShelterMap()
      .then(setShelters)
      .catch((err) => setError(err.response?.data?.message || 'Could not load shelters. Please try again.'))
  }, [])

  function requestLocation() {
    if (!navigator.geolocation) {
      setLocationMsg('Your browser cannot share your location. You can type a starting address instead.')
      return
    }
    setLocationMsg('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocationMsg('')
      },
      () => setLocationMsg('Location permission was not given. You can type a starting address instead.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  // FR-044: nearest first once we know where the user is
  const listed = useMemo(() => {
    if (!shelters) return []
    const items = shelters.map((s) => ({ ...s, km: userPos ? distanceKm(userPos, toPoint(s)) : null }))
    if (userPos) items.sort((a, b) => a.km - b.km)
    return items
  }, [shelters, userPos])

  const selected = listed.find((s) => s.shelterId === selectedId) || null
  const routeShelter = listed.find((s) => s.shelterId === routeFor) || null

  function selectShelter(id) {
    setSelectedId(id)
    if (routeFor && routeFor !== id) {
      setRouteFor(null)
      setRoute(null)
    }
    markerRefs.current[id]?.openPopup()
  }

  function closeDirections() {
    setRouteFor(null)
    setRoute(null)
  }

  return (
    <div className="page-wide shelter-map-page">
      <div className="page-header">
        <div>
          <h1>Shelter map</h1>
          <p>Verified shelters and rescuers near you. Select a marker for details and directions.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={requestLocation}>
          {userPos ? 'Location on ✓' : 'Use my location'}
        </button>
      </div>

      {locationMsg && <div className="alert alert-info" role="status">{locationMsg}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <div className="map-layout">
        <aside className="map-list" aria-label="Shelters">
          {shelters === null && !error && <p>Loading shelters…</p>}
          {shelters && shelters.length === 0 && <p className="hint">No verified shelters on the map yet.</p>}
          {listed.map((s) => (
            <button key={s.shelterId} type="button"
              className={`map-list-item${s.shelterId === selectedId ? ' is-selected' : ''}`}
              onClick={() => selectShelter(s.shelterId)}>
              <strong>{s.name}</strong>
              <span>{s.address}</span>
              <span className="map-list-meta">
                {s.availablePets} available pet{s.availablePets === 1 ? '' : 's'}
                {s.km !== null && ` · ${s.km.toFixed(1)} km away`}
              </span>
            </button>
          ))}
        </aside>

        <div className="map-area">
          <MapContainer className="map-canvas" center={CEBU} zoom={12} scrollWheelZoom>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FocusOnSelected point={selected ? toPoint(selected) : null} />
            <FitRoute route={route} />

            {listed.map((s) => (
              <Marker key={s.shelterId} position={toPoint(s)} icon={pinIcon(s.shelterId === selectedId)}
                title={s.name} alt={s.name}
                ref={(m) => { if (m) markerRefs.current[s.shelterId] = m }}
                eventHandlers={{ click: () => setSelectedId(s.shelterId) }}>
                <Popup>
                  <div className="info-window">
                    <strong className="info-name">{s.name}</strong>
                    <p className="info-type">{s.organizationType === 'RESCUER' ? 'Independent rescuer' : 'Shelter'}</p>
                    <p>{s.address}</p>
                    {s.contactNumber && <p><a href={`tel:${s.contactNumber}`}>{s.contactNumber}</a></p>}
                    <p><strong>{s.availablePets}</strong> available pet{s.availablePets === 1 ? '' : 's'}</p>
                    <div className="info-actions">
                      <Link className="btn btn-small"
                        to={`/pets?shelterId=${s.shelterId}&shelterName=${encodeURIComponent(s.name)}`}>
                        View pets
                      </Link>
                      <button type="button" className="btn btn-secondary btn-small"
                        onClick={() => { setSelectedId(s.shelterId); setRouteFor(s.shelterId); setRoute(null) }}>
                        Directions
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}

            {userPos && <Marker position={userPos} icon={youIcon} title="You are here" alt="Your location" />}
            {route && <Polyline positions={route.path} pathOptions={{ color: '#1F5FBF', weight: 5, opacity: 0.85 }} />}
          </MapContainer>

          {routeShelter && (
            <DirectionsPanel key={routeShelter.shelterId} shelter={routeShelter} userPos={userPos}
              onNeedLocation={requestLocation} onRoute={setRoute} onClose={closeDirections} />
          )}
        </div>
      </div>
    </div>
  )
}

function FocusOnSelected({ point }) {
  const map = useMap()
  const lat = point?.lat
  const lng = point?.lng
  useEffect(() => {
    if (lat !== undefined) map.panTo([lat, lng])
  }, [map, lat, lng])
  return null
}

function FitRoute({ route }) {
  const map = useMap()
  useEffect(() => {
    if (route?.path?.length) map.fitBounds(route.path, { padding: [40, 40] })
  }, [map, route])
  return null
}

async function geocodeStart(text) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=ph&limit=1&q=${encodeURIComponent(text)}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('geocode failed')
  const data = await res.json()
  if (!data.length) return null
  return { lat: Number(data[0].lat), lng: Number(data[0].lon) }
}

// FR-043 (and FR-046): route from the user's location or a typed address, with distance and time
function DirectionsPanel({ shelter, userPos, onNeedLocation, onRoute, onClose }) {
  const [startText, setStartText] = useState('')
  const [mode, setMode] = useState('routed-car')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function getRoute(fromMyLocation) {
    setError('')
    setResult(null)
    onRoute(null)
    if (fromMyLocation && !userPos) {
      onNeedLocation()
      setError('Allow location access, then press "From my location" again.')
      return
    }
    if (!fromMyLocation && !startText.trim()) {
      setError('Type a starting address, or use your location.')
      return
    }

    setBusy(true)
    try {
      const start = fromMyLocation ? userPos : await geocodeStart(startText.trim())
      if (!start) {
        setError('We could not find that starting address. Try adding the barangay and city.')
        return
      }
      const end = toPoint(shelter)
      const url = `https://routing.openstreetmap.de/${mode}/route/v1/driving/`
        + `${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`
      const res = await fetch(url)
      const data = await res.json()
      if (!res.ok || data.code !== 'Ok' || !data.routes?.length) {
        setError('No route was found. Try another travel mode or starting point.')
        return
      }
      const best = data.routes[0]
      onRoute({ path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]) })
      setResult({ km: (best.distance / 1000).toFixed(1), time: formatDuration(best.duration * 1000) })
    } catch {
      setError('We could not get directions right now. Please try again in a moment.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="directions-panel" aria-label={`Directions to ${shelter.name}`}>
      <div className="directions-head">
        <h2>Directions to {shelter.name}</h2>
        <button type="button" className="link-button" onClick={onClose}>Close</button>
      </div>
      <div className="directions-form">
        <select value={mode} onChange={(e) => setMode(e.target.value)} aria-label="Travel mode">
          {TRAVEL_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <button type="button" className="btn btn-small" onClick={() => getRoute(true)} disabled={busy}>
          From my location
        </button>
        <span className="directions-or">or</span>
        <input value={startText} onChange={(e) => setStartText(e.target.value)}
          placeholder="Type a starting address" aria-label="Starting address" />
        <button type="button" className="btn btn-secondary btn-small" onClick={() => getRoute(false)} disabled={busy}>
          Go
        </button>
      </div>
      {busy && <p className="hint">Finding the best route…</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
      {result && (
        <p className="directions-result">
          <strong>{result.km} km</strong> · about <strong>{result.time}</strong> ({TRAVEL_MODES.find((m) => m.value === mode).label.toLowerCase()})
        </p>
      )}
      <p className="map-credit">Routes by OSRM on routing.openstreetmap.de · Map data © OpenStreetMap contributors</p>
    </section>
  )
}
