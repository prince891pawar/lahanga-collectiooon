import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [authorizationError, setAuthorizationError] = useState('')

  useEffect(() => {
    if (!supabase) { setLoading(false); return undefined }
    let active = true
    let requestId = 0

    const applySession = async (session) => {
      const currentRequest = ++requestId
      const nextUser = session?.user || null
      setUser(nextUser)
      setIsAdmin(false)
      setAuthorizationError('')
      if (!nextUser) { setLoading(false); return }
      setLoading(true)
      const { data, error } = await supabase.from('admin_users').select('user_id').eq('user_id', nextUser.id).maybeSingle()
      if (!active || currentRequest !== requestId) return
      if (error) setAuthorizationError(error.message)
      setIsAdmin(Boolean(data?.user_id) && !error)
      setLoading(false)
    }

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) { setAuthorizationError(error.message); setLoading(false); return }
      void applySession(data.session)
    }).catch((error) => { if (active) { setAuthorizationError(error.message); setLoading(false) } })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer role lookup until after the auth callback has returned.
      setTimeout(() => { if (active) void applySession(session) }, 0)
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [])

  const value = useMemo(() => ({ user, isAdmin, loading, authorizationError, supabaseConfigured: Boolean(supabase) }), [user, isAdmin, loading, authorizationError])
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider')
  return context
}
