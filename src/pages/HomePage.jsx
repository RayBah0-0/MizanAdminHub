function HomePage() {
  return (
    <div>
      <div className="page-header">
        <h1>Mizan Admin Dashboard</h1>
      </div>

      <div className="user-details">
        <h2>Access Granted</h2>
        <dl>
          <dt>Status:</dt>
          <dd>Authenticated</dd>
          <dt>Access Level:</dt>
          <dd>Full Admin</dd>
        </dl>
      </div>

      <div className="user-details">
        <h2>Quick Links</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          <li style={{ marginBottom: '10px' }}>
            <a href="/users">View Users List</a> - Browse all users
          </li>
          <li style={{ marginBottom: '10px' }}>
            <a href="/audit">View Audit Log</a> - Review moderator actions
          </li>
        </ul>
      </div>

      <div style={{ marginTop: '30px', padding: '15px', background: '#fff3cd', border: '1px solid #ffc107' }}>
        <strong>Note:</strong> This is an internal admin panel. All actions are logged.
      </div>
    </div>
  )
}

export default HomePage
