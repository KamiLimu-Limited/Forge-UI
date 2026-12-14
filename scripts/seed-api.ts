// =============================================================================
// Shared helpers for the local seed scripts (dev-seed.ts, dev-seed-cohort9.ts).
//
// Reads .env.local, refuses any API that isn't on localhost, and signs in
// through the API. Local use only: nothing in the app or the build uses it.
// =============================================================================

import { existsSync, readFileSync } from 'node:fs'

export interface Page<T> {
  items: T[]
  total_pages: number
}

export interface ApiClient {
  call<T>(method: string, path: string, body?: unknown): Promise<T>
  all<T>(path: string): Promise<T[]>
}

function readEnvFile(): Record<string, string> {
  if (!existsSync('.env.local')) return {}
  const values: Record<string, string> = {}
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line)
    if (match) values[match[1]] = match[2].replace(/^["']|["']$/g, '')
  }
  return values
}

export const env: Record<string, string | undefined> = { ...readEnvFile(), ...process.env }
export const baseUrl = (env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000').replace(/\/+$/, '')
export const adminEmail = env.FORGE_ADMIN_EMAIL ?? ''
const adminPassword = env.FORGE_ADMIN_PASSWORD ?? ''

export function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

export function apiClient(token = ''): ApiClient {
  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${baseUrl}/api/v1${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const text = await res.text()
    if (!res.ok) throw new Error(`${method} ${path} failed (${res.status}): ${text}`)
    return (text ? JSON.parse(text) : undefined) as T
  }

  async function all<T>(path: string): Promise<T[]> {
    const join = path.includes('?') ? '&' : '?'
    const first = await call<Page<T>>('GET', `${path}${join}page=1&page_size=100`)
    const items = [...first.items]
    for (let page = 2; page <= first.total_pages; page++) {
      items.push(...(await call<Page<T>>('GET', `${path}${join}page=${page}&page_size=100`)).items)
    }
    return items
  }

  return { call, all }
}

export async function signIn(email: string, password: string): Promise<ApiClient> {
  const tokens = await apiClient().call<{ access_token: string }>('POST', '/auth/login', {
    email,
    password,
  })
  return apiClient(tokens.access_token)
}

// Checks the admin details and the API address, then signs in as the admin
export async function signInAsLocalAdmin(): Promise<ApiClient> {
  if (!adminEmail || !adminPassword) {
    fail(
      'Add FORGE_ADMIN_EMAIL and FORGE_ADMIN_PASSWORD to .env.local (never commit them), then run this again.'
    )
  }
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(baseUrl)) {
    fail(`Refusing to seed ${baseUrl}. This script only runs against a local API.`)
  }
  console.log(`Seeding ${baseUrl} as ${adminEmail}`)
  return signIn(adminEmail, adminPassword)
}

// "you+alias@domain" on the admin's own address
export function seedEmail(alias: string): string {
  const [local, domain] = adminEmail.split('@')
  return `${local.split('+')[0]}+${alias}@${domain}`.toLowerCase()
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10)
}
