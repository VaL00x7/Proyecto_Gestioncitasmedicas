import { Injectable, signal, inject } from '@angular/core';
import { Rol } from '../models/usuario.model';
import { UsuarioService } from './usuario.service';
import { BitacoraService } from './bitacora.service';

export const MODULOS_SISTEMA = [
  { id: 'usuarios', nombre: 'Gestión de Usuarios' },
  { id: 'roles', nombre: 'Gestión de Roles y Permisos' },
  { id: 'administracion', nombre: 'Administración Clínica (Pacientes, Médicos)' },
  { id: 'reportes', nombre: 'Reportes y Estadísticas' }
];

@Injectable({
  providedIn: 'root'
})
export class RolService {
  private readonly usuarioService = inject(UsuarioService);
  private readonly bitacora = inject(BitacoraService);

  private readonly _roles = signal<Rol[]>([]);
  public readonly roles = this._roles.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_roles');
    if (datosGuardados) {
      this._roles.set(JSON.parse(datosGuardados));
    } else {
      const iniciales: Rol[] = [
        { id: 1, nombre: 'Administrador', permisos: ['usuarios', 'roles', 'administracion', 'reportes'] },
        { id: 2, nombre: 'Médico', permisos: ['administracion', 'reportes'] },
        { id: 3, nombre: 'Recepcionista', permisos: ['administracion'] }
      ];
      this._roles.set(iniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_roles', JSON.stringify(this._roles()));
  }

  crearRol(nombre: string): { success: boolean; error?: string } {
    const existe = this._roles().find(r => r.nombre.toLowerCase() === nombre.toLowerCase());
    if (existe) {
      return { success: false, error: 'El rol ya existe.' };
    }
    const nuevoId = Math.max(...this._roles().map(r => r.id), 0) + 1;
    this._roles.update(roles => [...roles, { id: nuevoId, nombre, permisos: [] }]);
    this.guardarEnStorage();
    
    this.bitacora.registrar('Roles', 'Creación', `Se creó el rol "${nombre}"`);
    return { success: true };
  }

  actualizarRol(id: number, nombre: string): { success: boolean; error?: string } {
    const existe = this._roles().find(r => r.nombre.toLowerCase() === nombre.toLowerCase() && r.id !== id);
    if (existe) {
      return { success: false, error: 'El nombre de rol ya está en uso.' };
    }
    
    this._roles.update(roles => 
      roles.map(r => r.id === id ? { ...r, nombre } : r)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Roles', 'Actualización', `Se actualizó el nombre del rol ID ${id} a "${nombre}"`);
    return { success: true };
  }

  actualizarPermisos(id: number, permisos: string[]): { success: boolean; error?: string } {
    if (id === 1) {
      return { success: false, error: 'Acceso Denegado: No se pueden modificar los permisos del Superadministrador.' };
    }

    this._roles.update(roles => 
      roles.map(r => r.id === id ? { ...r, permisos } : r)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Roles', 'Permisos', `Se actualizaron los permisos del rol ID ${id}`);
    return { success: true };
  }

  eliminarRol(id: number): { success: boolean; error?: string } {
    if (id === 1) {
      return { success: false, error: 'Acceso Denegado: No se puede eliminar al Superadministrador.' };
    }

    const usuarios = this.usuarioService.usuarios();
    const enUso = usuarios.some(u => u.rolId === id && u.estado === 'Activo');
    
    if (enUso) {
      return { success: false, error: 'No se puede eliminar: El rol está asignado a usuarios activos.' };
    }

    const rol = this._roles().find(r => r.id === id);
    this._roles.update(roles => roles.filter(r => r.id !== id));
    this.guardarEnStorage();
    
    this.bitacora.registrar('Roles', 'Eliminación', `Se eliminó el rol "${rol?.nombre}"`);
    return { success: true };
  }

  obtenerNombreRol(id: number): string {
    const rol = this._roles().find(r => r.id === id);
    return rol ? rol.nombre : 'Desconocido';
  }
}
