import { Link } from 'react-router-dom'

function Layout({ children }) {
  function handleLogout() {
    localStorage.removeItem('admin_authenticated')
    window.location.reload()
  }

  return (
    <div>
      <nav>
        <ul>
          <li><Link to="/">Dashboard</Link></li>
          <li><Link to="/users">Users</Link></li>
          <li><Link to="/audit">Audit Log</Link></li>
          <li style={{ marginLeft: 'auto' }}>
            <button onClick={handleLogout} style={{ padding: '5px 15px' }}>
              Logout
            </button>
          </li>
        </ul>
      </nav>
      <div className="container">
        {children}
      </div>
    </div>
  )
}

export default Layout
