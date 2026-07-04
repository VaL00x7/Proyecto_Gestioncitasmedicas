import { Injectable, signal } from '@angular/core';

export type AccionBitacora = 'Creación' | 'Actualización' | 'Eliminación' | 'Autenticación' | 'Permisos';

export interface RegistroBitacora {
  id: number;
  usuario: string; // Nombre de quien hizo la acción
  fechaHora: Date;
  modulo: string;
  accion: AccionBitacora;
  detalle: string;
}

@Injectable({
  providedIn: 'root'
})
export class BitacoraService {
  private readonly _logs = signal<RegistroBitacora[]>([]);
  public readonly logs = this._logs.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_bitacora');
    if (datosGuardados) {
      // Parsear y convertir strings a objetos Date
      const parseados = JSON.parse(datosGuardados).map((log: any) => ({
        ...log,
        fechaHora: new Date(log.fechaHora)
      }));
      this._logs.set(parseados);
    } else {
      // Semilla inicial con datos realistas para una simulación completa
      const ahora = new Date();
      const logsIniciales: RegistroBitacora[] = [
        { id: 12, usuario: 'Dr. Roberto Silva (Médico)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 5), modulo: 'Autenticación', accion: 'Autenticación', detalle: 'Inicio de sesión exitoso.' },
        { id: 11, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 120), modulo: 'Permisos', accion: 'Permisos', detalle: 'Se actualizaron los permisos del rol ID 3 (Recepcionista).' },
        { id: 10, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 5), modulo: 'Roles', accion: 'Actualización', detalle: 'Se actualizó el nombre del rol ID 3 a "Recepcionista".' },
        { id: 9, usuario: 'Carla Ruiz (Recepcionista)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 24), modulo: 'Autenticación', accion: 'Autenticación', detalle: 'Inicio de sesión exitoso.' },
        { id: 8, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 26), modulo: 'Usuarios', accion: 'Creación', detalle: 'Se registró el usuario cruiz@saludintegral.com' },
        { id: 7, usuario: 'Sistema', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 48), modulo: 'Autenticación', accion: 'Autenticación', detalle: 'Bloqueo temporal a rsilva@saludintegral.com por 3 intentos fallidos.' },
        { id: 6, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 72), modulo: 'Roles', accion: 'Creación', detalle: 'Se creó el rol "Médico"' },
        { id: 5, usuario: 'Sistema', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 73), modulo: 'Sistema', accion: 'Creación', detalle: 'Inicialización del módulo de permisos base.' },
        { id: 4, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 74), modulo: 'Usuarios', accion: 'Actualización', detalle: 'Se actualizaron los datos del usuario ID 2' },
        { id: 3, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 75), modulo: 'Usuarios', accion: 'Creación', detalle: 'Se registró el usuario rsilva@saludintegral.com' },
        { id: 2, usuario: 'Ana Gómez (Administrador)', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 80), modulo: 'Autenticación', accion: 'Autenticación', detalle: 'Inicio de sesión exitoso.' },
        { id: 1, usuario: 'Sistema', fechaHora: new Date(ahora.getTime() - 1000 * 60 * 60 * 96), modulo: 'Sistema', accion: 'Creación', detalle: 'Despliegue inicial de la plataforma de la Clínica.' }
      ];
      this._logs.set(logsIniciales);
      this.guardarEnStorage();
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_bitacora', JSON.stringify(this._logs()));
  }

  registrar(modulo: string, accion: AccionBitacora, detalle: string): void {
    const nuevoId = Math.max(...this._logs().map(l => l.id), 0) + 1;
    const nuevoRegistro: RegistroBitacora = {
      id: nuevoId,
      usuario: 'Ana Gómez (Administrador)', 
      fechaHora: new Date(),
      modulo,
      accion,
      detalle
    };

    // Insertar al inicio para ver el más reciente primero
    this._logs.update(logs => [nuevoRegistro, ...logs]);
    this.guardarEnStorage(); // Persistir el cambio
  }
}
