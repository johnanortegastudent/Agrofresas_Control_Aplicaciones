import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { tasksService } from '../services/tasks.service';
import { workReportsService } from '../services/workreports.service';
import { Task, TaskStatus, UserRole, EventType, WorkReport } from '../types';
import toast from 'react-hot-toast';
import {
  LogOut,
  Play,
  StopCircle,
  MessageSquare,
  Mic,
  Send,
  CheckCircle2,
  Clock,
  MapPin,
  Calendar,
} from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const Worker: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [reports, setReports] = useState<WorkReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reportText, setReportText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.rol !== UserRole.TRABAJADOR) {
      navigate('/dashboard');
      return;
    }
    loadTasks();
  }, [user, navigate]);

  useEffect(() => {
    if (selectedTask) {
      loadReports(selectedTask.id);
    }
  }, [selectedTask]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const data = await tasksService.getTasks();
      setTasks(data);
      // Auto-seleccionar la primera tarea en progreso o pendiente
      const activeTask = data.find(
        (t) => t.estado === TaskStatus.EN_PROGRESO || t.estado === TaskStatus.PENDIENTE
      );
      if (activeTask) {
        setSelectedTask(activeTask);
      }
    } catch (error: any) {
      toast.error('Error al cargar tareas');
    } finally {
      setIsLoading(false);
    }
  };

  const loadReports = async (taskId: string) => {
    try {
      const data = await workReportsService.getWorkReports(taskId);
      setReports(data);
    } catch (error: any) {
      toast.error('Error al cargar partes de trabajo');
    }
  };

  const handleStartTask = async () => {
    if (!selectedTask) return;

    try {
      // Obtener geolocalización
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            try {
              const updatedTask = await tasksService.startTask(selectedTask.id, {
                latitude_inicio: latitude,
                longitude_inicio: longitude,
              });

              // Crear parte de trabajo de inicio
              await workReportsService.createTextReport({
                tarea_id: selectedTask.id,
                contenido: `Tarea iniciada - Ubicación: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                tipo_evento: EventType.INICIO,
              });

              setSelectedTask(updatedTask);
              await loadTasks();
              await loadReports(selectedTask.id);
              toast.success('Tarea iniciada con ubicación GPS');
            } catch (error: any) {
              toast.error('Error al iniciar tarea');
            }
          },
          (error) => {
            console.error('Error de geolocalización:', error);
            toast.error('No se pudo obtener la ubicación. Iniciando sin GPS...');
            // Iniciar sin GPS
            startTaskWithoutGPS();
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
        );
      } else {
        toast.error('Geolocalización no disponible');
        startTaskWithoutGPS();
      }
    } catch (error: any) {
      toast.error('Error al iniciar tarea');
    }
  };

  const startTaskWithoutGPS = async () => {
    if (!selectedTask) return;
    
    try {
      const updatedTask = await tasksService.startTask(selectedTask.id);

      await workReportsService.createTextReport({
        tarea_id: selectedTask.id,
        contenido: 'Tarea iniciada',
        tipo_evento: EventType.INICIO,
      });

      setSelectedTask(updatedTask);
      await loadTasks();
      await loadReports(selectedTask.id);
      toast.success('Tarea iniciada');
    } catch (error: any) {
      toast.error('Error al iniciar tarea');
    }
  };

  const handleCompleteTask = async () => {
    if (!selectedTask) return;

    try {
      // Obtener geolocalización
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            try {
              const updatedTask = await tasksService.completeTask(selectedTask.id, {
                latitude_fin: latitude,
                longitude_fin: longitude,
              });

              // Crear parte de trabajo de fin
              await workReportsService.createTextReport({
                tarea_id: selectedTask.id,
                contenido: `Tarea completada - Ubicación: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                tipo_evento: EventType.FIN,
              });

              setSelectedTask(updatedTask);
              await loadTasks();
              await loadReports(selectedTask.id);
              toast.success('Tarea completada con ubicación GPS');
            } catch (error: any) {
              toast.error('Error al completar tarea');
            }
          },
          (error) => {
            console.error('Error de geolocalización:', error);
            toast.error('No se pudo obtener la ubicación. Completando sin GPS...');
            // Completar sin GPS
            completeTaskWithoutGPS();
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0,
          }
        );
      } else {
        toast.error('Geolocalización no disponible');
        completeTaskWithoutGPS();
      }
    } catch (error: any) {
      toast.error('Error al completar tarea');
    }
  };

  const completeTaskWithoutGPS = async () => {
    if (!selectedTask) return;
    
    try {
      const updatedTask = await tasksService.completeTask(selectedTask.id);

      await workReportsService.createTextReport({
        tarea_id: selectedTask.id,
        contenido: 'Tarea completada',
        tipo_evento: EventType.FIN,
      });

      setSelectedTask(updatedTask);
      await loadTasks();
      await loadReports(selectedTask.id);
      toast.success('Tarea completada');
    } catch (error: any) {
      toast.error('Error al completar tarea');
    }
  };

  const handleSendTextReport = async () => {
    if (!selectedTask || !reportText.trim()) {
      toast.error('Por favor, escribe un mensaje');
      return;
    }

    try {
      setIsSubmitting(true);
      await workReportsService.createTextReport({
        tarea_id: selectedTask.id,
        contenido: reportText,
        tipo_evento: EventType.NOTA,
      });

      setReportText('');
      await loadReports(selectedTask.id);
      toast.success('Parte de trabajo enviado');
    } catch (error: any) {
      toast.error('Error al enviar parte de trabajo');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        await handleSendAudioReport(audioBlob);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setAudioChunks(chunks);
      setIsRecording(true);
      toast.success('Grabando audio...');
    } catch (error: any) {
      toast.error('Error al acceder al micrófono');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      toast.success('Grabación detenida. Procesando...');
    }
  };

  const handleSendAudioReport = async (audioBlob: Blob) => {
    if (!selectedTask) return;

    try {
      setIsSubmitting(true);
      const audioFile = new File([audioBlob], `audio-${Date.now()}.webm`, {
        type: 'audio/webm',
      });

      await workReportsService.createAudioReport({
        tarea_id: selectedTask.id,
        audio: audioFile,
        tipo_evento: EventType.NOTA,
      });

      await loadReports(selectedTask.id);
      toast.success('Audio procesado y transcrito');
    } catch (error: any) {
      toast.error('Error al procesar audio');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Cargando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-green-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold">Mis Tareas</h1>
              <p className="text-sm text-green-100 mt-1">{user?.nombre}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-green-700 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Task Selector */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seleccionar Tarea
          </label>
          <select
            value={selectedTask?.id || ''}
            onChange={(e) => {
              const task = tasks.find((t) => t.id === e.target.value);
              setSelectedTask(task || null);
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
          >
            <option value="">Selecciona una tarea</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.titulo} - {task.estado.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        {selectedTask && (
          <>
            {/* Task Details */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedTask.titulo}</h2>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{selectedTask.ubicacion}</span>
                </div>

                <div className="flex items-center gap-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{selectedTask.tipo_desinfeccion}</span>
                </div>

                {selectedTask.descripcion && (
                  <p className="text-gray-600 mt-2">{selectedTask.descripcion}</p>
                )}

                <div className="flex items-center gap-2 mt-4">
                  {selectedTask.estado === TaskStatus.COMPLETADA ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : selectedTask.estado === TaskStatus.EN_PROGRESO ? (
                    <Clock className="w-5 h-5 text-blue-600" />
                  ) : null}
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      selectedTask.estado === TaskStatus.COMPLETADA
                        ? 'bg-green-100 text-green-800'
                        : selectedTask.estado === TaskStatus.EN_PROGRESO
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {selectedTask.estado.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 grid grid-cols-2 gap-4">
                {selectedTask.estado === TaskStatus.PENDIENTE && (
                  <button
                    onClick={handleStartTask}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    <Play className="w-5 h-5" />
                    Iniciar Tarea
                  </button>
                )}

                {selectedTask.estado === TaskStatus.EN_PROGRESO && (
                  <button
                    onClick={handleCompleteTask}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium col-span-2"
                  >
                    <StopCircle className="w-5 h-5" />
                    Completar Tarea
                  </button>
                )}
              </div>
            </div>

            {/* Work Reports */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
              <h3 className="font-semibold text-gray-900 mb-4">Partes de Trabajo</h3>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {reports.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">
                    No hay partes de trabajo
                  </p>
                ) : (
                  reports.map((report) => (
                    <div
                      key={report.id}
                      className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                    >
                      <div className="flex justify-between items-start mb-2">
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
                        <span className="text-xs text-gray-500">
                          {format(new Date(report.timestamp_evento), 'PPp', { locale: es })}
                        </span>
                      </div>

                      {report.tipo_entrada === 'AUDIO' && (
                        <div className="flex items-center gap-2 mb-2">
                          <Mic className="w-4 h-4 text-gray-500" />
                          <span className="text-xs text-gray-500">
                            Audio transcrito ({report.idioma_detectado})
                          </span>
                        </div>
                      )}

                      <p className="text-sm text-gray-700">{report.contenido_transcrito}</p>

                      {report.audio_url && (
                        <audio
                          controls
                          className="w-full mt-2"
                          src={`http://localhost:3001${report.audio_url}`}
                        />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Input Area */}
            {selectedTask.estado === TaskStatus.EN_PROGRESO && (
              <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4">
                <div className="max-w-7xl mx-auto">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={isSubmitting}
                      className={`p-3 rounded-full transition ${
                        isRecording
                          ? 'bg-red-600 hover:bg-red-700 animate-pulse'
                          : 'bg-green-600 hover:bg-green-700'
                      } text-white disabled:opacity-50`}
                    >
                      <Mic className="w-5 h-5" />
                    </button>

                    <input
                      type="text"
                      value={reportText}
                      onChange={(e) => setReportText(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !isSubmitting) {
                          handleSendTextReport();
                        }
                      }}
                      placeholder={isRecording ? 'Grabando audio...' : 'Escribe un parte de trabajo...'}
                      disabled={isRecording || isSubmitting}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none disabled:bg-gray-100"
                    />

                    <button
                      onClick={handleSendTextReport}
                      disabled={!reportText.trim() || isSubmitting}
                      className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                  {isRecording && (
                    <p className="text-sm text-red-600 mt-2 text-center">
                      Grabando... Presiona el micrófono nuevamente para detener
                    </p>
                  )}
                  {isSubmitting && (
                    <p className="text-sm text-blue-600 mt-2 text-center">
                      Procesando...
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {!selectedTask && !isLoading && (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <p className="text-gray-500">Selecciona una tarea para comenzar</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Worker;
