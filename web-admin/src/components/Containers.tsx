
import MapView from './MapView'
import { useEffect, useState, type FormEvent } from 'react'
import {
  Activity,
  Edit,
  Eye,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react'

import {
  activateContainer,
  createContainer,
  deactivateContainer,
  getContainers,
  updateContainer,
  type Container,
} from '../services/api'

import './Containers.css'

interface ContainerForm {
  container_code: string
  device_id: string
  latitude: string
  longitude: string
}

const initialForm: ContainerForm = {
  container_code: '',
  device_id: '',
  latitude: '',
  longitude: '',
}

export default function Containers() {
  const [containers, setContainers] = useState<Container[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Container | null>(null)
  const [selectedContainer, setSelectedContainer] =
    useState<Container | null>(null)

  const [form, setForm] = useState<ContainerForm>(initialForm)

  // Cargar contenedores
  async function loadContainers() {
    try {
      setLoading(true)
      setError('')

      const data = await getContainers()
      setContainers(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los contenedores.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadContainers()
  }, [])

  // Registrar contenedor
  function openCreate() {
    setEditing(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // Editar coordenadas
  function openEdit(container: Container) {
    setEditing(container)

    setForm({
      container_code: container.container_code,
      device_id: container.device_id,
      latitude: container.latitude?.toString() ?? '',
      longitude: container.longitude?.toString() ?? '',
    })

    setError('')
    setSuccess('')
    setShowModal(true)
  }

  // Consultar detalles
  function openDetail(container: Container) {
    setSelectedContainer(container)
  }

  function closeDetail() {
    setSelectedContainer(null)
  }

  // Cerrar formulario
  function closeModal() {
    if (saving) return

    setShowModal(false)
    setEditing(null)
    setForm(initialForm)
    setError('')
  }

  // Guardar contenedor
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    const hasLatitude = form.latitude.trim() !== ''
    const hasLongitude = form.longitude.trim() !== ''

    if (hasLatitude !== hasLongitude) {
      setError(
        'Debes ingresar latitud y longitud juntas, o dejar ambas vacías.',
      )
      setSaving(false)
      return
    }

    const latitude = hasLatitude ? Number(form.latitude) : null
    const longitude = hasLongitude ? Number(form.longitude) : null

    if (
      hasLatitude &&
      (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude! < -90 ||
        latitude! > 90 ||
        longitude! < -180 ||
        longitude! > 180
      )
    ) {
      setError('Las coordenadas ingresadas no son válidas.')
      setSaving(false)
      return
    }

    try {
      if (editing) {
        await updateContainer(editing.id, {
          latitude,
          longitude,
        })

        setSuccess('Coordenadas actualizadas correctamente.')
      } else {
        await createContainer({
          container_code: form.container_code.trim(),
          device_id: form.device_id.trim(),
          latitude,
          longitude,
        })

        setSuccess('Contenedor creado correctamente.')
      }

      setShowModal(false)
      setEditing(null)
      setForm(initialForm)

      await loadContainers()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar el contenedor.',
      )
    } finally {
      setSaving(false)
    }
  }

  // Activar o desactivar
  async function toggleActive(container: Container) {
    const action = container.is_active
      ? deactivateContainer
      : activateContainer

    const message = container.is_active
      ? '¿Desactivar este contenedor?'
      : '¿Activar este contenedor?'

    if (!window.confirm(message)) return

    try {
      setError('')
      setSuccess('')

      await action(container.id)

      setSuccess(
        container.is_active
          ? 'Contenedor desactivado correctamente.'
          : 'Contenedor activado correctamente.',
      )

      await loadContainers()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo cambiar el estado.',
      )
    }
  }

  // Buscar contenedores
  const filteredContainers = containers.filter((container) => {
    const value = search.toLowerCase().trim()

    return (
      container.container_code.toLowerCase().includes(value) ||
      container.device_id.toLowerCase().includes(value)
    )
  })

  // Etiquetas de llenado
  function fillLabel(status: Container['fill_status']) {
    const labels = {
      AVAILABLE: 'Disponible',
      NEAR_FULL: 'Casi lleno',
      FULL: 'Lleno',
      UNKNOWN: 'Sin datos',
    }

    return labels[status]
  }

  // Etiquetas de bloqueo
  function lockLabel(status: Container['lock_status']) {
    const labels = {
      LOCKED: 'Bloqueado',
      UNLOCKED: 'Desbloqueado',
      UNKNOWN: 'Desconocido',
    }

    return labels[status]
  }

  // Marcadores del mapa
  const mapMarkers = containers
    .filter(
      (container) =>
        container.latitude !== null &&
        container.longitude !== null,
    )
    .map((container) => ({
      id: `container-${container.id}`,
      name: container.container_code,
      description: `Llenado: ${
        container.fill_level ?? 'Sin datos'
      }% | Estado: ${fillLabel(container.fill_status)}`,
      position: [
        container.latitude!,
        container.longitude!,
      ] as [number, number],
      type: 'container' as const,
    }))

  return (
    <section className="containers-page">
      {/* ACCIÓN PRINCIPAL */}
<div className="containers-heading">
  <button
    type="button"
    className="container-primary-btn"
    onClick={openCreate}
  >
    <Plus size={18} />
    Nuevo contenedor
  </button>
</div>
      

      {/* MENSAJES */}
      {error && !showModal && (
        <div className="container-message error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="container-message success-message">
          {success}
        </div>
      )}

      {/* BÚSQUEDA */}
      <div className="containers-toolbar">
        <div className="container-search">
          <Search size={18} />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por código o dispositivo..."
          />
        </div>

        <button
          type="button"
          className="container-secondary-btn"
          onClick={() => void loadContainers()}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Actualizar
        </button>
      </div>

      {/* ESTADÍSTICAS */}
      <div className="container-summary">
        <article>
          <span>Total registrados</span>
          <strong>{containers.length}</strong>
        </article>

        <article>
          <span>Activos</span>
          <strong>
            {containers.filter((item) => item.is_active).length}
          </strong>
        </article>

        <article>
          <span>Inactivos</span>
          <strong>
            {containers.filter((item) => !item.is_active).length}
          </strong>
        </article>
      </div>

      {/* MAPA */}
      <section className="container-map-panel">
        <div className="container-map-heading">
          <div>
            <h2>Mapa de contenedores</h2>
            <p>Ubicaciones registradas en el sistema</p>
          </div>

          <span>{mapMarkers.length} ubicaciones</span>
        </div>

        {mapMarkers.length > 0 ? (
          <MapView
            markers={mapMarkers}
            center={[-1.6635, -78.6546]}
            zoom={13}
            height="380px"
          />
        ) : (
          <div className="containers-empty">
            <MapPin size={28} />
            <p>
              No hay contenedores con coordenadas registradas.
            </p>
          </div>
        )}
      </section>

      {/* TABLA */}
      {loading ? (
        <div className="containers-empty">
          <RefreshCw className="spin-icon" size={24} />
          <p>Cargando contenedores...</p>
        </div>
      ) : filteredContainers.length === 0 ? (
        <div className="containers-empty">
          <Activity size={30} />
          <p>No se encontraron contenedores.</p>
        </div>
      ) : (
        <div className="containers-table-wrapper">
          <table className="containers-table">
            <thead>
              <tr>
                <th>Contenedor</th>
                <th>Dispositivo</th>
                <th>Llenado</th>
                <th>Bloqueo</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {filteredContainers.map((container) => (
                <tr key={container.id}>
                  <td>
                    <strong>{container.container_code}</strong>
                    <small>ID: {container.id}</small>
                  </td>

                  <td>{container.device_id}</td>

                  <td>
                    <span
                      className={`fill-badge ${container.fill_status.toLowerCase()}`}
                    >
                      {container.fill_level === null
                        ? fillLabel(container.fill_status)
                        : `${Number(container.fill_level).toFixed(1)}%`}
                    </span>
                  </td>

                  <td>{lockLabel(container.lock_status)}</td>

                  <td>
                    <span className="container-location">
                      <MapPin size={15} />

                      {container.latitude !== null &&
                      container.longitude !== null
                        ? `${container.latitude.toFixed(5)}, ${container.longitude.toFixed(5)}`
                        : 'Sin ubicación'}
                    </span>
                  </td>

                  <td>
                    <span
                      className={
                        container.is_active
                          ? 'active-status'
                          : 'inactive-status'
                      }
                    >
                      {container.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>

                  {/* ACCIONES */}
                  <td>
                    <div className="container-actions">

                      {/* DETALLES */}
                      <button
                        type="button"
                        className="container-detail-action"
                        title="Ver detalles"
                        aria-label={`Ver detalles de ${container.container_code}`}
                        onClick={() => openDetail(container)}
                      >
                        <Eye size={17} />
                      </button>

                      {/* EDITAR */}
                      <button
                        type="button"
                        title="Editar coordenadas"
                        aria-label={`Editar ${container.container_code}`}
                        onClick={() => openEdit(container)}
                      >
                        <Edit size={17} />
                      </button>

                      {/* ACTIVAR / DESACTIVAR */}
                      <button
                        type="button"
                        title={
                          container.is_active
                            ? 'Desactivar'
                            : 'Activar'
                        }
                        aria-label={
                          container.is_active
                            ? `Desactivar ${container.container_code}`
                            : `Activar ${container.container_code}`
                        }
                        onClick={() => void toggleActive(container)}
                      >
                        {container.is_active ? (
                          <ToggleRight size={19} />
                        ) : (
                          <ToggleLeft size={19} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL DE DETALLES */}
      {selectedContainer && (
        <div
          className="container-modal-overlay"
          onClick={closeDetail}
        >
          <div
            className="container-modal container-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="container-modal-heading">
              <div>
                <h2>Detalle del contenedor</h2>
                <p>
                  Información individual del dispositivo registrado.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                title="Cerrar"
                aria-label="Cerrar detalles"
              >
                <X size={20} />
              </button>
            </div>

            <div className="container-detail-grid">

              <div className="container-detail-item">
                <span>Código del contenedor</span>
                <strong>{selectedContainer.container_code}</strong>
              </div>

              <div className="container-detail-item">
                <span>ID del registro</span>
                <strong>#{selectedContainer.id}</strong>
              </div>

              <div className="container-detail-item">
                <span>Dispositivo ESP32</span>
                <strong>{selectedContainer.device_id}</strong>
              </div>

              <div className="container-detail-item">
                <span>Nivel de llenado</span>
                <strong>
                  {selectedContainer.fill_level !== null
                    ? `${Number(selectedContainer.fill_level).toFixed(1)}%`
                    : 'Sin datos'}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Estado de llenado</span>
                <strong>
                  {fillLabel(selectedContainer.fill_status)}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Bloqueo electrónico</span>
                <strong>
                  {lockLabel(selectedContainer.lock_status)}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Latitud</span>
                <strong>
                  {selectedContainer.latitude !== null
                    ? selectedContainer.latitude
                    : 'Sin ubicación'}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Longitud</span>
                <strong>
                  {selectedContainer.longitude !== null
                    ? selectedContainer.longitude
                    : 'Sin ubicación'}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Última comunicación</span>
                <strong>
                  {selectedContainer.last_seen_at
                    ? new Date(
                        selectedContainer.last_seen_at,
                      ).toLocaleString()
                    : 'Sin registros'}
                </strong>
              </div>

              <div className="container-detail-item">
                <span>Estado del registro</span>
                <strong
                  className={
                    selectedContainer.is_active
                      ? 'container-detail-active'
                      : 'container-detail-inactive'
                  }
                >
                  {selectedContainer.is_active ? 'Activo' : 'Inactivo'}
                </strong>
              </div>

            </div>

            <div className="container-modal-actions">
              <button
                type="button"
                className="container-secondary-btn"
                onClick={closeDetail}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE REGISTRO Y EDICIÓN */}
      {showModal && (
        <div
          className="container-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="container-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="container-modal-heading">
              <div>
                <h2>
                  {editing
                    ? 'Editar ubicación'
                    : 'Registrar contenedor'}
                </h2>

                <p>
                  {editing
                    ? 'Actualiza las coordenadas geográficas.'
                    : 'Registra un nuevo contenedor en el sistema.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                title="Cerrar"
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!editing && (
                <>
                  <label htmlFor="container-code">
                    Código del contenedor
                  </label>

                  <input
                    id="container-code"
                    required
                    maxLength={30}
                    value={form.container_code}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        container_code: event.target.value,
                      })
                    }
                    placeholder="ECO-CNT-001"
                  />

                  <label htmlFor="container-device">
                    Identificador del dispositivo
                  </label>

                  <input
                    id="container-device"
                    required
                    maxLength={50}
                    value={form.device_id}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        device_id: event.target.value,
                      })
                    }
                    placeholder="ECO-ESP32-001"
                  />
                </>
              )}

              <label htmlFor="container-latitude">
                Latitud
              </label>

              <input
                id="container-latitude"
                type="number"
                step="any"
                value={form.latitude}
                onChange={(event) =>
                  setForm({
                    ...form,
                    latitude: event.target.value,
                  })
                }
                placeholder="-1.6635"
              />

              <label htmlFor="container-longitude">
                Longitud
              </label>

              <input
                id="container-longitude"
                type="number"
                step="any"
                value={form.longitude}
                onChange={(event) =>
                  setForm({
                    ...form,
                    longitude: event.target.value,
                  })
                }
                placeholder="-78.6546"
              />

              {error && (
                <div className="container-message error-message">
                  {error}
                </div>
              )}

              <div className="container-modal-actions">
                <button
                  type="button"
                  className="container-secondary-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="container-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Guardando...'
                    : editing
                      ? 'Guardar cambios'
                      : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  )
}
