import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest, WorkReportType, EventType } from '../types';
import { OpenAIService } from '../services/openai.service';
import fs from 'fs';
import path from 'path';

export class WorkReportsController {
  /**
   * Obtener partes de trabajo de una tarea
   */
  static async getWorkReports(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { tareaId } = req.params;

      const result = await pool.query(
        `SELECT pt.*, u.nombre as trabajador_nombre
         FROM partes_trabajo pt
         JOIN usuarios u ON pt.trabajador_id = u.id
         WHERE pt.tarea_id = $1
         ORDER BY pt.timestamp_evento DESC`,
        [tareaId]
      );

      res.json({
        success: true,
        data: { reports: result.rows },
      });
    } catch (error: any) {
      console.error('Error al obtener partes de trabajo:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Crear parte de trabajo con texto
   */
  static async createTextReport(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { tarea_id, contenido, tipo_evento } = req.body;

      if (!tarea_id || !contenido || !tipo_evento) {
        res.status(400).json({
          success: false,
          error: 'tarea_id, contenido y tipo_evento son requeridos',
        });
        return;
      }

      // Validar que el usuario esté asignado a la tarea
      const taskCheck = await pool.query(
        'SELECT id FROM tareas WHERE id = $1 AND asignado_a = $2',
        [tarea_id, req.user.id]
      );

      if (taskCheck.rows.length === 0) {
        res.status(403).json({
          success: false,
          error: 'No tienes permiso para agregar partes a esta tarea',
        });
        return;
      }

      // Detectar idioma del texto
      const idioma = await OpenAIService.detectLanguage(contenido);

      // Traducir si no está en español
      let contenidoTraducido = contenido;
      if (idioma !== 'es') {
        contenidoTraducido = await OpenAIService.translateToSpanish(contenido, idioma);
      }

      const result = await pool.query(
        `INSERT INTO partes_trabajo
         (tarea_id, trabajador_id, tipo_entrada, contenido_original, contenido_transcrito,
          idioma_detectado, idioma_traducido, tipo_evento)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING *`,
        [
          tarea_id,
          req.user.id,
          WorkReportType.TEXTO,
          contenido,
          contenidoTraducido,
          idioma,
          'es',
          tipo_evento,
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Parte de trabajo creado exitosamente',
        data: { report: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al crear parte de trabajo:', error);
      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }

  /**
   * Crear parte de trabajo con audio
   */
  static async createAudioReport(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: 'Usuario no autenticado',
        });
        return;
      }

      const { tarea_id, tipo_evento } = req.body;
      const audioFile = req.file;

      if (!tarea_id || !tipo_evento || !audioFile) {
        res.status(400).json({
          success: false,
          error: 'tarea_id, tipo_evento y archivo de audio son requeridos',
        });
        return;
      }

      // Validar que el usuario esté asignado a la tarea
      const taskCheck = await pool.query(
        'SELECT id FROM tareas WHERE id = $1 AND asignado_a = $2',
        [tarea_id, req.user.id]
      );

      if (taskCheck.rows.length === 0) {
        res.status(403).json({
          success: false,
          error: 'No tienes permiso para agregar partes a esta tarea',
        });
        return;
      }

      // Procesar audio: transcribir y traducir
      const audioPath = audioFile.path;
      const { originalText, translatedText, detectedLanguage } =
        await OpenAIService.processAudio(audioPath);

      // Guardar ruta relativa del audio
      const audioUrl = `/uploads/${audioFile.filename}`;

      const result = await pool.query(
        `INSERT INTO partes_trabajo
         (tarea_id, trabajador_id, tipo_entrada, contenido_original, contenido_transcrito,
          idioma_detectado, idioma_traducido, audio_url, tipo_evento)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          tarea_id,
          req.user.id,
          WorkReportType.AUDIO,
          originalText,
          translatedText,
          detectedLanguage,
          'es',
          audioUrl,
          tipo_evento,
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Parte de trabajo de audio creado exitosamente',
        data: { report: result.rows[0] },
      });
    } catch (error: any) {
      console.error('Error al crear parte de trabajo de audio:', error);

      // Eliminar archivo de audio si hubo error
      if (req.file) {
        try {
          fs.unlinkSync(req.file.path);
        } catch (unlinkError) {
          console.error('Error al eliminar archivo:', unlinkError);
        }
      }

      res.status(500).json({
        success: false,
        error: 'Error interno del servidor',
      });
    }
  }
}
