import { useState } from 'react'

function PasswordGate({ onAuthenticated }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const correctPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

  function handleSubmit(e) {
    e.preventDefault()
    
    if (password === correctPassword) {
      localStorage.setItem('admin_authenticated', 'true')
      onAuthenticated()
    } else {
      setError('Incorrect password')
      setPassword('')
    }
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: '#0f0f0f'
    }}>
      <div style={{
        background: '#1a1a1a',
        padding: '40px',
        border: '1px solid #333',
        maxWidth: '400px',
        width: '90%'
      }}>
        <h1 style={{ 
          fontSize: '24px', 
          marginBottom: '10px',
          color: '#e5e5e5'
        }}>
          Mizan Admin Panel
        </h1>
        <p style={{ 
          marginBottom: '30px', 
          color: '#999',
          fontSize: '14px'
        }}>
          Enter password to access
        </p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoFocus
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '14px',
              background: '#0f0f0f',
              border: '1px solid #333',
              color: '#e5e5e5',
              marginBottom: '10px'
            }}
          />
          
          {error && (
            <p style={{ 
              color: '#ef5350', 
              fontSize: '14px', 
              marginBottom: '10px' 
            }}>
              {error}
            </p>
          )}
          
          <button
            type="submit"
            style={{
              width: '100%',
              padding: '12px',
              background: '#333',
              color: '#e5e5e5',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Enter
          </button>
        </form>
      </div>
    </div>
  )
}

export default PasswordGate
