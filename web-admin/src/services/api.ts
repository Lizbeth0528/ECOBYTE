
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

const TOKEN_KEY = 'ecobyte_access_token'

// ==============================
// TIPOS DE AUTENTICACIÓN
// ==============================

export interface LoginResponse {
  access_token: string
  token_type: string
}

export interface User {
  id: number
  username: string
  full_name: string
  email: string | null
  role: 'ADMIN' | 'DRIVER'
  is_active: boolean
}

// ==============================
// TIPOS DE ADMINISTRACIÓN
// ==============================

export interface UserCreate {
  username: string
  full_name: string
  email?: string | null
  password: string
  role: 'ADMIN' | 'DRIVER'
}

export interface UserUpdate {
  username?: string
  full_name?: string
  email?: string | null
  password?: string
  role?: 'ADMIN' | 'DRIVER'
  is_active?: boolean
}

// ==============================
// GESTIÓN DEL TOKEN
// ==============================

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function saveToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  sessionStorage.removeItem(TOKEN_KEY)
}

// ==============================
// CLIENTE HTTP
// ==============================

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken()

  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  if (options.body) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get('content-type')
  const data = contentType?.includes('application/json')
    ? await response.json()
    : await response.text()

  if (!response.ok) {
    const detail =
      typeof data === 'object' && data !== null
        ? data.detail || data.message || data.code
        : data

    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg || JSON.stringify(item)).join(', ')
          : `Error HTTP ${response.status}`

    throw new Error(message || `Error HTTP ${response.status}`)
  }

  return data as T
}

// ==============================
// AUTENTICACIÓN
// ==============================

export async function login(
  username: string,
  password: string,
): Promise<LoginResponse> {
  const result = await request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })

  saveToken(result.access_token)
  return result
}

export function getCurrentUser(): Promise<User> {
  return request<User>('/auth/me')
}

export function logout(): void {
  clearToken()
}

// ==============================
// ADMINISTRACIÓN DE USUARIOS
// ==============================

// Listar usuarios con paginación.
export function getUsers(
  skip = 0,
  limit = 50,
): Promise<User[]> {
  return request<User[]>(`/users?skip=${skip}&limit=${limit}`)
}

// Consultar un usuario por ID.
export function getUser(userId: number): Promise<User> {
  return request<User>(`/users/${userId}`)
}

// Crear un usuario.
export function createUser(
  userData: UserCreate,
): Promise<User> {
  return request<User>('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  })
}

// Actualizar parcialmente un usuario.
export function updateUser(
  userId: number,
  userData: UserUpdate,
): Promise<User> {
  return request<User>(`/users/${userId}`, {
    method: 'PATCH',
    body: JSON.stringify(userData),
  })
}

// Desactivar una cuenta sin eliminarla.
export function deactivateUser(
  userId: number,
): Promise<User> {
  return request<User>(`/users/${userId}/deactivate`, {
    method: 'PATCH',
  })
}

// ==============================
// GESTIÓN DE CONTENEDORES
// ==============================

export interface Container {
  id: number
  container_code: string
  device_id: string
  latitude: number | null
  longitude: number | null
  fill_level: number | null
  fill_status: 'AVAILABLE' | 'NEAR_FULL' | 'FULL' | 'UNKNOWN'
  lock_status: 'LOCKED' | 'UNLOCKED' | 'UNKNOWN'
  last_seen_at: string | null
  created_at: string
  updated_at: string
  is_active: boolean
}

export interface ContainerCreate {
  container_code: string
  device_id: string
  latitude?: number | null
  longitude?: number | null
}

export interface ContainerUpdate {
  latitude?: number | null
  longitude?: number | null
}

export function getContainers(): Promise<Container[]> {
  return request<Container[]>('/containers')
}

export function getContainer(containerId: number): Promise<Container> {
  return request<Container>(`/containers/${containerId}`)
}

export function createContainer(
  containerData: ContainerCreate,
): Promise<Container> {
  return request<Container>('/containers', {
    method: 'POST',
    body: JSON.stringify(containerData),
  })
}

export function updateContainer(
  containerId: number,
  containerData: ContainerUpdate,
): Promise<Container> {
  return request<Container>(`/containers/${containerId}`, {
    method: 'PATCH',
    body: JSON.stringify(containerData),
  })
}

export function deactivateContainer(
  containerId: number,
): Promise<Container> {
  return request<Container>(`/containers/${containerId}/deactivate`, {
    method: 'PATCH',
  })
}

export function activateContainer(
  containerId: number,
): Promise<Container> {
  return request<Container>(`/containers/${containerId}/activate`, {
    method: 'PATCH',
  })
}
// ==============================
// GESTIÓN DE CAMIONES
// ==============================

export interface Truck {
  id: number
  truck_code: string
  device_id: string
  driver_id: number | null
  latitude: number | null
  longitude: number | null
  last_location_at: string | null
  created_at: string
  updated_at: string
  is_active: boolean
}

export interface TruckCreate {
  truck_code: string
  device_id: string
  driver_id?: number | null
}

export interface TruckUpdate {
  driver_id?: number | null
}

// Listar camiones.
export function getTrucks(
  skip = 0,
  limit = 100,
): Promise<Truck[]> {
  return request<Truck[]>(`/trucks?skip=${skip}&limit=${limit}`)
}

// Consultar un camión.
export function getTruck(truckId: number): Promise<Truck> {
  return request<Truck>(`/trucks/${truckId}`)
}

// Registrar un camión.
export function createTruck(
  truckData: TruckCreate,
): Promise<Truck> {
  return request<Truck>('/trucks', {
    method: 'POST',
    body: JSON.stringify(truckData),
  })
}

// Asignar o desasignar un conductor.
export function updateTruck(
  truckId: number,
  truckData: TruckUpdate,
): Promise<Truck> {
  return request<Truck>(`/trucks/${truckId}`, {
    method: 'PATCH',
    body: JSON.stringify(truckData),
  })
}

// Desactivar un camión.
export function deactivateTruck(
  truckId: number,
): Promise<Truck> {
  return request<Truck>(`/trucks/${truckId}/deactivate`, {
    method: 'PATCH',
  })
}

// Activar un camión.
export function activateTruck(
  truckId: number,
): Promise<Truck> {
  return request<Truck>(`/trucks/${truckId}/activate`, {
    method: 'PATCH',
  })
}
// ===============================
// ALERTAS
// ===============================

export type AlertLevel = 'CRITICAL' | 'WARNING' | 'INFO'

export interface AlertRecord {
  id: number
  container_id: number | null
  alert_type: string
  level: AlertLevel
  title: string
  description: string
  is_read: boolean
  is_resolved: boolean
  created_at: string
  resolved_at: string | null
}

export async function getAlerts(): Promise<AlertRecord[]> {
  return request<AlertRecord[]>('/alerts')
}

export async function markAlertAsRead(
  alertId: number,
): Promise<AlertRecord> {
  return request<AlertRecord>(`/alerts/${alertId}/read`, {
    method: 'PATCH',
  })
}

export async function resolveAlert(
  alertId: number,
): Promise<AlertRecord> {
  return request<AlertRecord>(`/alerts/${alertId}/resolve`, {
    method: 'PATCH',
  })
}
export { API_BASE_URL }

// ==============================
// GESTIÓN DE RECOLECCIONES
// ==============================

export type CollectionStatus =
  | 'PLANNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export interface Collection {
  id: number
  container_id: number
  truck_id: number
  driver_id: number
  status: CollectionStatus
  scheduled_at: string | null
  started_at: string | null
  completed_at: string | null
  observations: string | null
  created_at: string
  updated_at: string
}

export interface CollectionCreate {
  container_id: number
  truck_id: number
  driver_id: number
  scheduled_at?: string | null
  observations?: string | null
}

export interface CollectionUpdate {
  status?: CollectionStatus
  observations?: string | null
}

export function getCollections(
  skip = 0,
  limit = 50,
): Promise<Collection[]> {
  return request<Collection[]>(`/collections?skip=${skip}&limit=${limit}`)
}

export function getCollection(
  collectionId: number,
): Promise<Collection> {
  return request<Collection>(`/collections/${collectionId}`)
}

export function createCollection(
  collectionData: CollectionCreate,
): Promise<Collection> {
  return request<Collection>('/collections', {
    method: 'POST',
    body: JSON.stringify(collectionData),
  })
}

export function updateCollection(
  collectionId: number,
  collectionData: CollectionUpdate,
): Promise<Collection> {
  return request<Collection>(`/collections/${collectionId}`, {
    method: 'PATCH',
    body: JSON.stringify(collectionData),
  })
}
