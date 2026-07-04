import { Injectable, signal, inject } from '@angular/core';
import { Especialidad, EstadoEspecialidad } from '../models/clinica.model';
import { BitacoraService } from './bitacora.service';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadService {
  private readonly bitacora = inject(BitacoraService);

  private readonly _especialidades = signal<Especialidad[]>([]);
  public readonly especialidades = this._especialidades.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_especialidades');
    if (datosGuardados) {
      this._especialidades.set(JSON.parse(datosGuardados));
    } else {
      const iniciales: Especialidad[] = [
        { id: 1, nombre: 'Cardiología', descripcion: 'Estudio, diagnóstico y tratamiento de las enfermedades del corazón.', estado: 'Vigente' },
        { id: 2, nombre: 'Pediatría', descripcion: 'Atención médica de bebés, niños y adolescentes.', estado: 'Vigente' },
        { id: 3, nombre: 'Neurología', descripcion: 'Trastornos del sistema nervioso central y periférico.', estado: 'Vigente' },
        { id: 4, nombre: 'Dermatología', descripcion: 'Enfermedades de la piel, cabello y uñas.', estado: 'Vigente' }
      ];
      this._especialidades.set(iniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_especialidades', JSON.stringify(this._especialidades()));
  }

  crearEspecialidad(nombre: string, descripcion: string): { success: boolean; error?: string } {
    const existe = this._especialidades().find(e => e.nombre.toLowerCase() === nombre.toLowerCase());
    
    if (existe) {
      return { success: false, error: 'La especialidad ya está registrada en el sistema.' };
    }

    const nuevoId = Math.max(...this._especialidades().map(e => e.id), 0) + 1;
    this._especialidades.update(esps => [...esps, { id: nuevoId, nombre, descripcion, estado: 'Vigente' }]);
    this.guardarEnStorage();
    
    this.bitacora.registrar('Especialidades', 'Creación', `Se registró la especialidad: ${nombre}`);
    return { success: true };
  }

  actualizarEspecialidad(id: number, datos: Partial<Especialidad>): { success: boolean; error?: string } {
    if (datos.nombre) {
      const existe = this._especialidades().find(e => e.nombre.toLowerCase() === datos.nombre!.toLowerCase() && e.id !== id);
      if (existe) {
        return { success: false, error: 'El nombre ya está siendo utilizado por otra especialidad.' };
      }
    }

    this._especialidades.update(esps => 
      esps.map(e => e.id === id ? { ...e, ...datos } : e)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Especialidades', 'Actualización', `Se modificó la especialidad ID ${id}`);
    return { success: true };
  }

  cambiarEstado(id: number, nuevoEstado: EstadoEspecialidad): boolean {
    const esp = this._especialidades().find(e => e.id === id);
    if (!esp) return false;

    this._especialidades.update(esps => 
      esps.map(e => e.id === id ? { ...e, estado: nuevoEstado } : e)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Especialidades', 'Actualización', `Se marcó la especialidad "${esp.nombre}" como ${nuevoEstado}`);
    return true;
  }
}
