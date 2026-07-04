import { Injectable, signal, inject } from '@angular/core';
import { Paciente, EstadoPaciente } from '../models/clinica.model';
import { BitacoraService } from './bitacora.service';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {
  private readonly bitacora = inject(BitacoraService);

  private readonly _pacientes = signal<Paciente[]>([]);
  public readonly pacientes = this._pacientes.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_pacientes');
    if (datosGuardados) {
      this._pacientes.set(JSON.parse(datosGuardados));
    } else {
      const iniciales: Paciente[] = [
        { 
          id: 1, 
          nombre: 'María López Vargas', 
          ci: '9876543', 
          telefono: '60012345', 
          correo: 'maria.lopez@email.com',
          fechaNacimiento: '1990-05-15',
          genero: 'Femenino',
          estado: 'Activo',
          fechaRegistro: new Date().toISOString()
        }
      ];
      this._pacientes.set(iniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_pacientes', JSON.stringify(this._pacientes()));
  }

  crearPaciente(datos: Omit<Paciente, 'id' | 'estado' | 'fechaRegistro'>): { success: boolean; error?: string; paciente?: Paciente } {
    const existeCI = this._pacientes().find(p => p.ci === datos.ci);
    if (existeCI) return { success: false, error: 'Ya existe un paciente registrado con ese CI.' };

    const nuevoId = Math.max(...this._pacientes().map(p => p.id), 0) + 1;
    const nuevoPaciente: Paciente = {
      ...datos,
      id: nuevoId,
      estado: 'Activo',
      fechaRegistro: new Date().toISOString()
    };

    this._pacientes.update(p => [...p, nuevoPaciente]);
    this.guardarEnStorage();
    
    this.bitacora.registrar('Pacientes', 'Creación', `Se registró al paciente: ${datos.nombre} (CI: ${datos.ci})`);
    
    return { success: true, paciente: nuevoPaciente };
  }

  actualizarPaciente(id: number, datos: Partial<Paciente>): { success: boolean; error?: string } {
    if (datos.ci) {
      const existeCI = this._pacientes().find(p => p.ci === datos.ci && p.id !== id);
      if (existeCI) return { success: false, error: 'Ese CI ya está registrado en otra historia clínica.' };
    }

    this._pacientes.update(pacientes => 
      pacientes.map(p => p.id === id ? { ...p, ...datos } : p)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Pacientes', 'Actualización', `Se modificó el expediente del paciente ID ${id}`);
    return { success: true };
  }

  cambiarEstado(id: number, nuevoEstado: EstadoPaciente): boolean {
    const pac = this._pacientes().find(p => p.id === id);
    if (!pac) return false;

    this._pacientes.update(pacientes => 
      pacientes.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Pacientes', 'Actualización', `Paciente ${pac.nombre} cambió su estado a ${nuevoEstado}`);
    return true;
  }
}
