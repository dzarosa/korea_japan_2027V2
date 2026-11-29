import type {
  CostData,
  ExpenseStatus,
  Session,
  StatusInfo,
  SyncStatus,
  Totals,
  User,
} from './types';

// Benutzer & Konfiguration
export const USERS: User[] = [
  { name: 'Dariusz Zarosa', pass: 'dzarosa2026', role: 'user' },
  { name: 'Test', pass: 'test', role: 'user' },
  { name: 'Administrator', pass: 'admin', role: 'admin' },
];

const COST_APP_KEY = 'dcw_costs_v6';
const COST_SESSION_KEY = 'dcw_cost_session_v6';
const VISITED_KEY = 'dcw_visited_v1';
const SYNC_KEY = 'dcw_last_sync_v1';
const GAS_URL = 'https://script.google.com/macros/s/AKfycbz_fe4Xf5UXXzUpdV9TiSKSJriuXDU5spJi_17E9qWpNvrxjjhiDKG5_CzVqYdcp2znow/exec';

type VisitedData = Record<string, boolean>;

//Hilfsfunktionen

/* Liest JSON sicher aus localStorage */
function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

//Stellt sicher, dass Kosten-Daten immer eine gültige Struktur haben 
function normaliseCostData(value: unknown): CostData {
  const candidate = (value && typeof value === 'object' ? value : {}) as Partial<CostData>;
  return {
    expenses: Array.isArray(candidate.expenses) ? candidate.expenses : [],
    transfers: Array.isArray(candidate.transfers) ? candidate.transfers : [],
    currency: candidate.currency ?? 'EUR',
    lastModified: candidate.lastModified,
    modifiedBy: candidate.modifiedBy,
  };
}

/* Gibt eine Fehlermeldung zurück */
function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unbekannter Fehler';
}

//Besuchte Orte

export function getVisitedData(): VisitedData {
  return readJSON<VisitedData>(VISITED_KEY, {});
}

export function saveVisitedData(data: VisitedData): void {
  localStorage.setItem(VISITED_KEY, JSON.stringify(data));
}

export function isVisited(place: string): boolean {
  return getVisitedData()[place] === true;
}

// Session & Login

export function getSession(): Session {
  return readJSON<Session>(COST_SESSION_KEY, {});
}

export function setSession(session: Session): void {
  localStorage.setItem(COST_SESSION_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  localStorage.removeItem(COST_SESSION_KEY);
}

// Überprüfung der User-Anmeldeinformationen
export function pruefeLogin(name: string, pass: string): User | undefined {
    return USERS.find((entry) => entry.name === name && entry.pass === pass);
}

// Kosten-Daten (localStorage)

export function getCostData(): CostData {
  return normaliseCostData(readJSON<unknown>(COST_APP_KEY, {}));
}

export function saveCostData(data: CostData): void {
  localStorage.setItem(COST_APP_KEY, JSON.stringify(normaliseCostData(data)));
}

// Sync-Status

function getSyncStatus(): SyncStatus {
  return readJSON<SyncStatus>(SYNC_KEY, {});
}

function setSyncStatus(status: SyncStatus): void {
  localStorage.setItem(SYNC_KEY, JSON.stringify(status));
}

/* Zeigt an, wann zuletzt synchronisiert wurde */
export function renderSyncStatus(): string {
  const status = getSyncStatus();
  if (!status.lastSync) return '';
  const date = new Date(status.lastSync).toLocaleString('de-DE');
  return `<small class="sync-status">Zuletzt synchronisiert: ${date}</small>`;
}

// Benutzerliste (ohne Administratoren)
export function teilnehmerNamen(exclude = ''): string[] {
    return USERS.filter((user) => user.role === 'user' && user.name !== exclude).map(
        (user) => user.name,
    );
}

// Berechnung von Gesamtkosten pro Person
export function calcTotals(data: CostData): Totals {
    const total = data.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const participantCount = Math.max(USERS.filter((user) => user.role === 'user').length, 1);
    const paid: Record<string, number> = {};
    USERS.forEach((user) => {
        paid[user.name] = 0;
    });
    data.expenses.forEach((expense) => {
        paid[expense.payer] = (paid[expense.payer] ?? 0) + expense.amount;
    });
    return { total, perPerson: total / participantCount, paid };
}

// Beitragsforrmate für Zahlen und Datum
export function fmt(value: number | string): string {
    const numeric = typeof value === 'number' ? value : Number.parseFloat(value);
    return (Number.isFinite(numeric) ? numeric : 0).toFixed(2).replace('.', ',');
}
export function todayStr(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
        date.getDate(),
    ).padStart(2, '0')}`;
}

// Status von Kosten
export function getStatusInfo(status: ExpenseStatus): StatusInfo {
    const statuses: Record<ExpenseStatus, StatusInfo> = {
        offen: { cls: 'status-bar', label: 'Bar vor Ort' },
        offen_überweisung: { cls: 'status-ueber', label: 'Überweisung offen' },
        bezahlt: { cls: 'status-paid', label: 'Bezahlt' },
        bezahlt_überweisung: { cls: 'status-paid', label: 'Bezahlt, Überweisung' },
    };
    return statuses[status] ?? statuses.offen;
}
// Wechseln zum nächsten Status
export function nextStatus(status: ExpenseStatus): ExpenseStatus {
    const order: ExpenseStatus[] = ['offen', 'offen_überweisung', 'bezahlt', 'bezahlt_überweisung'];
    return order[(order.indexOf(status) + 1) % order.length];
}