import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { tasksService } from '../services/tasks.service';
import { Task, TaskStatus, Priority, UserRole } from '../types';
import toast from 'react-hot-toast';
import {
  LogOut,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Users,
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'TODAS'>('TODAS');

  useEffect(() => {
    if (user?.rol !== UserRole.GESTOR) {
      navigate('/worker');
      return;
    }
    loadTasks();
  }, [user, navigate]);

  useEffect(() => {
    filterTasks();
  }, [tasks, searchTerm, filterStatus]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const data = await tasksService.getTasks();
      setTasks(data);
    } catch (error: any) {
      toast.error('Error al cargar tareas');
    } finally {
      setIsLoading(false);
    }
  };

  const filterTasks = () => {
    let filtered = tasks;

    if (searchTerm) {
      filtered = filtered.filter(
        (task) =>
          task.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.ubicacion.toLowerCase().includes(searchTerm.toLowerCase()) ||
          task.trabajador_nombre?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'TODAS') {
      filtered = filtered.filter((task) => task.estado === filterStatus);
    }

    setFilteredTasks(filtered);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETADA:
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case TaskStatus.EN_PROGRESO:
        return <Clock className="w-5 h-5 text-blue-600" />;
      case TaskStatus.PENDIENTE:
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case TaskStatus.CANCELADA:
        return <XCircle className="w-5 h-5 text-red-600" />;
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.COMPLETADA:
        return 'bg-green-100 text-green-800';
      case TaskStatus.EN_PROGRESO:
        return 'bg-blue-100 text-blue-800';
      case TaskStatus.PENDIENTE:
        return 'bg-yellow-100 text-yellow-800';
      case TaskStatus.CANCELADA:
        return 'bg-red-100 text-red-800';
    }
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.URGENTE:
        return 'bg-red-500';
      case Priority.ALTA:
        return 'bg-orange-500';
      case Priority.MEDIA:
        return 'bg-yellow-500';
      case Priority.BAJA:
        return 'bg-green-500';
    }
  };

  const stats = {
    total: tasks.length,
    pendientes: tasks.filter((t) => t.estado === TaskStatus.PENDIENTE).length,
    enProgreso: tasks.filter((t) => t.estado === TaskStatus.EN_PROGRESO).length,
    completadas: tasks.filter((t) => t.estado === TaskStatus.COMPLETADA).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard - Gestor</h1>
              <p className="text-sm text-gray-600 mt-1">Bienvenido, {user?.nombre}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/dashboard/users')}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <Users className="w-4 h-4" />
                Usuarios
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <p className="text-sm text-gray-600">Total Tareas</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <p className="text-sm text-gray-600">Pendientes</p>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendientes}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <p className="text-sm text-gray-600">En Progreso</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.enProgreso}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <p className="text-sm text-gray-600">Completadas</p>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.completadas}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar tareas..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'TODAS')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="TODAS">Todos los estados</option>
                <option value={TaskStatus.PENDIENTE}>Pendiente</option>
                <option value={TaskStatus.EN_PROGRESO}>En Progreso</option>
                <option value={TaskStatus.COMPLETADA}>Completada</option>
                <option value={TaskStatus.CANCELADA}>Cancelada</option>
              </select>
              <button
                onClick={() => navigate('/dashboard/tasks/new')}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <Plus className="w-4 h-4" />
                Nueva Tarea
              </button>
            </div>
          </div>
        </div>

        {/* Tasks List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">Cargando tareas...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500">No se encontraron tareas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Título
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ubicación
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Trabajador
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Prioridad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{task.titulo}</p>
                          <p className="text-sm text-gray-500">{task.tipo_desinfeccion}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{task.ubicacion}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {task.trabajador_nombre || 'Sin asignar'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.prioridad)}`} />
                          <span className="text-sm text-gray-900">{task.prioridad}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(task.estado)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.estado)}`}>
                            {task.estado.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => navigate(`/dashboard/tasks/${task.id}`)}
                          className="text-green-600 hover:text-green-700 font-medium text-sm"
                        >
                          Ver detalles
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
