import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

export type IconoModulo = 'config' | 'admin' | 'reportes';

export interface MenuItem {
  nombre: string;
  icono: string;
  ruta: string;
}

export interface GrupoMenu {
  titulo: string;
  items: MenuItem[];
}

const MENU_DATA: GrupoMenu[] = [
  {
    titulo: 'Principal',
    items: [
      { nombre: 'Panel Inicial', icono: 'reportes', ruta: '/dashboard' }
    ]
  },
  {
    titulo: 'Recepción y Atención',
    items: [
      { nombre: 'Agenda de Citas', icono: 'reportes', ruta: '/citas' },
      { nombre: 'Calendario General', icono: 'reportes', ruta: '/calendario' }
    ]
  },
  {
    titulo: 'Finanzas y Facturación',
    items: [
      { nombre: 'Caja Registradora', icono: 'reportes', ruta: '/caja' }
    ]
  },
  {
    titulo: 'Reportes y Analíticas',
    items: [
      { nombre: 'Reportes Gerenciales', icono: 'reportes', ruta: '/reportes' }
    ]
  },
  {
    titulo: 'Portal del Médico',
    items: [
      { nombre: 'Mi Consultorio', icono: 'medic', ruta: '/panel-medico' }
    ]
  },
  {
    titulo: 'Administración Médica',
    items: [
      { nombre: 'Pacientes', icono: 'medic', ruta: '/pacientes' },
      { nombre: 'Especialidades', icono: 'medic', ruta: '/especialidades' },
      { nombre: 'Personal Médico', icono: 'medic', ruta: '/medicos' },
      { nombre: 'Horarios Médicos', icono: 'reportes', ruta: '/horarios' }
    ]
  },
  {
    titulo: 'Configuración del Sistema',
    items: [
      { nombre: 'Gestión de Usuarios', icono: 'config', ruta: '/usuarios' },
      { nombre: 'Gestión de Roles', icono: 'admin', ruta: '/roles' },
      { nombre: 'Bitácora', icono: 'reportes', ruta: '/bitacora' },
      { nombre: 'Copias de Seguridad', icono: 'config', ruta: '/backup' }
    ]
  }
];

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayout {
  private router = inject(Router);
  
  public grupos = MENU_DATA;

  volverAlLogin(): void {
    this.router.navigateByUrl('/login');
  }
}
