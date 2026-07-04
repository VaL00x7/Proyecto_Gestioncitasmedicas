import { Injectable, signal, inject } from '@angular/core';
import { BitacoraService } from './bitacora.service';

export interface RespaldoHistorial {
  id: number;
  fechaHora: Date;
  usuario: string;
  tamanoBytes: number;
  estado: 'Exitoso' | 'Fallido';
  nombreArchivo: string;
}

@Injectable({
  providedIn: 'root'
})
export class BackupService {
  private readonly bitacora = inject(BitacoraService);
  
  private readonly _historial = signal<RespaldoHistorial[]>([]);
  public readonly historial = this._historial.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  private cargarDatos() {
    const datosGuardados = localStorage.getItem('clinica_respaldos');
    if (datosGuardados) {
      const parseados = JSON.parse(datosGuardados).map((r: any) => ({
        ...r,
        fechaHora: new Date(r.fechaHora)
      }));
      this._historial.set(parseados);
    }
  }

  private guardarEnStorage() {
    localStorage.setItem('clinica_respaldos', JSON.stringify(this._historial()));
  }

  generarRespaldo(): void {
    try {
      // 1. Recolectar datos
      const datos = {
        usuarios: JSON.parse(localStorage.getItem('clinica_usuarios') || '[]'),
        roles: JSON.parse(localStorage.getItem('clinica_roles') || '[]'),
        bitacora: JSON.parse(localStorage.getItem('clinica_bitacora') || '[]'),
        fechaGeneracion: new Date().toISOString()
      };

      // 2. Convertir a string
      const jsonString = JSON.stringify(datos, null, 2);
      const bytes = new Blob([jsonString]).size;
      
      // 3. Crear nombre de archivo
      const fecha = new Date();
      const nombreArchivo = `backup_saludintegral_${fecha.getFullYear()}${(fecha.getMonth()+1).toString().padStart(2, '0')}${fecha.getDate().toString().padStart(2, '0')}_${fecha.getTime()}.json`;

      // 4. (SIMULADO) Ya no forzamos la descarga física para no llenar la carpeta de descargas del usuario.
      // Se generaría un archivo JSON aquí en un entorno real.

      // 5. Registrar éxito
      const nuevoId = Math.max(...this._historial().map(h => h.id), 0) + 1;
      this._historial.update(h => [{
        id: nuevoId,
        fechaHora: new Date(),
        usuario: 'Ana Gómez (Administrador)',
        tamanoBytes: bytes,
        estado: 'Exitoso',
        nombreArchivo
      }, ...h]);

      this.guardarEnStorage();
      this.bitacora.registrar('Copias de Seguridad', 'Creación', `Generación exitosa de respaldo manual (${nombreArchivo}).`);

    } catch (error) {
      // Registrar fallo si algo saliera mal (poco probable en simulación)
      this.bitacora.registrar('Copias de Seguridad', 'Creación', `Fallo al generar respaldo: ${error}`);
    }
  }
}
