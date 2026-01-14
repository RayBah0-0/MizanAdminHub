import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3002'

function AuditLogPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API_URL}/api/mod/audit/logs`)
      .then(r => r.json())
      .then(data => {
        setLogs(data.logs || [])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="loading">Loading...</div>

  return (
    <div>
      <div className="page-header">
        <h1>Audit Log ({logs.length})</h1>
      </div>

      {logs.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Moderator</th>
              <th>Action</th>
              <th>Target User</th>
              <th>Reason</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, index) => (
              <tr key={index}>
                <td>{new Date(log.timestamp).toLocaleString()}</td>
                <td>{log.moderator}</td>
                <td>{log.action}</td>
                <td>{log.target_user_id}</td>
                <td>{log.reason}</td>
                <td>{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p>No audit logs</p>}
    </div>
  )
}

export default AuditLogPage
