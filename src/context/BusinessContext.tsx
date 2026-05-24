import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import type { BusinessSettings } from '@/types'

interface BusinessContextValue {
  business: BusinessSettings | null
  loading: boolean
  isOwner: boolean
  refresh: () => Promise<void>
}

const BusinessContext = createContext<BusinessContextValue | null>(null)

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth()
  const [business, setBusiness] = useState<BusinessSettings | null>(null)
  const [loading, setLoading] = useState(true)

  const isOwner = profile?.role === 'therapist' && !profile?.business_id

  const refresh = useCallback(async () => {
    if (!profile) {
      setBusiness(null)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      if (profile.role === 'therapist') {
        const query = profile.business_id
          ? supabase.from('business_settings').select('*').eq('id', profile.business_id)
          : supabase.from('business_settings').select('*').eq('owner_id', profile.id)
        const { data } = await query.maybeSingle()
        setBusiness(data ?? null)
      } else {
        // Client: load the first available business (single-tenant)
        const { data } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at')
          .limit(1)
        setBusiness(data?.[0] ?? null)
      }
    } catch {
      setBusiness(null)
    }
    setLoading(false)
  }, [profile?.id, profile?.role, profile?.business_id])

  useEffect(() => {
    refresh()
  }, [refresh])

  return (
    <BusinessContext.Provider value={{ business, loading, isOwner, refresh }}>
      {children}
    </BusinessContext.Provider>
  )
}

export function useBusiness() {
  const ctx = useContext(BusinessContext)
  if (!ctx) throw new Error('useBusiness must be used within BusinessProvider')
  return ctx
}
