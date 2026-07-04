import { Injectable, signal, inject } from '@angular/core';
import { Medico, EstadoMedico } from '../models/clinica.model';
import { BitacoraService } from './bitacora.service';
import { UsuarioService } from './usuario.service';
import { EspecialidadService } from './especialidad.service';

@Injectable({
  providedIn: 'root'
})
export class MedicoService {
  private readonly bitacora = inject(BitacoraService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly especialidadService = inject(EspecialidadService);

  private readonly _medicos = signal<Medico[]>([]);
  public readonly medicos = this._medicos.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_medicos');
    if (datosGuardados) {
      this._medicos.set(JSON.parse(datosGuardados));
    } else {
      const iniciales: Medico[] = [
        { id: 1, nombre: 'Dr. Roberto Silva', ci: '4567891', telefono: '70011223', especialidadId: 1, usuarioId: 2, estado: 'Activo' }
      ];
      this._medicos.set(iniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_medicos', JSON.stringify(this._medicos()));
  }

  crearMedico(datos: Omit<Medico, 'id' | 'usuarioId' | 'estado'>): { success: boolean; error?: string } {
    // 1. Validar que no exista el mismo CI
    const existeCI = this._medicos().find(m => m.ci === datos.ci);
    if (existeCI) return { success: false, error: 'Ya existe un médico registrado con ese Carnet de Identidad.' };

    // 2. Generar datos para la cuenta de usuario automáticamente
    const primerNombre = datos.nombre.split(' ')[0].toLowerCase().replace('dr.', '').replace('dra.', '').trim();
    const primerApellido = (datos.nombre.split(' ')[1] || '').toLowerCase().trim();
    const correoGenerado = `${primerNombre.charAt(0)}${primerApellido}@saludintegral.com`;
    const claveGenerada = `Med-${datos.ci}`; // La contraseña temporal es su CI

    // 3. Crear el Usuario (Rol 2 = Médico)
    const resUsuario = this.usuarioService.crearUsuario({
      nombre: datos.nombre,
      correo: correoGenerado,
      clave: claveGenerada,
      rolId: 2,
      estado: 'Activo'
    });

    if (!resUsuario.success) {
      return { success: false, error: `No se pudo crear la cuenta de acceso: ${resUsuario.error}` };
    }

    // Obtener el ID del usuario recién creado
    const usuarios = this.usuarioService.usuarios();
    const usuarioCreado = usuarios[usuarios.length - 1];

    // 4. Crear el Médico
    const nuevoId = Math.max(...this._medicos().map(m => m.id), 0) + 1;
    this._medicos.update(medicos => [...medicos, { 
      ...datos, 
      id: nuevoId, 
      usuarioId: usuarioCreado.id,
      estado: 'Activo'
    }]);
    
    this.guardarEnStorage();
    this.bitacora.registrar('Médicos', 'Creación', `Se registró al médico ${datos.nombre} y se le creó la cuenta de acceso ${correoGenerado}`);
    
    return { success: true };
  }

  actualizarMedico(id: number, datos: Partial<Medico>): { success: boolean; error?: string } {
    if (datos.ci) {
      const existeCI = this._medicos().find(m => m.ci === datos.ci && m.id !== id);
      if (existeCI) return { success: false, error: 'Ese Carnet de Identidad pertenece a otro médico.' };
    }

    this._medicos.update(medicos => 
      medicos.map(m => m.id === id ? { ...m, ...datos } : m)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Médicos', 'Actualización', `Se actualizaron los datos del médico ID ${id}`);
    return { success: true };
  }

  cambiarEstado(id: number, nuevoEstado: EstadoMedico): boolean {
    const med = this._medicos().find(m => m.id === id);
    if (!med) return false;

    // Si damos de baja al médico o lo mandamos de vacaciones, podríamos suspender su acceso al sistema
    if (nuevoEstado === 'Inactivo') {
      this.usuarioService.cambiarEstado(med.usuarioId, 'Suspendido');
    } else if (nuevoEstado === 'Activo') {
      this.usuarioService.cambiarEstado(med.usuarioId, 'Activo');
    }

    this._medicos.update(medicos => 
      medicos.map(m => m.id === id ? { ...m, estado: nuevoEstado } : m)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Médicos', 'Actualización', `El médico ${med.nombre} cambió su estado a ${nuevoEstado}`);
    return true;
  }

  obtenerNombreEspecialidad(id: number): string {
    const esp = this.especialidadService.especialidades().find(e => e.id === id);
    return esp ? esp.nombre : 'Sin asignar';
  }
}
