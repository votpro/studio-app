import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, type MyStudio, type Profile } from './supabase'

export interface StaffRole { studio_id: string; role: 'owner' | 'admin' | 'instructor'; studios: { name: string } | null }

interface AuthState {
  session: Session | null
  profile: Profile | null
  staff: StaffRole[]
  myStudios: MyStudio[]
  /** Hazırda seçilmiş "mənim studiyam" */
  activeStudioId: string | null
  setActiveStudio: (id: string) => void
  loading: boolean
  unread: number
  recovery: boolean
  clearRecovery: () => void
  refresh: () => Promise<void>
  refreshUnread: () => Promise<void>
}

const Ctx = createContext<AuthState>({
  session: null, profile: null, staff: [], myStudios: [], activeStudioId: null, setActiveStudio: () => {},
  loading: true, unread: 0, recovery: false,
  clearRecovery: () => {}, refresh: async () => {}, refreshUnread: async () => {},
})
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [staff, setStaff] = useState<StaffRole[]>([])
  const [myStudios, setMyStudios] = useState<MyStudio[]>([])
  // Seçilmiş salon hər istifadəçi üçün ayrıca yadda qalır (bir telefonda iki hesab ola bilər)
  const [active, setActive] = useState<string | null>(null)
  const uidRef = useRef<string | null>(null)
  const setActiveStudio = useCallback((id: string) => {
    setActive(id); try { localStorage.setItem(`active-studio:${uidRef.current}`, id) } catch { /* yalnız yaddaşda */ }
  }, [])
  const [loading, setLoading] = useState(true)
  const [unread, setUnread] = useState(0)
  const [recovery, setRecovery] = useState(false)

  const refreshUnread = useCallback(async () => {
    const { count } = await supabase.from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null)
    setUnread(count ?? 0)
  }, [])

  const loadUser = useCallback(async (s: Session | null) => {
    uidRef.current = s?.user.id ?? null
    try { setActive(s ? localStorage.getItem(`active-studio:${s.user.id}`) : null) } catch { setActive(null) }
    if (!s) { setProfile(null); setStaff([]); setMyStudios([]); return }
    const [p, st, ms] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle(),
      supabase.from('studio_staff').select('studio_id, role, studios(name)').eq('user_id', s.user.id),
      supabase.from('studio_members').select('studio_id, joined_at, studios(*)').eq('user_id', s.user.id).order('joined_at'),
    ])
    setProfile((p.data as Profile) ?? null)
    setStaff((st.data as unknown as StaffRole[]) ?? [])
    setMyStudios((ms.data as unknown as MyStudio[]) ?? [])
    void refreshUnread()
  }, [refreshUnread])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session)
      await loadUser(data.session)
      setLoading(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((e, s) => {
      if (e === 'PASSWORD_RECOVERY') setRecovery(true)
      if (e === 'TOKEN_REFRESHED' || e === 'INITIAL_SESSION') { setSession(s); return }
      // supabase-js tövsiyəsi: callback daxilində await etməmək.
      // Profil və studiyalar yüklənənədək yüklənmə ekranı göstərilir (onboarding "yanıb-sönməsin").
      setTimeout(() => {
        setLoading(true)
        void loadUser(s).then(() => { setSession(s); setLoading(false) })
      }, 0)
    })
    return () => sub.subscription.unsubscribe()
  }, [loadUser])

  useEffect(() => {
    if (!session) return
    const t = setInterval(() => void refreshUnread(), 30_000)
    return () => clearInterval(t)
  }, [session, refreshUnread])

  const refresh = useCallback(() => loadUser(session), [loadUser, session])

  return <Ctx.Provider value={{
    session, profile, staff, myStudios,
    activeStudioId: myStudios.some(m => m.studio_id === active) ? active : (myStudios[0]?.studio_id ?? null),
    setActiveStudio, loading, unread, recovery, clearRecovery: () => setRecovery(false), refresh, refreshUnread }}>{children}</Ctx.Provider>
}
