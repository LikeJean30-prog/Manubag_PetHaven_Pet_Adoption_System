import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMe } from '../../api/authApi'
import { getStatistics, listShelters, getModerationLog } from '../../api/adminApi'
import { PET_STATUS, APP_STATUS } from '../../utils/petLabels'
import StatusBadge from '../../components/StatusBadge'
import DashboardHeader from '../../components/dashboard/DashboardHeader'
import StatTile from '../../components/dashboard/StatTile'
import { SectionCard, ListRow, RowList, EmptyState } from '../../components/dashboard/SectionCard'
import { newestFirst, settledValues, shortDate, statValue } from '../../components/dashboard/dashboardUtils'
import { formatDateTime } from '../../utils/dates'
import '../../styles/Dashboard.css'
import '../../styles/Applications.css'
import '../../styles/Pets.css'
import '../../styles/Admin.css'

const ORG_TYPE = { SHELTER: 'Shelter', RESCUER: 'Independent rescuer' }
const ACTION = {
  SUSPEND: { label: 'Suspended', cls: 'mod-status-suspended' },
  REINSTATE: { label: 'Reinstated', cls: 'mod-status-active' },
}

// FR-058: listings by status, applications by status, completed adoptions, verified shelters
export default function AdminDashboard() {
  // undefined = loading, null = request failed
  const [me, setMe] = useState(undefined)
  const [stats, setStats] = useState(undefined)
  const [pending, setPending] = useState(undefined)
  const [log, setLog] = useState(undefined)

  useEffect(() => {
    let ignore = false
    Promise.allSettled([getMe(), getStatistics(), listShelters('PENDING'), getModerationLog()]).then((results) => {
      if (ignore) return
      const [user, s, shelters, actions] = settledValues(results)
      setMe(user)
      setStats(s)
      setPending(shelters ? shelters.items : shelters)        // paginated: first page is enough here
      setLog(actions)
    })
    return () => { ignore = true }
  }, [])

  const stat = (key) => statValue(stats, (s) => s[key])
  const pendingRows = pending ? newestFirst(pending).slice(0, 4) : pending
  const recentActions = log ? newestFirst(log).slice(0, 4) : log

  return (
    <div className="page-wide dash">
      <DashboardHeader
        tone="admin"
        eyebrow="Admin dashboard"
        name={me?.firstName}
        subtitle="Keep PetHaven safe and see how adoptions are going."
      />

      <div className="dash-actions">
        <Link to="/admin/shelters" className="btn">Review shelters</Link>
        <Link to="/admin/listings" className="btn btn-secondary">Moderate listings</Link>
      </div>

      <div className="dash-tiles">
        <StatTile tone="green" label="Completed adoptions" value={stat('completedAdoptions')} caption="Approved applications" />
        <StatTile tone="blue" label="Verified shelters" value={stat('verifiedShelters')} caption="Can publish listings" />
        <StatTile tone="gold" label="Pending shelters" to="/admin/shelters" value={stat('pendingShelters')} caption="Waiting for review" />
        <StatTile tone="orange" label="Suspended listings" to="/admin/listings" value={stat('suspendedListings')} caption="Hidden by moderation" />
      </div>

      <div className="dash-cards">
        <SectionCard title="Pending shelter registrations" viewAllTo="/admin/shelters" viewAllLabel="View all shelters">
          <RowList data={pendingRows}>
            {pendingRows?.map((s) => (
              <ListRow key={s.shelterId} to="/admin/shelters" title={s.organizationName}
                       meta={`${ORG_TYPE[s.organizationType] ?? s.organizationType} · Registered ${shortDate(s.createdAt)}`}
                       pill={<StatusBadge status="PENDING" />} />
            ))}
          </RowList>
          {pendingRows?.length === 0 && <EmptyState text="No shelters waiting for review." linkTo="/admin/shelters" linkText="See all shelters" />}
        </SectionCard>

        <SectionCard title="Recent moderation actions" viewAllTo="/admin/listings" viewAllLabel="View all moderation actions">
          <RowList data={recentActions}>
            {recentActions?.map((a) => {
              const action = ACTION[a.action] ?? { label: a.action, cls: '' }
              return (
                <ListRow key={a.actionId} to="/admin/listings" title={a.petName}
                         meta={`${a.adminName} · ${formatDateTime(a.createdAt)}`}
                         pill={<span className={`mod-status ${action.cls}`}>{action.label}</span>} />
              )
            })}
          </RowList>
          {recentActions?.length === 0 && <EmptyState text="No moderation actions yet." linkTo="/admin/listings" linkText="Moderate listings" />}
        </SectionCard>

        <SectionCard title="Listings by status" aside={`${stat('totalListings')} total`}>
          <ul className="dash-list dash-counts">
            {PET_STATUS.map((s) => (
              <ListRow key={s.value} showThumb={false} title={s.label}
                       pill={<strong className="dash-count">{statValue(stats, (st) => st.listingsByStatus?.[s.value] ?? 0)}</strong>} />
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Applications by status" aside={`${stat('totalApplications')} total`}>
          <ul className="dash-list dash-counts">
            {APP_STATUS.map((s) => (
              <ListRow key={s.value} showThumb={false} title={s.label}
                       pill={<strong className="dash-count">{statValue(stats, (st) => st.applicationsByStatus?.[s.value] ?? 0)}</strong>} />
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  )
}
