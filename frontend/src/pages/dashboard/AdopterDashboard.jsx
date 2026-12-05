import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMe } from '../../api/authApi'
import { getMyApplications } from '../../api/applicationApi'
import { getMyFavorites } from '../../api/favoriteApi'
import { getCatalog } from '../../api/catalogApi'
import { APP_STATUS, SPECIES, labelOf, formatAge } from '../../utils/petLabels'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import StatTile from '../../components/dashboard/StatTile'
import { SectionCard, ListRow, RowList, EmptyState } from '../../components/dashboard/SectionCard'
import { newestFirst, settledValues, shortDate, statValue } from '../../components/dashboard/dashboardUtils'
import '../../styles/Dashboard.css'
import '../../styles/Applications.css'

const IN_PROGRESS = ['SUBMITTED', 'UNDER_REVIEW']

export default function AdopterDashboard() {
  // undefined = loading, null = request failed
  const [me, setMe] = useState(undefined)
  const [apps, setApps] = useState(undefined)
  const [favorites, setFavorites] = useState(undefined)
  const [newPets, setNewPets] = useState(undefined)

  useEffect(() => {
    let ignore = false
    Promise.allSettled([
      getMe(),
      getMyApplications(),
      getMyFavorites(),
      getCatalog({ page: 0, sort: 'newest' }),
    ]).then((results) => {
      if (ignore) return
      const [user, myApps, favs, catalog] = settledValues(results)
      setMe(user)
      setApps(myApps)
      setFavorites(favs)
      setNewPets(catalog ? catalog.items : null)
    })
    return () => { ignore = true }
  }, [])

  const recentApps = apps ? newestFirst(apps).slice(0, 4) : apps
  const latestPets = newPets ? newPets.slice(0, 4) : newPets

  return (
    <div className="page-wide dash">
      <DashboardHeader
        tone="adopter"
        eyebrow="Adopter dashboard"
        name={me?.firstName}
        subtitle="Find your next best friend and track your applications."
      />

      <div className="dash-actions">
        <Link to="/pets" className="btn">Find a pet</Link>
        <Link to="/adopter/favorites" className="btn btn-secondary">My favorites</Link>
        <Link to="/adopter/applications" className="btn btn-secondary">My applications</Link>
      </div>

      <div className="dash-tiles">
        <StatTile tone="blue" label="Applications in progress" to="/adopter/applications"
                  value={statValue(apps, (a) => a.filter((x) => IN_PROGRESS.includes(x.status)).length)}
                  caption="Submitted or under review" />
        <StatTile tone="green" label="Approved" to="/adopter/applications"
                  value={statValue(apps, (a) => a.filter((x) => x.status === 'APPROVED').length)}
                  caption="Ready to meet your pet" />
        <StatTile tone="orange" label="Saved pets" to="/adopter/favorites"
                  value={statValue(favorites, (f) => f.length)}
                  caption="In your favorites" />
      </div>

      <div className="dash-cards">
        <SectionCard title="Recent applications" viewAllTo="/adopter/applications" viewAllLabel="View all applications">
          <RowList data={recentApps}>
            {recentApps?.map((app) => (
              <ListRow key={app.applicationId} to="/adopter/applications"
                       photo={app.petPhotoUrl} title={app.petName}
                       meta={`${app.shelterName} · Submitted ${shortDate(app.createdAt)}`}
                       pill={<span className={`app-status app-status-${app.status.toLowerCase()}`}>
                         {labelOf(APP_STATUS, app.status)}
                       </span>} />
            ))}
          </RowList>
          {recentApps?.length === 0 && <EmptyState text="No applications yet." linkTo="/pets" linkText="Browse pets" />}
        </SectionCard>

        <SectionCard title="New pets for adoption" viewAllTo="/pets" viewAllLabel="View all pets">
          <RowList data={latestPets}>
            {latestPets?.map((pet) => (
              <ListRow key={pet.petId} to={`/pets/${pet.petId}`}
                       photo={pet.primaryPhotoUrl} title={pet.name}
                       meta={`${labelOf(SPECIES, pet.species)} · ${pet.breed} · ${formatAge(pet.ageMonths)}`} />
            ))}
          </RowList>
          {latestPets?.length === 0 && <EmptyState text="No pets available right now." linkTo="/pets" linkText="Open the catalog" />}
        </SectionCard>
      </div>
    </div>
  )
}
