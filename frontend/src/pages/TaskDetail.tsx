import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tasksService } from '../services/tasks.service';
import { workReportsService } from '../services/workreports.service';
import { Task, WorkReport, Priority, TaskStatus, EventType } from '../types';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Edit,
  Trash2,
  MapPin,
  Calendar,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Mic,
  MessageSquare,
  Save,
  X,
  Navigation,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import api from '../services/api';
import LocationMap from '../components/LocationMap';
import WeatherInfo from '../components/WeatherInfo';
import 'leaflet/dist/leaflet.css';

const TaskDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [reports, setReports] = useState<WorkReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [trabajadores, setTrabajadores] = useState<any[]>([]);
  const [editForm, setEditForm] = useState({
    titulo: '',
    descripcion: '',
    ubicacion: '',
    tipo_desinfeccion: '',
    prioridad: Priority.MEDIA,
    estado: TaskStatus.PENDIENTE,
    asignado_a: '',
  });

  useEffect(() => {
    if (id) {
      loadTask();
      loadReports();
      loadTrabajadores();
    }
  }, [id]);

  const loadTask = async () => {
    try {
      setIsLoading(true);
      const data = await tasksService.getTaskById(id!);
      setTask(data);
      setEditForm({
        titulo: data.titulo,
        descripcion: data.descripcion || '',
        ubicacion: data.ubicacion,
        tipo_desinfeccion: data.tipo_desinfeccion,
        prioridad: data.prioridad,
        estado: data.estado,
        asignado_a: data.asignado_a || '',
      });
    } catch (error: any) {
      toast.error('Error al cargar la tarea');
      navigate('/dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      const data = await workReportsService.getWorkReports(id!);
      setReports(data);
    } catch (error: any) {
      console.error('Error al cargar partes de trabajo:', error);
    }
  };

  const loadTrabajadores = async () => {
    try {
      const response = await api.get('/api/users');
      const users = response.data.data?.users || [];
      setTrabajadores(users.filter((u: any) => u.rol === 'TRABAJADOR'));
    } catch (error) {
      console.error('Error al cargar trabajadores:', error);
    }
  };

  const handleUpdate = async () => {
    try {
      await tasksService.updateTask(id!, editForm);
      toast.success('Tarea actualizada exitosamente');
      setIsEditing(false);
      await loadTask();
    } catch (error: any) {
      toast.error('Error al actualizar la tarea');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await tasksService.deleteTask(id!);
      toast.success('Tarea eliminada exitosamente');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error('Error al eliminar la tarea');
      setIsDeleting(false);
    }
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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  if (!task) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Detalle de Tarea</h1>
                <p className="text-sm text-gray-600 mt-1">#{task.id.slice(0, 8)}</p>
              </div>
            </div>

            <div className="flex gap-2">
              {!isEditing && (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                    Eliminar
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Task Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Título
                    </label>
                    <input
                      type="text"
                      value={editForm.titulo}
                      onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Descripción
                    </label>
                    <textarea
                      value={editForm.descripcion}
                      onChange={(e) => setEditForm({ ...editForm, descripcion: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ubicación
                      </label>
                      <input
                        type="text"
                        value={editForm.ubicacion}
                        onChange={(e) => setEditForm({ ...editForm, ubicacion: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipo de Desinfección
                      </label>
                      <input
                        type="text"
                        value={editForm.tipo_desinfeccion}
                        onChange={(e) =>
                          setEditForm({ ...editForm, tipo_desinfeccion: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Prioridad
                      </label>
                      <select
                        value={editForm.prioridad}
                        onChange={(e) =>
                          setEditForm({ ...editForm, prioridad: e.target.value as Priority })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      >
                        <option value={Priority.BAJA}>Baja</option>
                        <option value={Priority.MEDIA}>Media</option>
                        <option value={Priority.ALTA}>Alta</option>
                        <option value={Priority.URGENTE}>Urgente</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Estado
                      </label>
                      <select
                        value={editForm.estado}
                        onChange={(e) =>
                          setEditForm({ ...editForm, estado: e.target.value as TaskStatus })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      >
                        <option value={TaskStatus.PENDIENTE}>Pendiente</option>
                        <option value={TaskStatus.EN_PROGRESO}>En Progreso</option>
                        <option value={TaskStatus.COMPLETADA}>Completada</option>
                        <option value={TaskStatus.CANCELADA}>Cancelada</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Asignado a
                      </label>
                      <select
                        value={editForm.asignado_a}
                        onChange={(e) => setEditForm({ ...editForm, asignado_a: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                      >
                        <option value="">Sin asignar</option>
                        {trabajadores.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.nombre}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      onClick={handleUpdate}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <Save className="w-4 h-4" />
                      Guardar Cambios
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({
                          titulo: task.titulo,
                          descripcion: task.descripcion || '',
                          ubicacion: task.ubicacion,
                          tipo_desinfeccion: task.tipo_desinfeccion,
                          prioridad: task.prioridad,
                          estado: task.estado,
                          asignado_a: task.asignado_a || '',
                        });
                      }}
                      className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                      <X className="w-4 h-4" />
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{task.titulo}</h2>

                  {task.descripcion && (
                    <p className="text-gray-600 mb-6">{task.descripcion}</p>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Ubicación</p>
                        <p className="text-gray-900">{task.ubicacion}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Tipo de Desinfección</p>
                        <p className="text-gray-900">{task.tipo_desinfeccion}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Asignado a</p>
                        <p className="text-gray-900">{task.trabajador_nombre || 'Sin asignar'}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Work Reports */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Partes de Trabajo ({reports.length})
              </h3>

              <div className="space-y-4">
                {reports.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No hay partes de trabajo registrados
                  </p>
                ) : (
                  reports.map((report) => (
                    <div key={report.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          {report.tipo_entrada === 'AUDIO' ? (
                            <Mic className="w-4 h-4 text-gray-500" />
                          ) : (
                            <MessageSquare className="w-4 h-4 text-gray-500" />
                          )}
                          <span className="text-sm font-medium text-gray-900">
                            {report.trabajador_nombre}
                          </span>
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              report.tipo_evento === EventType.INICIO
                                ? 'bg-blue-100 text-blue-800'
                                : report.tipo_evento === EventType.FIN
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {report.tipo_evento}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {format(new Date(report.timestamp_evento), 'PPp', { locale: es })}
                        </span>
                      </div>

                      {report.tipo_entrada === 'AUDIO' && report.idioma_detectado && (
                        <p className="text-xs text-gray-500 mb-2">
                          Idioma detectado: {report.idioma_detectado.toUpperCase()}
                        </p>
                      )}

                      <p className="text-gray-700">{report.contenido_transcrito}</p>

                      {report.audio_url && (
                        <audio
                          controls
                          className="w-full mt-3"
                          src={`http://localhost:3001${report.audio_url}`}
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Location Maps Section */}
            {(task.latitude_inicio || task.latitude_fin) && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Ubicaciones GPS</h3>
                
                <div className="space-y-6">
                  {task.latitude_inicio && task.longitude_inicio && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Navigation className="w-4 h-4 text-blue-600" />
                        <h4 className="text-sm font-medium text-gray-700">Ubicación de Inicio</h4>
                      </div>
                      <LocationMap
                        latitude={Number(task.latitude_inicio)}
                        longitude={Number(task.longitude_inicio)}
                        label="Inicio de tarea"
                        height="250px"
                      />
                      <div className="mt-2 text-xs text-gray-600">
                        <p>{format(new Date(task.fecha_inicio!), 'PPp', { locale: es })}</p>
                        <a
                          href={`https://www.google.com/maps?q=${task.latitude_inicio},${task.longitude_inicio}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Ver en Google Maps →
                        </a>
                      </div>
                      <div className="mt-3">
                        <WeatherInfo
                          latitude={Number(task.latitude_inicio)}
                          longitude={Number(task.longitude_inicio)}
                          timestamp={task.fecha_inicio!}
                        />
                      </div>
                    </div>
                  )}

                  {task.latitude_fin && task.longitude_fin && (
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Navigation className="w-4 h-4 text-green-600" />
                        <h4 className="text-sm font-medium text-gray-700">Ubicación de Finalización</h4>
                      </div>
                      <LocationMap
                        latitude={Number(task.latitude_fin)}
                        longitude={Number(task.longitude_fin)}
                        label="Fin de tarea"
                        height="250px"
                      />
                      <div className="mt-2 text-xs text-gray-600">
                        <p>{format(new Date(task.fecha_fin!), 'PPp', { locale: es })}</p>
                        <a
                          href={`https://www.google.com/maps?q=${task.latitude_fin},${task.longitude_fin}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Ver en Google Maps →
                        </a>
                      </div>
                      <div className="mt-3">
                        <WeatherInfo
                          latitude={Number(task.latitude_fin)}
                          longitude={Number(task.longitude_fin)}
                          timestamp={task.fecha_fin!}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-4">Estado</h3>
              <div className="flex items-center gap-3 mb-4">
                {getStatusIcon(task.estado)}
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    task.estado
                  )}`}
                >
                  {task.estado.replace('_', ' ')}
                </span>
              </div>

              <h3 className="text-sm font-medium text-gray-500 mb-2">Prioridad</h3>
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getPriorityColor(task.prioridad)}`} />
                <span className="text-gray-900">{task.prioridad}</span>
              </div>
            </div>

            {/* Dates Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-4">Fechas</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500">Creada</p>
                  <p className="text-sm text-gray-900">
                    {format(new Date(task.created_at), 'PPp', { locale: es })}
                  </p>
                </div>

                {task.fecha_asignacion && (
                  <div>
                    <p className="text-xs text-gray-500">Asignada</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(task.fecha_asignacion), 'PPp', { locale: es })}
                    </p>
                  </div>
                )}

                {task.fecha_inicio && (
                  <div>
                    <p className="text-xs text-gray-500">Iniciada</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(task.fecha_inicio), 'PPp', { locale: es })}
                    </p>
                    {task.latitude_inicio && task.longitude_inicio && (
                      <a
                        href={`https://www.google.com/maps?q=${task.latitude_inicio},${task.longitude_inicio}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-1"
                      >
                        <Navigation className="w-3 h-3" />
                        {Number(task.latitude_inicio).toFixed(6)}, {Number(task.longitude_inicio).toFixed(6)}
                      </a>
                    )}
                  </div>
                )}

                {task.fecha_fin && (
                  <div>
                    <p className="text-xs text-gray-500">Finalizada</p>
                    <p className="text-sm text-gray-900">
                      {format(new Date(task.fecha_fin), 'PPp', { locale: es })}
                    </p>
                    {task.latitude_fin && task.longitude_fin && (
                      <a
                        href={`https://www.google.com/maps?q=${task.latitude_fin},${task.longitude_fin}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 mt-1"
                      >
                        <Navigation className="w-3 h-3" />
                        {Number(task.latitude_fin).toFixed(6)}, {Number(task.longitude_fin).toFixed(6)}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Creator Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Creado por</h3>
              <p className="text-gray-900">{task.creador_nombre || 'Desconocido'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetail;
