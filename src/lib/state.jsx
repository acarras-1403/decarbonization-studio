// Session state, spec Section 5: lever selections and edits, the scenario and
// the method toggles live in React state only. No database, no browser
// storage — "Reset all" restores the defaults and closing the tab discards
// everything.

import { createContext, useContext, useMemo, useReducer } from 'react'
import { COMPANY } from '../data/company.js'
import { defaultLeverState, LEVER_BY_ID } from '../data/levers.js'
import { buildModel } from './engine.js'

const StudioContext = createContext(null)

function initialState() {
  return {
    growth: COMPANY.revenueGrowthDefault,
    adjust: {},
    selected: [],
    methods: [],
    levers: defaultLeverState(),
    // Kanban status overrides, lever id -> status. Builder override of spec
    // Section 12 "editable project management": the board can be dragged, but
    // only for this visit. Empty means every project shows its library status.
    statuses: {},
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'toggleLever': {
      const has = state.selected.includes(action.id)
      return {
        ...state,
        selected: has
          ? state.selected.filter((x) => x !== action.id)
          : [...state.selected, action.id],
      }
    }
    case 'setSelected':
      return { ...state, selected: [...new Set(action.ids)] }
    case 'selectMany':
      return { ...state, selected: [...new Set([...state.selected, ...action.ids])] }
    case 'clearSelected':
      return { ...state, selected: [] }
    case 'editLever':
      return {
        ...state,
        levers: {
          ...state.levers,
          [action.id]: { ...state.levers[action.id], [action.field]: action.value },
        },
      }
    case 'resetLever': {
      const d = LEVER_BY_ID[action.id]
      return {
        ...state,
        levers: {
          ...state.levers,
          [action.id]: {
            reduction: d.reduction,
            startYear: d.startYear,
            investment: d.investment,
            savings: d.savings,
            control: d.control,
            horizon: d.horizon,
          },
        },
      }
    }
    case 'setLeverStatus':
      return { ...state, statuses: { ...state.statuses, [action.id]: action.status } }
    case 'resetStatuses':
      return { ...state, statuses: {} }
    case 'setGrowth':
      return { ...state, growth: action.value }
    case 'setAdjust':
      return { ...state, adjust: { ...state.adjust, [action.id]: action.value } }
    case 'resetScenario':
      return { ...state, growth: COMPANY.revenueGrowthDefault, adjust: {} }
    case 'toggleMethod': {
      const has = state.methods.includes(action.id)
      return {
        ...state,
        methods: has ? state.methods.filter((x) => x !== action.id) : [...state.methods, action.id],
      }
    }
    case 'resetMethods':
      return { ...state, methods: [] }
    case 'resetAll':
      return initialState()
    default:
      return state
  }
}

export function StudioProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const model = useMemo(() => buildModel(state), [state])
  const value = useMemo(() => ({ state, dispatch, model }), [state, model])
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}

export function useStudio() {
  const ctx = useContext(StudioContext)
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider')
  return ctx
}
