import { Injectable, signal, inject } from '@angular/core';
import { HorarioRegular, ExcepcionHorario } from '../models/clinica.model';
import { BitacoraService } from './bitacora.service';
import { MedicoService } from './medico.service';

export interface BloqueHorario {
  horaInicio: string;
  horaFin: string;
}

@Injectable({
  providedIn: 'root'
})
export class HorarioService {
  private readonly bitacora = inject(BitacoraService);
  private readonly medicoService = inject(MedicoService);

  private readonly _horariosRegulares = signal<HorarioRegular[]>([]);
  private readonly _excepciones = signal<ExcepcionHorario[]>([]);

  public readonly horariosRegulares = this._horariosRegulares.asReadonly();
  public readonly excepciones = this._excepciones.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const hrGuardados = localStorage.getItem('clinica_horarios');
    const exGuardadas = localStorage.getItem('clinica_excepciones');
    
    if (hrGuardados) {
      this._horariosRegulares.set(JSON.parse(hrGuardados));
    } else {
      // Horario por defecto: Dr. Roberto Silva (ID: 1) trabaja Lunes a Viernes de 08:00 a 14:00 (citas de 30 min)
      const iniciales: HorarioRegular[] = [1,2,3,4,5].map(dia => ({
        medicoId: 1,
        diaSemana: dia,
        horaInicio: '08:00',
        horaFin: '14:00',
        duracionConsulta: 30
      }));
      this._horariosRegulares.set(iniciales);
      localStorage.setItem('clinica_horarios', JSON.stringify(iniciales));
    }

    if (exGuardadas) {
      this._excepciones.set(JSON.parse(exGuardadas));
    }
  }

  private guardarHorarios() {
    localStorage.setItem('clinica_horarios', JSON.stringify(this._horariosRegulares()));
  }

  private guardarExcepciones() {
    localStorage.setItem('clinica_excepciones', JSON.stringify(this._excepciones()));
  }

  obtenerHorarioMedico(medicoId: number): HorarioRegular[] {
    return this._horariosRegulares().filter(h => h.medicoId === medicoId);
  }

  obtenerExcepcionesMedico(medicoId: number): ExcepcionHorario[] {
    return this._excepciones().filter(e => e.medicoId === medicoId);
  }

  guardarHorarioMedico(medicoId: number, horarios: HorarioRegular[]) {
    // Reemplazamos todos los horarios de este médico
    this._horariosRegulares.update(actuales => [
      ...actuales.filter(h => h.medicoId !== medicoId),
      ...horarios
    ]);
    this.guardarHorarios();
    this.bitacora.registrar('Horarios', 'Actualización', `Se actualizaron los horarios regulares del médico ID ${medicoId}`);
  }

  agregarExcepcion(excepcion: Omit<ExcepcionHorario, 'id'>) {
    // Validar que no exista la misma fecha
    const existe = this._excepciones().find(e => e.medicoId === excepcion.medicoId && e.fecha === excepcion.fecha);
    if (existe) return false;

    const nuevoId = Math.max(...this._excepciones().map(e => e.id), 0) + 1;
    this._excepciones.update(excs => [...excs, { ...excepcion, id: nuevoId }]);
    this.guardarExcepciones();
    this.bitacora.registrar('Horarios', 'Creación', `Se bloqueó el día ${excepcion.fecha} para el médico ID ${excepcion.medicoId}`);
    return true;
  }

  eliminarExcepcion(id: number) {
    this._excepciones.update(excs => excs.filter(e => e.id !== id));
    this.guardarExcepciones();
  }

  // --- MOTOR MATEMÁTICO DE DISPONIBILIDAD ---

  /**
   * Genera los bloques de tiempo disponibles para un médico en una fecha específica.
   */
  generarBloquesDisponibles(medicoId: number, fechaStr: string): BloqueHorario[] {
    // 1. Validar si la fecha es una excepción (Día libre completo)
    const excepcion = this._excepciones().find(e => e.medicoId === medicoId && e.fecha === fechaStr);
    if (excepcion) {
      return []; // No hay bloques disponibles, está de vacaciones o feriado
    }

    // 2. Obtener el día de la semana (0=Domingo, 1=Lunes...)
    // Importante: parsear la fecha de forma segura (añadimos T00:00:00 para evitar desfasaje por zona horaria)
    const fechaObj = new Date(`${fechaStr}T00:00:00`); 
    const diaSemana = fechaObj.getDay(); 

    // 3. Buscar el horario regular para ese día
    const horarioDia = this._horariosRegulares().find(h => h.medicoId === medicoId && h.diaSemana === diaSemana);
    
    // Si no trabaja ese día, retorna vacío
    if (!horarioDia) return [];

    // 4. Generar los bloques de tiempo
    const bloques: BloqueHorario[] = [];
    const [horaInicio, minInicio] = horarioDia.horaInicio.split(':').map(Number);
    const [horaFin, minFin] = horarioDia.horaFin.split(':').map(Number);
    
    let actualMins = horaInicio * 60 + minInicio;
    const finMins = horaFin * 60 + minFin;
    const duracion = horarioDia.duracionConsulta;

    while (actualMins + duracion <= finMins) {
      const hIniStr = Math.floor(actualMins / 60).toString().padStart(2, '0');
      const mIniStr = (actualMins % 60).toString().padStart(2, '0');
      
      const sigMins = actualMins + duracion;
      const hFinStr = Math.floor(sigMins / 60).toString().padStart(2, '0');
      const mFinStr = (sigMins % 60).toString().padStart(2, '0');

      bloques.push({
        horaInicio: `${hIniStr}:${mIniStr}`,
        horaFin: `${hFinStr}:${mFinStr}`
      });

      actualMins = sigMins;
    }

    return bloques;
  }
}
