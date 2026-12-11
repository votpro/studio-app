import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const DEMO = import.meta.env.VITE_DEMO === '1'
/** Admin paneli ayrıca sessiya saxlayır: istifadəçi girişi ilə qarışmır */
export const IS_ADMIN_APP = (globalThis as { __APP__?: string }).__APP__ === 'admin'
const storageKey = IS_ADMIN_APP ? 'studio-admin-auth' : 'studio-user-auth'
export const configured = DEMO || Boolean(url && key)

// localStorage bəzən əlçatan olmur (gizli pəncərə, bloklanmış sayt məlumatı)
const mem = new Map<string, string>()
const safeStorage = {
  getItem: (k: string) => { try { return localStorage.getItem(k) } catch { return mem.get(k) ?? null } },
  setItem: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { mem.set(k, v) } },
  removeItem: (k: string) => { try { localStorage.removeItem(k) } catch { mem.delete(k) } },
}

export const supabase = DEMO
  ? createClient('https://demo.studio.local', 'demo-anon-key', {
      auth: { storage: safeStorage, persistSession: true, storageKey },
      global: { fetch: (...a) => import('./demo').then(m => m.demoFetch(...a)) },
    })
  : createClient(url || 'http://localhost:54321', key || 'missing-key', { auth: { storage: safeStorage, storageKey } })

export type BookingStatus =
  | 'booked' | 'confirmed' | 'waitlist' | 'cancelled' | 'late_cancel' | 'attended' | 'no_show'

export interface Studio {
  id: string; name: string; address: string | null; phone: string | null; instagram: string | null
  timezone: string; cancel_cutoff_hours: number; require_confirmation: boolean; confirm_deadline_hours: number
  is_verified: boolean
  self_checkin: boolean
}
export interface ScheduleRow {
  id: string; title: string; kind: string; instructor: string | null; room: string | null
  description: string | null; level: string
  starts_at: string; duration_min: number; capacity: number; is_cancelled: boolean
  taken: number; waitlist: number; my_status: BookingStatus | null; my_booking_id: string | null
}
export interface Plan {
  id: string; studio_id: string; name: string; credits: number | null; valid_days: number; price: number; is_active: boolean
}
export interface Membership {
  id: string; user_id: string; studio_id: string; name: string; credits_total: number | null; credits_used: number
  starts_on: string; expires_on: string; frozen_until: string | null; amount_paid: number; payment_method: string
  created_at: string
}
export interface Profile {
  id: string; full_name: string; phone: string | null; email: string | null
  birth_date?: string | null; health_note?: string | null; health_consent?: boolean
}
export interface MyStudio { studio_id: string; joined_at: string; studios: Studio }
export interface Notification { id: string; title: string; body: string | null; link: string | null; created_at: string; read_at: string | null }

/** Supabase RPC xətasını oxunaqlı mətnə çevirir */
export function errText(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: string }).message)
  return 'Xəta baş verdi'
}
