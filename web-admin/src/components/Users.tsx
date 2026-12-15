
import { useEffect, useState, type FormEvent } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Eye,
  UserX,
  UserCheck,
  RefreshCw,
  X,
  Users as UsersIcon,
} from 'lucide-react'
import {
  getUsers,
  createUser,
  updateUser,
  deactivateUser,
  type User,
  type UserCreate,
  type UserUpdate,
} from '../services/api'
import './Users.css'

interface UserForm {
  username: string
  full_name: string
  email: string
  password: string
  role: 'ADMIN' | 'DRIVER'
}

const initialForm: UserForm = {
  username: '',
  full_name: '',
  email: '',
  password: '',
  role: 'DRIVER',
}

function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form, setForm] = useState<UserForm>(initialForm)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)

  const loadUsers = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await getUsers(0, 100)
      setUsers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudieron cargar los usuarios.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  const filteredUsers = users.filter((user) => {
    const term = search.toLowerCase()

    return (
      user.username.toLowerCase().includes(term) ||
      user.full_name.toLowerCase().includes(term) ||
      (user.email ?? '').toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    )
  })

  const openCreateModal = () => {
    setEditingUser(null)
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
    setForm({
      username: user.username,
      full_name: user.full_name,
      email: user.email ?? '',
      password: '',
      role: user.role,
    })
    setError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingUser(null)
    setForm(initialForm)
  }
  const openDetails = (user: User) => {
    setSelectedUser(user)
  }

  const closeDetails = () => {
    setSelectedUser(null)
  }
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingUser) {
        const userData: UserUpdate = {
          username: form.username.trim(),
          full_name: form.full_name.trim(),
          email: form.email.trim() || null,
          role: form.role,
        }

        if (form.password.trim()) {
          userData.password = form.password
        }

        await updateUser(editingUser.id, userData)
        setSuccess('Usuario actualizado correctamente.')
      } else {
        const userData: UserCreate = {
          username: form.username.trim(),
          full_name: form.full_name.trim(),
          email: form.email.trim() || null,
          password: form.password,
          role: form.role,
        }

        await createUser(userData)
        setSuccess('Usuario creado correctamente.')
      }

      setModalOpen(false)
      setEditingUser(null)
      setForm(initialForm)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el usuario.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (user: User) => {
    const confirmed = window.confirm(
      `¿Deseas desactivar la cuenta de ${user.username}?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await deactivateUser(user.id)
      setSuccess(`La cuenta de ${user.username} fue desactivada.`)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo desactivar el usuario.')
    }
  }

  const handleActivate = async (user: User) => {
    setError('')
    setSuccess('')

    try {
      await updateUser(user.id, { is_active: true })
      setSuccess(`La cuenta de ${user.username} fue activada.`)
      await loadUsers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo activar el usuario.')
    }
  }

  return (
    <section className="users-module">
      <div className="users-toolbar">
        <div className="users-summary">
          <div className="users-summary-icon">
            <UsersIcon size={23} />
          </div>
          <div>
            <strong>{users.length} usuarios registrados</strong>
            <span>Administración de cuentas y permisos</span>
          </div>
        </div>

        <button className="users-primary-button" onClick={openCreateModal}>
          <Plus size={18} />
          Nuevo usuario
        </button>
      </div>

      {error && !modalOpen && (
        <div className="users-message users-error">{error}</div>
      )}

      {success && (
        <div className="users-message users-success">{success}</div>
      )}

      <div className="users-table-panel">
        <div className="users-table-header">
          <div>
            <h3>Usuarios del sistema</h3>
            <p>Listado de cuentas registradas en ECOBYTE.</p>
          </div>

          <div className="users-table-actions">
            <label className="users-search">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar usuario..."
              />
            </label>

            <button
              className="users-refresh-button"
              onClick={() => void loadUsers()}
              disabled={loading}
              title="Actualizar listado"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="users-empty">
            <RefreshCw size={22} />
            <span>Cargando usuarios...</span>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-empty">
            <UsersIcon size={30} />
            <strong>No se encontraron usuarios</strong>
            <span>Prueba con otro término de búsqueda.</span>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Nombre completo</th>
                  <th>Correo electrónico</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <strong className="users-username">{user.username}</strong>
                    </td>
                    <td>{user.full_name}</td>
                    <td>{user.email || 'No registrado'}</td>
                    <td>
                      <span className={`users-role role-${user.role.toLowerCase()}`}>
                        {user.role === 'ADMIN' ? 'Administrador' : 'Conductor'}
                      </span>
                    </td>
                    <td>
                      <span className={`users-status ${user.is_active ? 'active' : 'inactive'}`}>
                        <span />
                        {user.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className="users-row-actions">
                        <button
  type="button"
  className="users-action view"
  onClick={() => openDetails(user)}
  title="Ver detalles"
  aria-label={`Ver detalles de ${user.username}`}
>
  <Eye size={16} />
</button>
                        <button
                          className="users-action edit"
                          onClick={() => openEditModal(user)}
                          title="Editar usuario"
                        >
                          <Pencil size={16} />
                        </button>

                        {user.is_active ? (
                          <button
                            className="users-action deactivate"
                            onClick={() => void handleDeactivate(user)}
                            title="Desactivar usuario"
                          >
                            <UserX size={17} />
                          </button>
                        ) : (
                          <button
                            className="users-action activate"
                            onClick={() => void handleActivate(user)}
                            title="Activar usuario"
                          >
                            <UserCheck size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="users-table-footer">
          Mostrando {filteredUsers.length} de {users.length} usuarios
        </div>
      </div>

      {modalOpen && (
        <div className="users-modal-overlay">
          <div className="users-modal">
            <div className="users-modal-header">
              <div>
                <h3>{editingUser ? 'Editar usuario' : 'Registrar usuario'}</h3>
                <p>
                  {editingUser
                    ? 'Actualiza la información de la cuenta.'
                    : 'Completa los datos para crear una nueva cuenta.'}
                </p>
              </div>

              <button
                type="button"
                className="users-modal-close"
                onClick={closeModal}
                disabled={saving}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="users-form-group">
                <label htmlFor="user-username">Nombre de usuario</label>
                <input
                  id="user-username"
                  value={form.username}
                  onChange={(event) => setForm({ ...form, username: event.target.value })}
                  minLength={3}
                  maxLength={50}
                  required
                  placeholder="Ej. conductor01"
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="user-fullname">Nombre completo</label>
                <input
                  id="user-fullname"
                  value={form.full_name}
                  onChange={(event) => setForm({ ...form, full_name: event.target.value })}
                  minLength={2}
                  maxLength={150}
                  required
                  placeholder="Nombres y apellidos"
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="user-email">Correo electrónico</label>
                <input
                  id="user-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="usuario@ecobyte.com"
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="user-password">
                  Contraseña {editingUser && '(dejar vacía para conservarla)'}
                </label>
                <input
                  id="user-password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                  minLength={8}
                  maxLength={128}
                  required={!editingUser}
                  placeholder={editingUser ? 'Nueva contraseña opcional' : 'Mínimo 8 caracteres'}
                />
              </div>

              <div className="users-form-group">
                <label htmlFor="user-role">Rol del usuario</label>
                <select
                  id="user-role"
                  value={form.role}
                  onChange={(event) =>
                    setForm({ ...form, role: event.target.value as UserForm['role'] })
                  }
                >
                  <option value="DRIVER">Conductor</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>

              {error && (
                <div className="users-message users-error">{error}</div>
              )}

              <div className="users-modal-actions">
                <button
                  type="button"
                  className="users-secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="users-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Guardando...'
                    : editingUser
                      ? 'Guardar cambios'
                      : 'Crear usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
            {selectedUser && (
        <div
          className="users-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="users-modal users-detail-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="users-modal-header">
              <div>
                <h3>Detalles del usuario</h3>
                <p>Información de la cuenta registrada en ECOBYTE.</p>
              </div>

              <button
                type="button"
                className="users-modal-close"
                onClick={closeDetails}
                aria-label="Cerrar detalles"
              >
                <X size={20} />
              </button>
            </div>

            <div className="users-detail-grid">
              <div className="users-detail-item">
                <span>ID del usuario</span>
                <strong>#{selectedUser.id}</strong>
              </div>

              <div className="users-detail-item">
                <span>Nombre de usuario</span>
                <strong>{selectedUser.username}</strong>
              </div>

              <div className="users-detail-item">
                <span>Nombre completo</span>
                <strong>{selectedUser.full_name}</strong>
              </div>

              <div className="users-detail-item">
                <span>Correo electrónico</span>
                <strong>{selectedUser.email || 'No registrado'}</strong>
              </div>

              <div className="users-detail-item">
                <span>Rol asignado</span>
                <strong>
                  {selectedUser.role === 'ADMIN'
                    ? 'Administrador'
                    : 'Conductor'}
                </strong>
              </div>

              <div className="users-detail-item">
                <span>Estado de la cuenta</span>
                <strong className={
                  selectedUser.is_active
                    ? 'users-detail-active'
                    : 'users-detail-inactive'
                }>
                  {selectedUser.is_active ? 'Activo' : 'Inactivo'}
                </strong>
              </div>
            </div>

            <div className="users-modal-actions">
              <button
                type="button"
                className="users-secondary-button"
                onClick={closeDetails}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Users
