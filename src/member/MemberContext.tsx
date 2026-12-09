import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  countsAgainstRights,
  demoMember,
  NIGHTS_PER_WEEK,
  seedRequests,
  type StayRequest,
} from '../data/demoMember'
import { getPackage } from '../data/packages'
import { readStore, removeStore, writeStore } from '../storage'
import { todayISO } from '../dates'

const REQ_KEY = 'bdvc-demo-requests-v1'
const SESSION_KEY = 'bdvc-demo-session-v1'

export interface NewRequestInput {
  villaId: string
  checkIn: string
  adults: number
  children: number
  note: string
}

interface MemberState {
  signedIn: boolean
  signIn: () => void
  signOut: () => void
  requests: StayRequest[]
  createRequest: (input: NewRequestInput) => StayRequest
  cancelRequest: (id: string) => void
  resetDemo: () => void
  rights: {
    perYear: number
    confirmed: number
    pending: number
    remaining: number
  }
}

const Ctx = createContext<MemberState | null>(null)

export function MemberProvider({ children }: { children: ReactNode }) {
  const [signedIn, setSignedIn] = useState(() => readStore(SESSION_KEY, false))
  const [requests, setRequests] = useState<StayRequest[]>(() =>
    readStore(REQ_KEY, seedRequests),
  )

  const persist = useCallback((next: StayRequest[]) => {
    setRequests(next)
    writeStore(REQ_KEY, next)
  }, [])

  const signIn = useCallback(() => {
    setSignedIn(true)
    writeStore(SESSION_KEY, true)
  }, [])

  const signOut = useCallback(() => {
    setSignedIn(false)
    removeStore(SESSION_KEY)
  }, [])

  const createRequest = useCallback(
    (input: NewRequestInput) => {
      const maxNo = requests.reduce((m, r) => Math.max(m, Number(r.id.split('-')[1]) || 0), 1000)
      const req: StayRequest = {
        id: `TLP-${maxNo + 1}`,
        nights: NIGHTS_PER_WEEK,
        status: 'pending',
        createdAt: todayISO(),
        ...input,
      }
      persist([req, ...requests])
      return req
    },
    [requests, persist],
  )

  const cancelRequest = useCallback(
    (id: string) =>
      persist(
        requests.map((r) =>
          r.id === id && r.status === 'pending' ? { ...r, status: 'cancelled' as const } : r,
        ),
      ),
    [requests, persist],
  )

  const resetDemo = useCallback(() => persist(seedRequests), [persist])

  const rights = useMemo(() => {
    const perYear = getPackage(demoMember.packageId).weeksPerYear
    const inYear = requests.filter(
      (r) => r.checkIn.startsWith(String(demoMember.usageYear)) && countsAgainstRights(r.status),
    )
    const confirmed = inYear.filter((r) => r.status === 'confirmed').length
    const pending = inYear.filter((r) => r.status === 'pending').length
    return { perYear, confirmed, pending, remaining: Math.max(0, perYear - confirmed - pending) }
  }, [requests])

  const value = useMemo(
    () => ({ signedIn, signIn, signOut, requests, createRequest, cancelRequest, resetDemo, rights }),
    [signedIn, signIn, signOut, requests, createRequest, cancelRequest, resetDemo, rights],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useMember() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useMember outside MemberProvider')
  return v
}
