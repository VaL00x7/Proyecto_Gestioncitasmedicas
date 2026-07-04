import { Injectable, signal, inject } from '@angular/core';
import { Usuario, EstadoUsuario } from '../models/usuario.model';
import { BitacoraService } from './bitacora.service';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly bitacora = inject(BitacoraService);

  private readonly _usuarios = signal<Usuario[]>([]);
  public readonly usuarios = this._usuarios.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_usuarios');
    if (datosGuardados) {
      this._usuarios.set(JSON.parse(datosGuardados));
    } else {
      const iniciales: Usuario[] = [
        { id: 1, nombre: 'Ana Gómez', correo: 'admin@saludintegral.com', rolId: 1, estado: 'Activo', clave: 'Admin123*' },
        { id: 2, nombre: 'Dr. Roberto Silva', correo: 'rsilva@saludintegral.com', rolId: 2, estado: 'Activo', clave: 'Medico123*' },
        { id: 3, nombre: 'Carla Ruiz', correo: 'cruiz@saludintegral.com', rolId: 3, estado: 'Suspendido', clave: 'Recep123*' }
      ];
      this._usuarios.set(iniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_usuarios', JSON.stringify(this._usuarios()));
  }

  crearUsuario(nuevoUsuario: Omit<Usuario, 'id'>): { success: boolean; error?: string } {
    const existe = this._usuarios().find(u => u.correo.toLowerCase() === nuevoUsuario.correo.toLowerCase());
    
    if (existe) {
      return { success: false, error: 'El correo institucional ya está registrado.' };
    }

    const nuevoId = Math.max(...this._usuarios().map(u => u.id), 0) + 1;
    this._usuarios.update(usuarios => [...usuarios, { ...nuevoUsuario, id: nuevoId }]);
    this.guardarEnStorage();
    
    this.bitacora.registrar('Usuarios', 'Creación', `Se registró el usuario ${nuevoUsuario.correo}`);
    return { success: true };
  }

  actualizarUsuario(id: number, datos: Partial<Usuario>): { success: boolean; error?: string } {
    if (datos.correo) {
      const existe = this._usuarios().find(u => u.correo.toLowerCase() === datos.correo!.toLowerCase() && u.id !== id);
      if (existe) {
        return { success: false, error: 'El nuevo correo ya está siendo usado por otro usuario.' };
      }
    }

    this._usuarios.update(usuarios => 
      usuarios.map(u => u.id === id ? { ...u, ...datos } : u)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Usuarios', 'Actualización', `Se actualizaron los datos del usuario ID ${id}`);
    return { success: true };
  }

  cambiarEstado(id: number, nuevoEstado: EstadoUsuario): boolean {
    this._usuarios.update(usuarios => 
      usuarios.map(u => u.id === id ? { ...u, estado: nuevoEstado } : u)
    );
    this.guardarEnStorage();
    
    this.bitacora.registrar('Usuarios', 'Actualización', `Se cambió el estado del usuario ID ${id} a ${nuevoEstado}`);
    return true;
  }
}
