import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyShelter } from '../../api/shelterApi'
import { getMyPets } from '../../api/petApi'
import { getShelterApplications } from '../../api/applicationApi'
import { readApiError } from '../../utils/errors'
import { APP_STATUS, PET_STATUS, SPECIES, labelOf } from '../../utils/petLabels'
import StatusBadge from '../../components/StatusBadge'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import StatTile from '../../components/dashboard/StatTile'
import { SectionCard, ListRow, RowList, EmptyState } from '../../components/dashboard/SectionCard'
import { newestFirst, shortDate, statValue } from '../../components/dashboard/dashboardUtils'
import '../../styles/Dashboard.css'
import '../../styles/Applications.css'
import '../../styles/Pets.css'


export default function ShelterDashboard() {
  // undefined = loading, null = request failed
  const [shelter, setShelter] = useState(undefined)
  const [message, setMessage] = useState('')
  const [pets, setPets] = useState(undefined)
  const [apps, setApps] = useState(undefined)

  useEffect(() => {
    let ignore = false
    // Applications are paginated: ask only for what the dashboard shows (newest 4 submitted + counts)
    Promise.allSettled([
      getMyShelter(), getMyPets(),
      getShelterApplications('SUBMITTED', 0, 4), getShelterApplications('UNDER_REVIEW', 0, 1),
    ]).then(([s, p, a, r]) => {
      if (ignore) return
      if (s.status === 'fulfilled') setShelter(s.value)
      else { setShelter(null); setMessage(readApiError(s.reason).message) }
      setPets(p.status === 'fulfilled' ? p.value : null)
      setApps(a.status === 'fulfilled' && r.status === 'fulfilled'
        ? { submitted: a.value.items, toReview: a.value.totalItems + r.value.totalItems }
        : null)
    })
    return () => { ignore = true }
  }, [])

  const status = shelter?.verificationStatus
  const verified = status === 'VERIFIED'
  const count = (petStatus) => statValue(pets, (list) => list.filter((p) => p.status === petStatus).length)

  // Needs your attention: newest submitted applications + pets hidden for lack of a photo
  const submitted = apps ? newestFirst(apps.submitted) : apps
  const missingPhotos = pets ? pets.filter((p) => p.photos.length === 0 && p.status === 'AVAILABLE').length : 0
  const attentionLoading = apps === undefined
  const nothingToDo = !attentionLoading && (submitted?.length ?? 0) === 0 && missingPhotos === 0

  const recentPets = pets ? newestFirst(pets).slice(0, 4) : pets

  return (
    <div className="page-wide dash">
      <DashboardHeader
        tone="shelter"
        eyebrow="Shelter dashboard"
        name={shelter?.organizationName}
        subtitle="Manage your pet listings and adoption applications."
        badge={verified ? <StatusBadge status="VERIFIED" /> : null}
      />

      {message && <div className="alert alert-error" role="alert">{message}</div>}
      {status === 'PENDING' && (
        <div className="alert alert-info" role="status">
          An administrator is reviewing your registration. You can publish pet listings once it is verified.
        </div>
      )}
      {status === 'REJECTED' && (
        <div className="alert alert-error" role="alert">
          Your registration was not approved. Reason: {shelter.rejectionReason}
        </div>
      )}

      <div className="dash-actions">
        {verified && <Link to="/shelter/pets/new" className="btn">+ Add pet</Link>}
        <Link to="/shelter/pets" className={verified ? 'btn btn-secondary' : 'btn'}>My pets</Link>
        <Link to="/shelter/applications" className="btn btn-secondary">Applications</Link>
      </div>

      <div className="dash-tiles">
        <StatTile tone="green" label="Available pets" to="/shelter/pets" value={count('AVAILABLE')} caption="Listed for adoption" />
        <StatTile tone="blue" label="Adopted" to="/shelter/pets" value={count('ADOPTED')} caption="Found a home" />
        <StatTile tone="gold" label="Archived" to="/shelter/pets" value={count('ARCHIVED')} caption="Hidden from the catalog" />
        <StatTile tone="orange" label="Applications to review" to="/shelter/applications"
                  value={statValue(apps, (a) => a.toReview)}
                  caption="Submitted or under review" />
      </div>

      <div className="dash-cards">
        <SectionCard title="Needs your attention" viewAllTo="/shelter/applications" viewAllLabel="View all applications">
          {attentionLoading && <p className="dash-empty">…</p>}
          {!attentionLoading && apps === null && missingPhotos === 0 && <p className="dash-empty">—</p>}
          {!attentionLoading && (submitted?.length > 0 || missingPhotos > 0) && (
            <ul className="dash-list">
              {submitted?.map((app) => (
                <ListRow key={app.applicationId} to={`/shelter/applications/${app.applicationId}`}
                         photo={app.petPhotoUrl} title={app.petName}
                         meta={`${app.adopterName} · Submitted ${shortDate(app.createdAt)}`}
                         pill={<span className="app-status app-status-submitted">{labelOf(APP_STATUS, 'SUBMITTED')}</span>} />
              ))}
              {missingPhotos > 0 && (
                <ListRow to="/shelter/pets" title={`${missingPhotos} ${missingPhotos === 1 ? 'pet has' : 'pets have'} no photo and ${missingPhotos === 1 ? 'is' : 'are'} hidden from the catalog`}
                         meta="Add a photo so adopters can find them" />
              )}
            </ul>
          )}
          {nothingToDo && apps !== null && (
            <EmptyState text="You're all caught up." linkTo="/shelter/applications" linkText="See all applications" />
          )}
        </SectionCard>

        <SectionCard title="Recently added pets" viewAllTo="/shelter/pets" viewAllLabel="View all pets">
          <RowList data={recentPets}>
            {recentPets?.map((pet) => (
              <ListRow key={pet.petId} to={`/shelter/pets/${pet.petId}/edit`}
                       photo={pet.primaryPhotoUrl} title={pet.name}
                       meta={`${labelOf(SPECIES, pet.species)} · ${pet.breed}`}
                       pill={<span className={`pet-status pet-status-${pet.status.toLowerCase()}`}>
                         {labelOf(PET_STATUS, pet.status)}
                       </span>} />
            ))}
          </RowList>
          {recentPets?.length === 0 && (
            verified
              ? <EmptyState text="No pets listed yet." linkTo="/shelter/pets/new" linkText="Add your first pet" />
              : <EmptyState text="No pets listed yet." linkTo="/shelter/pets" linkText="Go to my pets" />
          )}
        </SectionCard>
      </div>
    </div>
  )
}
