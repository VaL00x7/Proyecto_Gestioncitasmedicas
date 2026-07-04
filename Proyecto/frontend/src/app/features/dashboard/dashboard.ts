import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

export type IconoModulo = 'config' | 'admin' | 'reportes';

interface ModuloMenu {
  nombre: string;
  descripcion: string;
  icono: IconoModulo;
  ruta?: string;
}

interface Metrica {
  etiqueta: string;
  valor: string;
}

const MODULOS: ModuloMenu[] = [
  { nombre: 'Caja Registradora', icono: 'reportes', descripcion: 'Gestión de ingresos en efectivo y recibos.', ruta: '/caja' },
  { nombre: 'Calendario General', icono: 'reportes', descripcion: 'Panorama interactivo de la programación clínica.', ruta: '/calendario' },
  { nombre: 'Mi Consultorio', icono: 'reportes', descripcion: 'Portal exclusivo para doctores (atención y controles).', ruta: '/panel-medico' },
  { nombre: 'Agenda de Citas', icono: 'reportes', descripcion: 'Gestión y reserva de turnos médicos.', ruta: '/citas' },
  { nombre: 'Directorio de Pacientes', icono: 'reportes', descripcion: 'Gestión de datos demográficos y contacto.', ruta: '/pacientes' },
  { nombre: 'Personal Médico', icono: 'reportes', descripcion: 'Registro de doctores y asignación clínica.', ruta: '/medicos' },
  { nombre: 'Configuración de Horarios', icono: 'reportes', descripcion: 'Motor de disponibilidad de médicos.', ruta: '/horarios' },
  { nombre: 'Catálogo de Especialidades', icono: 'reportes', descripcion: 'Administrar los servicios médicos de la clínica.', ruta: '/especialidades' },
  { nombre: 'Gestión de Usuarios', icono: 'config', descripcion: 'Administrar cuentas de acceso para el personal.', ruta: '/usuarios' },
  { nombre: 'Gestión de Roles', icono: 'admin', descripcion: 'Definir perfiles de acceso y permisos operativos.', ruta: '/roles' },
  { nombre: 'Bitácora de Auditoría', icono: 'reportes', descripcion: 'Registro inmutable de la actividad de los usuarios.', ruta: '/bitacora' },
  { nombre: 'Copias de Seguridad', icono: 'config', descripcion: 'Descarga y resguardo seguro de la base de datos.', ruta: '/backup' }
];

const METRICAS: Metrica[] = [
  { etiqueta: 'Médicos activos', valor: '12' },
  { etiqueta: 'Citas hoy', valor: '34' },
  { etiqueta: 'Ingresos del día', valor: 'Bs 1.240' },
];

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {
  private readonly router = inject(Router);

  readonly modulos = MODULOS;
  readonly metricas = METRICAS;

  volverAlLogin(): void {
    this.router.navigateByUrl('/login');
  }

  navegarA(ruta: string): void {
    if (ruta) {
      this.router.navigate([ruta]);
    }
  }
}
