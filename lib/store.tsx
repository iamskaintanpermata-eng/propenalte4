'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import {
  SEED_REPORTS,
  nearestArea,
  type Evaluation,
  type HistoryEntry,
  type Priority,
  type Report,
  type ReportType,
  type Status,
} from './data'

const STORAGE_KEY = 'ecogis-unand-state-v2'
const LEGACY_STORAGE_KEY = 'ecogis-unand-state-v1'
const LEGACY_DEMO_REPORT_IDS = new Set([
  'ECO-0001',
  'ECO-0002',
  'ECO-0003',
  'ECO-0004',
  'ECO-0005',
  'ECO-0006',
  'ECO-0007',
  'ECO-0008',
])
const LEGACY_OFFICER_NAMES: Record<string, string> = {
  'Rahmat Hidayat': 'intaia',
  'Siti Aisyah': 'nn',
  'Andi Saputra': 'alimu',
}

function updateLegacyOfficerNames(text: string) {
  return Object.entries(LEGACY_OFFICER_NAMES).reduce(
    (updated, [oldName, newName]) => updated.split(oldName).join(newName),
    text,
  )
}

interface State {
  reports: Report[]
  evaluations: Record<string, Evaluation>
  evaluationHistory: Evaluation[]
}

const INITIAL_EVALUATIONS: Record<string, Evaluation> = {}

const DEFAULT_STATE: State = {
  reports: SEED_REPORTS,
  evaluations: INITIAL_EVALUATIONS,
  evaluationHistory: [],
}

type Action =
  | { type: 'hydrate'; state: State }
  | { type: 'add'; report: Report }
  | { type: 'transition'; id: string; status: Status; entry: HistoryEntry; patch?: Partial<Report> }
  | { type: 'patch'; id: string; patch: Partial<Report> }
  | { type: 'evaluate'; evaluation: Evaluation }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return action.state
    case 'add':
      return { ...state, reports: [action.report, ...state.reports] }
    case 'transition':
      return {
        ...state,
        reports: state.reports.map((r) =>
          r.id === action.id
            ? { ...r, ...action.patch, status: action.status, history: [...r.history, action.entry] }
            : r,
        ),
      }
    case 'patch':
      return {
        ...state,
        reports: state.reports.map((r) => (r.id === action.id ? { ...r, ...action.patch } : r)),
      }
    case 'evaluate':
      return {
        ...state,
        evaluations: { ...state.evaluations, [action.evaluation.areaId]: action.evaluation },
        evaluationHistory: [action.evaluation, ...state.evaluationHistory],
      }
  }
}

export interface NewReportInput {
  email: string
  lat: number
  lng: number
  type: ReportType
  description: string
  photo: string
}

interface StoreValue extends State {
  submitReport: (input: NewReportInput) => string
  verifyReport: (id: string, priority: Priority, note: string) => void
  rejectReport: (id: string, note: string) => void
  setPriority: (id: string, priority: Priority) => void
  assignOfficer: (id: string, officerId: string, officerName: string) => void
  recordOfficerUpdate: (id: string, officerName: string, note: string, visibleToReporter?: boolean) => void
  completeReport: (id: string, note: string, proofPhoto: string | null) => void
  saveEvaluation: (evaluation: Evaluation) => void
}

const StoreContext = createContext<StoreValue | null>(null)

const now = () => new Date().toISOString()

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, DEFAULT_STATE)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const currentRaw = window.localStorage.getItem(STORAGE_KEY)
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY)
      const raw = currentRaw ?? legacyRaw
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<State>
        if (Array.isArray(parsed.reports) && parsed.evaluations && typeof parsed.evaluations === 'object') {
          const nextState: State = {
            reports: parsed.reports
              .filter((report) => currentRaw || !LEGACY_DEMO_REPORT_IDS.has(report.id))
              .map((report) => ({
                ...report,
                history: report.history.map((entry) => ({
                  ...entry,
                  actor: updateLegacyOfficerNames(entry.actor),
                  note: updateLegacyOfficerNames(entry.note),
                })),
              })),
            evaluations: parsed.evaluations,
            evaluationHistory: Array.isArray(parsed.evaluationHistory) ? parsed.evaluationHistory : [],
          }
          dispatch({
            type: 'hydrate',
            state: nextState,
          })
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState))
          window.localStorage.removeItem(LEGACY_STORAGE_KEY)
        }
      }
    } catch {
      // Ignore malformed localStorage entries and fall back to seed data
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated])

  const submitReport = useCallback(
    (input: NewReportInput) => {
      const maxNum = state.reports.reduce((max, r) => {
        const num = Number.parseInt(r.id.replace('ECO-', ''), 10)
        return Number.isFinite(num) && num > max ? num : max
      }, 0)
      const id = `ECO-${String(maxNum + 1).padStart(4, '0')}`
      const at = now()
      dispatch({
        type: 'add',
        report: {
          ...input,
          id,
          areaId: nearestArea(input.lat, input.lng).id,
          createdAt: at,
          status: 'menunggu',
          priority: null,
          officerId: null,
          proofPhoto: null,
          history: [{ at, status: 'menunggu', note: 'Laporannya udah masuk.', actor: 'Sistem', visibleToReporter: true }],
        },
      })
      return id
    },
    [state.reports],
  )

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      submitReport,
      verifyReport: (id, priority, note) =>
        dispatch({
          type: 'transition',
          id,
          status: 'diverifikasi',
          patch: { priority },
          entry: { at: now(), status: 'diverifikasi', note: note || 'Laporannya valid dan udah terverifikasi.', actor: 'Admin', visibleToReporter: true },
        }),
      rejectReport: (id, note) =>
        dispatch({
          type: 'transition',
          id,
          status: 'ditolak',
          entry: { at: now(), status: 'ditolak', note: note || 'Data laporannya belum lengkap, jadi belum bisa diproses.', actor: 'Admin', visibleToReporter: true },
        }),
      setPriority: (id, priority) => dispatch({ type: 'patch', id, patch: { priority } }),
      assignOfficer: (id, officerId, officerName) =>
        dispatch({
          type: 'transition',
          id,
          status: 'ditugaskan',
          patch: { officerId },
          entry: { at: now(), status: 'ditugaskan', note: `${officerName} udah ditugasin ke lokasi.`, actor: 'Admin', visibleToReporter: true },
        }),
      recordOfficerUpdate: (id, officerName, note, visibleToReporter = true) =>
        dispatch({
          type: 'transition',
          id,
          status: 'ditangani',
          entry: {
            at: now(),
            status: 'ditangani',
            note: note || 'Petugas udah mulai menangani lokasi.',
            actor: officerName,
            visibleToReporter,
          },
        }),
      completeReport: (id, note, proofPhoto) =>
        dispatch({
          type: 'transition',
          id,
          status: 'selesai',
          patch: { proofPhoto },
          entry: { at: now(), status: 'selesai', note: note || 'Laporannya udah selesai ditangani.', actor: 'Admin', visibleToReporter: true },
        }),
      saveEvaluation: (evaluation) => dispatch({ type: 'evaluate', evaluation }),
    }),
    [state, submitReport],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useReports() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useReports must be used inside ReportsProvider')
  return ctx
}
