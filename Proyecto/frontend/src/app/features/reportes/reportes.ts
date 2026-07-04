import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ComprobanteService } from '../../core/services/comprobante.service';
import { CitaService } from '../../core/services/cita.service';
import { MedicoService } from '../../core/services/medico.service';
import { PacienteService } from '../../core/services/paciente.service';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css'
})
export class Reportes {
  private readonly comprobanteService = inject(ComprobanteService);
  private readonly citaService = inject(CitaService);
  public readonly medicoService = inject(MedicoService);
  private readonly pacienteService = inject(PacienteService);

  // Tabs
  public activeTab = signal<'ingresos' | 'citas' | 'rendimiento'>('ingresos');

  // Filtros de fecha (por defecto mes actual)
  public fechaDesde = signal<string>(this.obtenerFechaInicioMes());
  public fechaHasta = signal<string>(this.obtenerFechaHoy());

  // Funciones de utilidad
  private obtenerFechaHoy(): string {
    return new Date().toISOString().split('T')[0];
  }

  private obtenerFechaInicioMes(): string {
    const d = new Date();
    d.setDate(1);
    return d.toISOString().split('T')[0];
  }

  cambiarTab(tab: 'ingresos' | 'citas' | 'rendimiento') {
    this.activeTab.set(tab);
  }

  getNombrePaciente(id: number): string {
    return this.pacienteService.pacientes().find(p => p.id === id)?.nombre || 'Desconocido';
  }

  getNombreMedico(id: number): string {
    return this.medicoService.medicos().find(m => m.id === id)?.nombre || 'Desconocido';
  }

  imprimirReporte() {
    window.print();
  }

  exportarCSV() {
    // Pendiente: Generar y descargar CSV según el tab activo
    alert('Exportar a CSV se implementará pronto.');
  }
}
