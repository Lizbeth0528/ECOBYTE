
import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import {
  createCollection,
  getCollections,
  getContainers,
  getTrucks,
  getUsers,
  updateCollection,
  type Collection,
  type CollectionStatus,
  type Container,
  type Truck,
  type User,
} from '../services/api'
import './Collections.css'

const statusLabels: Record<CollectionStatus, string> = {
  PLANNED: 'Planificada',
  IN_PROGRESS: 'En progreso',
  COMPLETED: 'Completada',
  CANCELLED: 'Cancelada',
}

const allowedTransitions: Record<
  CollectionStatus,
  CollectionStatus[]
> = {
  PLANNED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
}

export default function Collections() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [containers, setContainers] = useState<Container[]>([])
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [drivers, setDrivers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)

  const [form, setForm] = useState({
    container_id: '',
    truck_id: '',
    driver_id: '',
    scheduled_at: '',
    observations: '',
  })

  async function loadData() {
    try {
      setLoading(true)
      setError('')

      const [collectionData, containerData, truckData, userData] =
        await Promise.all([
          getCollections(),
          getContainers(),
          getTrucks(),
          getUsers(),
        ])

      setCollections(collectionData)
      setContainers(containerData.filter((item) => item.is_active))
      setTrucks(truckData.filter((item) => item.is_active))
      setDrivers(
        userData.filter(
          (item) => item.is_active && item.role === 'DRIVER',
        ),
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los datos.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const reservedCollections = useMemo(
    () =>
      collections.filter(
        (item) =>
          item.status === 'PLANNED' ||
          item.status === 'IN_PROGRESS',
      ),
    [collections],
  )

  const reservedContainerIds = useMemo(
    () => new Set(reservedCollections.map((item) => item.container_id)),
    [reservedCollections],
  )

  const reservedTruckIds = useMemo(
    () => new Set(reservedCollections.map((item) => item.truck_id)),
    [reservedCollections],
  )

  const reservedDriverIds = useMemo(
    () => new Set(reservedCollections.map((item) => item.driver_id)),
    [reservedCollections],
  )

  const availableContainers = useMemo(
    () =>
      containers.filter(
        (item) => !reservedContainerIds.has(item.id),
      ),
    [containers, reservedContainerIds],
  )

  const availableTrucks = useMemo(
    () =>
      trucks.filter((truck) => {
        if (reservedTruckIds.has(truck.id) || !truck.driver_id) {
          return false
        }

        return drivers.some(
          (driver) =>
            driver.id === truck.driver_id &&
            !reservedDriverIds.has(driver.id),
        )
      }),
    [trucks, drivers, reservedTruckIds, reservedDriverIds],
  )

  const availableDrivers = useMemo(
    () =>
      drivers.filter(
        (driver) => !reservedDriverIds.has(driver.id),
      ),
    [drivers, reservedDriverIds],
  )

  const filteredCollections = useMemo(() => {
    const value = search.trim().toLowerCase()

    if (!value) return collections

    return collections.filter((item) => {
      const container = containers.find(
        (entry) => entry.id === item.container_id,
      )
      const truck = trucks.find(
        (entry) => entry.id === item.truck_id,
      )
      const driver = drivers.find(
        (entry) => entry.id === item.driver_id,
      )

      return [
        String(item.id),
        String(item.container_id),
        String(item.truck_id),
        String(item.driver_id),
        container?.container_code ?? '',
        container?.device_id ?? '',
        truck?.truck_code ?? '',
        truck?.device_id ?? '',
        driver?.full_name ?? '',
        driver?.username ?? '',
        statusLabels[item.status],
      ].some((field) => field.toLowerCase().includes(value))
    })
  }, [collections, containers, trucks, drivers, search])

  function openCreate() {
    setForm({
      container_id: '',
      truck_id: '',
      driver_id: '',
      scheduled_at: '',
      observations: '',
    })
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  function handleTruckChange(truckId: string) {
    const selectedTruck = trucks.find(
      (truck) => truck.id === Number(truckId),
    )

    setForm((previous) => ({
      ...previous,
      truck_id: truckId,
      driver_id: selectedTruck?.driver_id
        ? String(selectedTruck.driver_id)
        : '',
    }))
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      await createCollection({
        container_id: Number(form.container_id),
        truck_id: Number(form.truck_id),
        driver_id: Number(form.driver_id),
        scheduled_at: form.scheduled_at
          ? new Date(form.scheduled_at).toISOString()
          : null,
        observations: form.observations.trim() || null,
      })

      setShowModal(false)
      setSuccess('Recolección registrada correctamente.')
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo registrar la recolección.',
      )
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(
    item: Collection,
    newStatus: CollectionStatus,
  ) {
    if (item.status === newStatus) return

    if (!allowedTransitions[item.status].includes(newStatus)) {
      return
    }

    const confirmed = window.confirm(
      `¿Cambiar la recolección #${item.id} a ${statusLabels[newStatus]}?`,
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await updateCollection(item.id, { status: newStatus })

      setSuccess(
        `Recolección #${item.id} actualizada correctamente.`,
      )

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar el estado.',
      )
    }
  }

  const counts = {
    total: collections.length,
    planned: collections.filter(
      (item) => item.status === 'PLANNED',
    ).length,
    progress: collections.filter(
      (item) => item.status === 'IN_PROGRESS',
    ).length,
    completed: collections.filter(
      (item) => item.status === 'COMPLETED',
    ).length,
  }

  function dateLabel(value: string | null) {
    if (!value) return 'Sin programar'

    return new Date(value).toLocaleString('es-EC', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  }

  function containerLabel(id: number) {
    const item = containers.find((entry) => entry.id === id)
    return item?.container_code ?? `Contenedor #${id}`
  }

  function truckLabel(id: number) {
    const item = trucks.find((entry) => entry.id === id)
    return item?.truck_code ?? `Camión #${id}`
  }

  function driverLabel(id: number) {
    const item = drivers.find((entry) => entry.id === id)
    return item?.full_name ?? `Conductor #${id}`
  }

  return (
    <section className="collections-page">
      <div className="collections-heading">
        <div />

        <button
          className="collection-primary-btn"
          onClick={openCreate}
        >
          <Plus size={18} />
          Nueva recolección
        </button>
      </div>

      {error && !showModal && (
        <div className="collection-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="collection-message success-message">
          {success}
        </div>
      )}

      <div className="collections-toolbar">
        <div className="collection-search">
          <Search size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por registro, código, conductor o estado..."
          />
        </div>

        <button
          className="collection-secondary-btn"
          onClick={() => void loadData()}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      <div className="collection-summary">
        <article>
          <span>Total</span>
          <strong>{counts.total}</strong>
        </article>
        <article>
          <span>Planificadas</span>
          <strong>{counts.planned}</strong>
        </article>
        <article>
          <span>En progreso</span>
          <strong>{counts.progress}</strong>
        </article>
        <article>
          <span>Completadas</span>
          <strong>{counts.completed}</strong>
        </article>
      </div>

      {loading ? (
        <div className="collections-empty">
          <RefreshCw className="spin-icon" size={24} />
          <p>Cargando recolecciones...</p>
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="collections-empty">
          <ClipboardList size={30} />
          <p>No se encontraron recolecciones.</p>
        </div>
      ) : (
        <div className="collections-table-wrapper">
          <table className="collections-table">
            <thead>
              <tr>
                <th>Registro</th>
                <th>Contenedor</th>
                <th>Camión</th>
                <th>Conductor</th>
                <th>Programación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filteredCollections.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>#{item.id}</strong>
                  </td>

                  <td>{containerLabel(item.container_id)}</td>
                  <td>{truckLabel(item.truck_id)}</td>
                  <td>{driverLabel(item.driver_id)}</td>

                  <td>
                    <span className="collection-date">
                      <CalendarDays size={15} />
                      {dateLabel(item.scheduled_at)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`collection-status ${item.status.toLowerCase()}`}
                    >
                      {statusLabels[item.status]}
                    </span>
                  </td>

                  <td>
                    <select
                      aria-label={`Cambiar estado de recolección ${item.id}`}
                      value={item.status}
                      disabled={allowedTransitions[item.status].length === 0}
                      onChange={(event) =>
                        void changeStatus(
                          item,
                          event.target.value as CollectionStatus,
                        )
                      }
                    >
                      <option
                        value="PLANNED"
                        disabled={
                          item.status !== 'PLANNED' &&
                          !allowedTransitions[item.status].includes('PLANNED')
                        }
                      >
                        Planificada
                      </option>

                      <option
                        value="IN_PROGRESS"
                        disabled={
                          item.status !== 'IN_PROGRESS' &&
                          !allowedTransitions[item.status].includes('IN_PROGRESS')
                        }
                      >
                        En progreso
                      </option>

                      <option
                        value="COMPLETED"
                        disabled={
                          item.status !== 'COMPLETED' &&
                          !allowedTransitions[item.status].includes('COMPLETED')
                        }
                      >
                        Completada
                      </option>

                      <option
                        value="CANCELLED"
                        disabled={
                          item.status !== 'CANCELLED' &&
                          !allowedTransitions[item.status].includes('CANCELLED')
                        }
                      >
                        Cancelada
                      </option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="collection-modal-overlay">
          <div className="collection-modal">
            <div className="collection-modal-heading">
              <div>
                <h2>Nueva recolección</h2>
                <p>
                  Asigna un contenedor, camión y su conductor.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                title="Cerrar"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <label>Contenedor</label>
              <select
                required
                value={form.container_id}
                onChange={(event) =>
                  setForm({
                    ...form,
                    container_id: event.target.value,
                  })
                }
              >
                <option value="">Seleccionar contenedor</option>

                {availableContainers.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.container_code}
                  </option>
                ))}
              </select>

              {availableContainers.length === 0 && (
                <small>No hay contenedores disponibles.</small>
              )}

              <label>Camión</label>
              <select
                required
                value={form.truck_id}
                onChange={(event) =>
                  handleTruckChange(event.target.value)
                }
              >
                <option value="">Seleccionar camión</option>

                {availableTrucks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.truck_code}
                  </option>
                ))}
              </select>

              {availableTrucks.length === 0 && (
                <small>
                  No hay camiones disponibles con conductor asignado.
                </small>
              )}

              <label>Conductor asignado</label>
              <select
                required
                value={form.driver_id}
                disabled={!form.truck_id}
                onChange={(event) =>
                  setForm({
                    ...form,
                    driver_id: event.target.value,
                  })
                }
              >
                <option value="">Seleccionar conductor</option>

                {availableDrivers
                  .filter(
                    (driver) =>
                      driver.id === Number(form.driver_id),
                  )
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.full_name}
                    </option>
                  ))}
              </select>

              <label>Fecha y hora programada</label>
              <input
                type="datetime-local"
                value={form.scheduled_at}
                onChange={(event) =>
                  setForm({
                    ...form,
                    scheduled_at: event.target.value,
                  })
                }
              />

              <label>Observaciones</label>
              <textarea
                rows={3}
                maxLength={2000}
                value={form.observations}
                onChange={(event) =>
                  setForm({
                    ...form,
                    observations: event.target.value,
                  })
                }
                placeholder="Detalles adicionales..."
              />

              {error && (
                <div className="collection-message error-message">
                  {error}
                </div>
              )}

              <div className="collection-modal-actions">
                <button
                  type="button"
                  className="collection-secondary-btn"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="collection-primary-btn"
                  disabled={
                    saving ||
                    availableContainers.length === 0 ||
                    availableTrucks.length === 0 ||
                    !form.container_id ||
                    !form.truck_id ||
                    !form.driver_id
                  }
                >
                  {saving
                    ? 'Guardando...'
                    : 'Registrar recolección'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
