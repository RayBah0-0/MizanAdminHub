import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import ConfirmationModal from '../components/ConfirmationModal'

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002'

function UserDetailPage() {
  const { id } = useParams()
  const [user, setUser] = useState(null)
  const [activity, setActivity] = useState([])
  const [premiumHistory, setPremiumHistory] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [showModal, setShowModal] = useState(false)
  const [modalAction, setModalAction] = useState(null)
  const [reason, setReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/mod/users/${id}/details`).then(r => r.json()),
      fetch(`${API_URL}/api/mod/users/${id}/activity`).then(r => r.json()),
      fetch(`${API_URL}/api/mod/users/${id}/premium-history`).then(r => r.json()),
    ])
      .then(([details, act, hist]) => {
        setUser(details.user)
        setActivity(act.activity || [])
        setPremiumHistory(hist.history || [])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [id])

  function handleAction() {
    if (!reason.trim()) {
      alert('Reason is required')
      return
    }
    setActionLoading(true)
    
    const endpoint = modalAction === 'grant' ? 'grant-premium' : 'revoke-premium'
    fetch(`${API_URL}/api/mod/users/${id}/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    })
      .then(r => r.json())
      .then(() => {
        alert(`Premium ${modalAction === 'grant' ? 'granted' : 'revoked'} successfully`)
        setShowModal(false)
        setReason('')
        window.location.reload()
      })
      .catch(err => alert(`Error: ${err.message}`))
      .finally(() => setActionLoading(false))
  }

  if (loading) return <div className="loading">Loading...</div>
  
  if (!user) {
    return (
      <div>
        <div className="page-header">
          <h1>User Not Found</h1>
        </div>
        <Link to="/users">← Back to Users</Link>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>User Details</h1>
        <Link to="/users">← Back to Users</Link>
      </div>

      <div className="user-details">
        <h2>Basic Information</h2>
        <dl>
          <dt>User ID:</dt>
          <dd>{user.id}</dd>
          <dt>Clerk ID:</dt>
          <dd>{user.clerk_id}</dd>
          <dt>Email:</dt>
          <dd>{user.email || 'N/A'}</dd>
          <dt>Username:</dt>
          <dd>{user.username || 'N/A'}</dd>
          <dt>Premium Status:</dt>
          <dd>{user.is_premium ? 'Active' : 'Inactive'}</dd>
          <dt>Created At:</dt>
          <dd>{user.created_at ? new Date(user.created_at).toLocaleString() : 'N/A'}</dd>
        </dl>

        <div className="actions">
          <button onClick={() => { setModalAction('grant'); setShowModal(true) }} className="primary">
            Grant Premium
          </button>
          <button onClick={() => { setModalAction('revoke'); setShowModal(true) }} className="danger">
            Revoke Premium
          </button>
        </div>
      <div className="user-details">
        <h2>Recent Activity ({activity.length})</h2>
        {activity.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {activity.map((item, i) => (
                <tr key={i}>
                  <td>{new Date(item.timestamp).toLocaleString()}</td>
                  <td>{item.action}</td>
                  <td>{item.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No activity</p>}
      </div>

      <div className="user-details">
        <h2>Premium History ({premiumHistory.length})</h2>
        {premiumHistory.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Action</th>
                <th>Source</th>
                <th>Reason</th>
                <th>Moderator</th>
              </tr>
            </thead>
            <tbody>
              {premiumHistory.map((item, i) => (
                <tr key={i}>
                  <td>{new Date(item.date).toLocaleString()}</td>
                  <td>{item.action}</td>
                  <td>{item.source}</td>
                  <td>{item.reason}</td>
                  <td>{item.moderator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p>No premium history</p>}
      </div>

      </div>

      {showModal && (
        <ConfirmationModal
          title={modalAction === 'grant' ? 'Grant Premium' : 'Revoke Premium'}
          message={`You are about to ${modalAction} premium access.`}
          onConfirm={handleAction}
          onCancel={() => { setShowModal(false); setReason('') }}
          loading={loading}
          requireReason={true}
          reason={reason}
          onReasonChange={setReason}
        />
      )}
    </div>
  )
}

export default UserDetailPage
