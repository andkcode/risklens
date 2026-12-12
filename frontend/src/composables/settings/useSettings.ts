import { reactive, watch } from 'vue';
import type { RiskMethod } from '../../types/risk';

export interface AppSettings {
  /** Calculation method preselected on the Risk screen */
  defaultMethod: RiskMethod;
  /** Notify when a portfolio crosses into the High risk zone */
  highRiskAlerts: boolean;
  /** Notify when a scheduled risk assessment finishes */
  assessmentDone: boolean;
  /** Weekly summary of value and risk changes */
  weeklyDigest: boolean;
}

const STORAGE_KEY = 'risklens.settings';

const defaults: AppSettings = {
  defaultMethod: 'HISTORICAL_VAR',
  highRiskAlerts: true,
  assessmentDone: true,
  weeklyDigest: false,
};

export function readSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      defaultMethod:
        parsed.defaultMethod === 'SCORING' || parsed.defaultMethod === 'HISTORICAL_VAR'
          ? parsed.defaultMethod
          : defaults.defaultMethod,
      highRiskAlerts: parsed.highRiskAlerts ?? defaults.highRiskAlerts,
      assessmentDone: parsed.assessmentDone ?? defaults.assessmentDone,
      weeklyDigest: parsed.weeklyDigest ?? defaults.weeklyDigest,
    };
  } catch {
    return { ...defaults };
  }
}

let state: AppSettings | null = null;

/** Shared, persisted (localStorage) application preferences. */
export function useSettings() {
  if (!state) {
    state = reactive(readSettings());
    watch(
      state,
      (value) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
        } catch {
          // Storage can be unavailable (private mode); preferences then last for the session
        }
      },
      { deep: true },
    );
  }

  function reset() {
    if (state) Object.assign(state, defaults);
  }

  return { settings: state, reset };
}
