const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

/**
 * Helper to call admin API endpoints
 * All endpoints are under /api/mod/*
 */
async function callModAPI(endpoint, options = {}) {
  const url = `${API_BASE_URL}/api/mod${endpoint}`
  
  // Get Clerk session token from window.__clerk_session_token
  // This is set by Clerk when user is signed in
  let sessionToken = null
  try {
    if (window.Clerk) {
      sessionToken = await window.Clerk.session?.getToken()
    }
  } catch (err) {
    console.error('Failed to get Clerk token:', err)
  }
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` }),
      ...options.headers,
    },
    credentials: 'include', // Include cookies for Clerk session
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || `API Error: ${response.status}`)
  }

  return response.json()
}

/**
 * Check if current user has mod access
 */
export async function checkModStatus() {
  return callModAPI('/check-status')
}

/**
 * Get list of users
 */
export async function getUsersList() {
  return callModAPI('/users/list')
}

/**
 * Get user details by ID
 */
export async function getUserDetails(userId) {
  return callModAPI(`/users/${userId}/details`)
}

/**
 * Get user activity by ID
 */
export async function getUserActivity(userId) {
  return callModAPI(`/users/${userId}/activity`)
}

/**
 * Get user premium history by ID
 */
export async function getUserPremiumHistory(userId) {
  return callModAPI(`/users/${userId}/premium-history`)
}

/**
 * Grant premium to user
 */
export async function grantPremium(userId, reason) {
  return callModAPI(`/users/${userId}/grant-premium`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

/**
 * Revoke premium from user
 */
export async function revokePremium(userId, reason) {
  return callModAPI(`/users/${userId}/revoke-premium`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

/**
 * Get audit logs
 */
export async function getAuditLogs() {
  return callModAPI('/audit/logs')
}
