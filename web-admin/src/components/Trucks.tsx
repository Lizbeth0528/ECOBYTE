
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Plus,
  Search,
  RefreshCw,
  Truck as TruckIcon,
  MapPin,
  UserRound,
  Pencil,
  UserCheck,
  UserX,
  X,
  Navigation,
  Eye,
} from 'lucide-react'

import {
  getTrucks,
  createTruck,
  updateTruck,
  deactivateTruck,
  activateTruck,
  getUsers,
  type Truck,
  type TruckCreate,
  type User,
} from '../services/api'

import './Trucks.css'
import MapView from './MapView'

interface TruckForm {
  truck_code: string
  device_id: string
  driver_id: string
}

const initialForm: TruckForm = {
  truck_code: '',
  device_id: '',
  driver_id: '',
}

function Trucks() {
  const [trucks, setTrucks] = useState<Truck[]>([])
  const [drivers, setDrivers] = useState<User[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTruck, setEditingTruck] = useState<Truck | null>(null)
  const [selectedTruck, setSelectedTruck] = useState<Truck | null>(null)

  const [form, setForm] = useState<TruckForm>(initialForm)

  // Cargar camiones y usuarios
  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [truckData, userData] = await Promise.all([
        getTrucks(0, 100),
        getUsers(0, 100),
      ])

      setTrucks(truckData)
      setDrivers(userData.filter((user) => user.role === 'DRIVER'))
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los camiones.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  // Obtener conductor asignado
  const getDriver = (driverId: number | null) =>
    drivers.find((driver) => driver.id === driverId)

  // Filtrar camiones
  const filteredTrucks = useMemo(() => {
    const term = search.toLowerCase().trim()

    return trucks.filter((truck) => {
      const driver = drivers.find(
        (item) => item.id === truck.driver_id,
      )

      return (
        truck.truck_code.toLowerCase().includes(term) ||
        truck.device_id.toLowerCase().includes(term) ||
        (driver?.full_name ?? '').toLowerCase().includes(term)
      )
    })
  }, [trucks, drivers, search])

  // Estadísticas
  const activeCount = trucks.filter((truck) => truck.is_active).length
  const inactiveCount = trucks.length - activeCount

  const assignedCount = trucks.filter(
    (truck) => truck.driver_id !== null,
  ).length

  // Marcadores del mapa
  const mapMarkers = trucks
    .filter(
      (truck) =>
        truck.latitude !== null &&
        truck.longitude !== null,
    )
    .map((truck) => ({
      id: `truck-${truck.id}`,
      name: truck.truck_code,
      description: `Conductor: ${
        getDriver(truck.driver_id)?.full_name ?? 'Sin asignar'
      } | Última actualización: ${
        truck.last_location_at
          ? new Date(truck.last_location_at).toLocaleString()
          : 'Sin registros'
      }`,
      position: [
        truck.latitude!,
        truck.longitude!,
      ] as [number, number],
      type: 'truck' as const,
    }))

  // Modal de registro
  const openCreateModal = () => {
    setEditingTruck(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  // Modal de edición
  const openEditModal = (truck: Truck) => {
    setEditingTruck(truck)

    setForm({
      truck_code: truck.truck_code,
      device_id: truck.device_id,
      driver_id: truck.driver_id?.toString() ?? '',
    })

    setError('')
    setModalOpen(true)
  }

  // Modal de detalles
  const openDetailModal = (truck: Truck) => {
    setSelectedTruck(truck)
  }

  const closeDetailModal = () => {
    setSelectedTruck(null)
  }

  // Cerrar modal de registro o edición
  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingTruck(null)
    setForm(initialForm)
    setError('')
  }

  // Registrar o actualizar camión
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingTruck) {
        await updateTruck(editingTruck.id, {
          driver_id: form.driver_id
            ? Number(form.driver_id)
            : null,
        })

        setSuccess('Asignación del camión actualizada correctamente.')
      } else {
        const truckData: TruckCreate = {
          truck_code: form.truck_code.trim(),
          device_id: form.device_id.trim(),
          driver_id: form.driver_id
            ? Number(form.driver_id)
            : null,
        }

        await createTruck(truckData)

        setSuccess('Camión registrado correctamente.')
      }

      setModalOpen(false)
      setEditingTruck(null)
      setForm(initialForm)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el camión.',
      )
    } finally {
      setSaving(false)
    }
  }

  // Desactivar camión
  const handleDeactivate = async (truck: Truck) => {
    const confirmed = window.confirm(
      `¿Deseas desactivar el camión ${truck.truck_code}?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deactivateTruck(truck.id)

      setSuccess(`${truck.truck_code} fue desactivado.`)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo desactivar el camión.',
      )
    }
  }

  // Activar camión
  const handleActivate = async (truck: Truck) => {
    setError('')
    setSuccess('')

    try {
      await activateTruck(truck.id)

      setSuccess(`${truck.truck_code} fue activado.`)

      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo activar el camión.',
      )
    }
  }

  return (
    <section className="trucks-module">

      {/* ENCABEZADO */}
      <div className="trucks-toolbar">
        <div className="trucks-summary">
          <div className="trucks-summary-icon">
            <TruckIcon size={23} />
          </div>

          <div>
            <strong>{trucks.length} camiones registrados</strong>
            <span>Administración de vehículos y conductores</span>
          </div>
        </div>

        <button
          type="button"
          className="trucks-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Nuevo camión
        </button>
      </div>

      {/* ESTADÍSTICAS */}
      <div className="trucks-stats">
        <article className="trucks-stat-card">
          <span>Total registrados</span>
          <strong>{trucks.length}</strong>
        </article>

        <article className="trucks-stat-card">
          <span>Activos</span>
          <strong>{activeCount}</strong>
        </article>

        <article className="trucks-stat-card">
          <span>Inactivos</span>
          <strong>{inactiveCount}</strong>
        </article>

        <article className="trucks-stat-card">
          <span>Con conductor asignado</span>
          <strong>{assignedCount}</strong>
        </article>
      </div>

      {/* MENSAJES */}
      {error && !modalOpen && (
        <div className="trucks-message trucks-error">
          {error}
        </div>
      )}

      {success && (
        <div className="trucks-message trucks-success">
          {success}
        </div>
      )}

      {/* MAPA */}
      <section className="trucks-map-panel">
        <div className="trucks-map-header">
          <div>
            <h3>Mapa de seguimiento de camiones</h3>
            <p>Ubicación GPS reportada por los conductores</p>
          </div>

          <span>{mapMarkers.length} vehículos localizados</span>
        </div>

        {mapMarkers.length > 0 ? (
          <MapView
            markers={mapMarkers}
            center={[-1.6635, -78.6546]}
            zoom={13}
            height="380px"
          />
        ) : (
          <div className="trucks-empty">
            <MapPin size={28} />
            <strong>Sin ubicaciones GPS disponibles</strong>
            <span>
              Las posiciones aparecerán cuando los conductores reporten
              su ubicación.
            </span>
          </div>
        )}
      </section>

      {/* TABLA */}
      <div className="trucks-table-panel">
        <div className="trucks-table-header">
          <div>
            <h3>Flota de vehículos</h3>
            <p>Listado de camiones registrados en ECOBYTE.</p>
          </div>

          <div className="trucks-table-actions">
            <label className="trucks-search">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar camión o conductor..."
              />
            </label>

            <button
              type="button"
              className="trucks-refresh-button"
              onClick={() => void loadData()}
              disabled={loading}
              title="Actualizar listado"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="trucks-empty">
            <RefreshCw size={22} />
            <span>Cargando camiones...</span>
          </div>
        ) : filteredTrucks.length === 0 ? (
          <div className="trucks-empty">
            <TruckIcon size={30} />
            <strong>No se encontraron camiones</strong>
            <span>
              Registra un camión o modifica la búsqueda.
            </span>
          </div>
        ) : (
          <div className="trucks-table-wrapper">
            <table className="trucks-table">
              <thead>
                <tr>
                  <th>Camión</th>
                  <th>Dispositivo</th>
                  <th>Conductor</th>
                  <th>Ubicación GPS</th>
                  <th>Última actualización</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredTrucks.map((truck) => {
                  const driver = getDriver(truck.driver_id)

                  return (
                    <tr key={truck.id}>
                      <td>
                        <strong className="trucks-code">
                          {truck.truck_code}
                        </strong>

                        <span className="trucks-id">
                          ID #{truck.id}
                        </span>
                      </td>

                      <td>{truck.device_id}</td>

                      <td>
                        <div className="trucks-driver">
                          <UserRound size={16} />
                          {driver?.full_name ?? 'Por asignar'}
                        </div>
                      </td>

                      <td>
                        {truck.latitude !== null &&
                        truck.longitude !== null ? (
                          <span className="trucks-location">
                            <MapPin size={15} />
                            {truck.latitude.toFixed(5)},{' '}
                            {truck.longitude.toFixed(5)}
                          </span>
                        ) : (
                          <span className="trucks-no-location">
                            Sin ubicación GPS
                          </span>
                        )}
                      </td>

                      <td>
                        {truck.last_location_at
                          ? new Date(
                              truck.last_location_at,
                            ).toLocaleString()
                          : 'Sin registros'}
                      </td>

                      <td>
                        <span
                          className={`trucks-status ${
                            truck.is_active ? 'active' : 'inactive'
                          }`}
                        >
                          <span />
                          {truck.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>

                      {/* ACCIONES */}
                      <td>
                        <div className="trucks-row-actions">

                          {/* VER DETALLES */}
                          <button
                            type="button"
                            className="trucks-action detail"
                            onClick={() => openDetailModal(truck)}
                            title="Ver información del camión"
                            aria-label={`Ver detalles de ${truck.truck_code}`}
                          >
                            <Eye size={16} />
                          </button>

                          {/* EDITAR */}
                          <button
                            type="button"
                            className="trucks-action edit"
                            onClick={() => openEditModal(truck)}
                            title="Editar asignación"
                            aria-label={`Editar ${truck.truck_code}`}
                          >
                            <Pencil size={16} />
                          </button>

                          {/* ACTIVAR / DESACTIVAR */}
                          {truck.is_active ? (
                            <button
                              type="button"
                              className="trucks-action deactivate"
                              onClick={() =>
                                void handleDeactivate(truck)
                              }
                              title="Desactivar camión"
                              aria-label={`Desactivar ${truck.truck_code}`}
                            >
                              <UserX size={17} />
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="trucks-action activate"
                              onClick={() =>
                                void handleActivate(truck)
                              }
                              title="Activar camión"
                              aria-label={`Activar ${truck.truck_code}`}
                            >
                              <UserCheck size={17} />
                            </button>
                          )}

                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="trucks-table-footer">
          Mostrando {filteredTrucks.length} de {trucks.length} camiones
        </div>
      </div>

      {/* MODAL DE DETALLES */}
      {selectedTruck && (
        <div
          className="trucks-modal-overlay"
          onClick={closeDetailModal}
        >
          <div
            className="trucks-modal trucks-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="trucks-modal-header">
              <div>
                <h3>Detalle del camión</h3>
                <p>
                  Información individual del vehículo registrado.
                </p>
              </div>

              <button
                type="button"
                className="trucks-modal-close"
                onClick={closeDetailModal}
                aria-label="Cerrar detalle"
              >
                <X size={20} />
              </button>
            </div>

            <div className="trucks-detail-content">

              <div className="trucks-detail-item">
                <span>Código del camión</span>
                <strong>{selectedTruck.truck_code}</strong>
              </div>

              <div className="trucks-detail-item">
                <span>ID del registro</span>
                <strong>#{selectedTruck.id}</strong>
              </div>

              <div className="trucks-detail-item">
                <span>Dispositivo IoT</span>
                <strong>{selectedTruck.device_id}</strong>
              </div>

              <div className="trucks-detail-item">
                <span>Conductor asignado</span>
                <strong>
                  {getDriver(selectedTruck.driver_id)?.full_name ??
                    'Sin asignar'}
                </strong>
              </div>

              <div className="trucks-detail-item">
                <span>Latitud</span>
                <strong>
                  {selectedTruck.latitude !== null
                    ? selectedTruck.latitude
                    : 'Sin ubicación'}
                </strong>
              </div>

              <div className="trucks-detail-item">
                <span>Longitud</span>
                <strong>
                  {selectedTruck.longitude !== null
                    ? selectedTruck.longitude
                    : 'Sin ubicación'}
                </strong>
              </div>

              <div className="trucks-detail-item">
                <span>Última actualización GPS</span>
                <strong>
                  {selectedTruck.last_location_at
                    ? new Date(
                        selectedTruck.last_location_at,
                      ).toLocaleString()
                    : 'Sin registros'}
                </strong>
              </div>

              <div className="trucks-detail-item">
                <span>Estado del vehículo</span>
                <strong
                  className={
                    selectedTruck.is_active
                      ? 'detail-active'
                      : 'detail-inactive'
                  }
                >
                  {selectedTruck.is_active ? 'Activo' : 'Inactivo'}
                </strong>
              </div>

            </div>

            <div className="trucks-modal-actions">
              <button
                type="button"
                className="trucks-secondary-button"
                onClick={closeDetailModal}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE REGISTRO Y EDICIÓN */}
      {modalOpen && (
        <div
          className="trucks-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="trucks-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="trucks-modal-header">
              <div>
                <h3>
                  {editingTruck
                    ? 'Asignar conductor'
                    : 'Registrar camión'}
                </h3>

                <p>
                  {editingTruck
                    ? 'Modifica el conductor responsable del vehículo.'
                    : 'Completa los datos del nuevo vehículo.'}
                </p>
              </div>

              <button
                type="button"
                className="trucks-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!editingTruck && (
                <>
                  <div className="trucks-form-group">
                    <label htmlFor="truck-code">
                      Código del camión
                    </label>

                    <input
                      id="truck-code"
                      value={form.truck_code}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          truck_code: event.target.value,
                        })
                      }
                      minLength={3}
                      maxLength={30}
                      required
                      placeholder="Ej. ECO-CAM-002"
                    />
                  </div>

                  <div className="trucks-form-group">
                    <label htmlFor="truck-device">
                      Identificador del dispositivo
                    </label>

                    <input
                      id="truck-device"
                      value={form.device_id}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          device_id: event.target.value,
                        })
                      }
                      minLength={3}
                      maxLength={50}
                      required
                      placeholder="Ej. ECO-ESP32-003"
                    />
                  </div>
                </>
              )}

              <div className="trucks-form-group">
                <label htmlFor="truck-driver">
                  Conductor asignado
                </label>

                <select
                  id="truck-driver"
                  value={form.driver_id}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      driver_id: event.target.value,
                    })
                  }
                >
                  <option value="">
                    Sin conductor asignado
                  </option>

                  {drivers
                    .filter(
                      (driver) =>
                        driver.is_active &&
                        (driver.id === editingTruck?.driver_id ||
                          !trucks.some(
                            (truck) =>
                              truck.driver_id === driver.id &&
                              truck.id !== editingTruck?.id,
                          )),
                    )
                    .map((driver) => (
                      <option
                        key={driver.id}
                        value={driver.id}
                      >
                        {driver.full_name} (@{driver.username})
                      </option>
                    ))}
                </select>

                <span className="trucks-form-hint">
                  Solo se muestran conductores activos que no están
                  asignados a otro camión.
                </span>
              </div>

              {error && (
                <div className="trucks-message trucks-error">
                  {error}
                </div>
              )}

              <div className="trucks-modal-actions">
                <button
                  type="button"
                  className="trucks-secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="trucks-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Guardando...'
                    : editingTruck
                      ? 'Guardar asignación'
                      : 'Registrar camión'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INFORMACIÓN */}
      <div className="trucks-information">
        <Navigation size={17} />
        La ubicación GPS se actualizará cuando el conductor utilice
        la aplicación móvil y envíe sus coordenadas.
      </div>

    </section>
  )
}

export default Trucks
