import { Injectable, signal, inject } from '@angular/core';
import { Cita, EstadoCita } from '../models/clinica.model';
import { BitacoraService } from './bitacora.service';
import { HorarioService, BloqueHorario } from './horario.service';

export interface SlotCita extends BloqueHorario {
  disponible: boolean;
  citaId?: number;
  pacienteId?: number;
  esControl?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CitaService {
  private readonly bitacora = inject(BitacoraService);
  private readonly horarioService = inject(HorarioService);

  private readonly _citas = signal<Cita[]>([]);
  public readonly citas = this._citas.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_citas');
    if (datosGuardados) {
      this._citas.set(JSON.parse(datosGuardados));
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_citas', JSON.stringify(this._citas()));
  }

  /**
   * MOTOR PRINCIPAL: Cruza los bloques teóricos del médico con las citas reales
   */
  obtenerDisponibilidad(medicoId: number, fecha: string): SlotCita[] {
    // 1. Obtener los bloques teóricos (esto ya descarta feriados)
    const bloquesTeoricos = this.horarioService.generarBloquesDisponibles(medicoId, fecha);

    // 2. Obtener las citas programadas para ese médico en esa fecha
    const citasDelDia = this._citas().filter(c => 
      c.medicoId === medicoId && 
      c.fecha === fecha && 
      (c.estado === 'Programada' || c.estado === 'Completada')
    );

    // 3. Mapear y marcar cuáles están disponibles
    return bloquesTeoricos.map(bloque => {
      // Buscar si hay una cita que coincida exactamente con esta hora de inicio
      const citaOcupante = citasDelDia.find(c => c.horaInicio === bloque.horaInicio);
      
      return {
        horaInicio: bloque.horaInicio,
        horaFin: bloque.horaFin,
        disponible: !citaOcupante,
        citaId: citaOcupante?.id,
        pacienteId: citaOcupante?.pacienteId,
        esControl: citaOcupante?.esControl
      };
    });
  }

  crearCita(datos: Omit<Cita, 'id' | 'estado'>): { success: boolean; error?: string; citaId?: number } {
    // Validación Anti-Choques por seguridad extra
    const ocupado = this._citas().find(c => 
      c.medicoId === datos.medicoId && 
      c.fecha === datos.fecha && 
      c.horaInicio === datos.horaInicio &&
      (c.estado === 'Programada' || c.estado === 'Completada')
    );

    if (ocupado) {
      return { success: false, error: 'Este espacio horario ya acaba de ser reservado por otro paciente.' };
    }

    const nuevoId = Math.max(...this._citas().map(c => c.id), 0) + 1;
    this._citas.update(citas => [...citas, { 
      ...datos, 
      id: nuevoId, 
      estado: 'Programada',
      estadoPago: 'Pendiente',
      tarifa: 150
    }]);
    
    this.guardarEnStorage();
    this.bitacora.registrar('Citas', 'Creación', `Se programó cita (Med: ${datos.medicoId}, Pac: ${datos.pacienteId}) para el ${datos.fecha} a las ${datos.horaInicio}`);
    
    return { success: true, citaId: nuevoId };
  }

  cancelarCita(id: number, motivo: string): boolean {
    const cita = this._citas().find(c => c.id === id);
    if (!cita) return false;

    this._citas.update(citas => 
      citas.map(c => c.id === id ? { ...c, estado: 'Cancelada', motivoCancelacion: motivo } : c)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Citas', 'Actualización', `Se canceló la cita ${id}. Motivo: ${motivo}`);
    return true;
  }

  pagarCita(id: number, cajeroId: number, tarifaFinal: number, metodoPago: 'Efectivo' | 'Tarjeta' | 'QR'): boolean {
    const cita = this._citas().find(c => c.id === id);
    if (!cita) return false;

    this._citas.update(citas => 
      citas.map(c => c.id === id ? { ...c, estadoPago: 'Pagado', cajeroId, tarifa: tarifaFinal, metodoPago } : c)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Citas', 'Actualización', `Cobro registrado para la cita ${id} vía ${metodoPago} por cajero ${cajeroId}. Monto: ${tarifaFinal} Bs.`);
    return true;
  }
}
