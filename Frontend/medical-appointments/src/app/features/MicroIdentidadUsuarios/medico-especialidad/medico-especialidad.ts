
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  MedicoIdentidadService,
  MedicoIdentidad,
  MedicoCrear,
  MedicoActualizar
} from '../../../core/services/MicroIdentidadUsuarios/medico-identidad';

import {
  EspecialidadesService,
  Especialidad,
  EspecialidadCrear,
  EspecialidadActualizar
} from '../../../core/services/MicroIdentidadUsuarios/especialidades';

import {
  MedicoEspecialidadesService,
  MedicoEspecialidad as MedicoEspecialidadRelacion
} from '../../../core/services/MicroIdentidadUsuarios/medico-especialidad';

import {
  UsuariosService,
  Usuario
} from '../../../core/services/MicroIdentidadUsuarios/usuarios';

import { BotonesAcciones } from '../../../shared/components/botones-acciones/botones-acciones';
import { Paginacion } from '../../../shared/components/paginacion/paginacion';

@Component({
  selector: 'app-medico-especialidad',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    BotonesAcciones,
    Paginacion
  ],
  templateUrl: './medico-especialidad.html',
  styleUrl: './medico-especialidad.css'
})
export class MedicoEspecialidad implements OnInit {

  pestana: 'medicos' | 'especialidades' = 'medicos';

  medicos = signal<MedicoIdentidad[]>([]);
  usuarios = signal<Usuario[]>([]);
  especialidades = signal<Especialidad[]>([]);
  relaciones = signal<MedicoEspecialidadRelacion[]>([]);

  paginaActual = 1;
  tamanoPagina = 10;
  totalRegistros = 0;
  totalPaginas = 1;

  filtro = '';

  mostrarFormulario = false;
  mostrarAsignacion = false;

  modoFormulario: 'nuevo' | 'ver' | 'editar' = 'nuevo';
  guardando = false;

  medicoSeleccionado: MedicoIdentidad | null = null;
  especialidadSeleccionada: Especialidad | null = null;

  medicoFormulario: MedicoCrear & { idMedico?: number } =
    this.medicoVacio();

  especialidadFormulario: EspecialidadCrear & { idEspecialidad?: number } =
    this.especialidadVacia();

  medicoAsignacion = 0;
  especialidadesSeleccionadas: number[] = [];

  constructor(
    private medicoService: MedicoIdentidadService,
    private especialidadService: EspecialidadesService,
    private relacionService: MedicoEspecialidadesService,
    private usuarioService: UsuariosService
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  medicoVacio(): MedicoCrear & { idMedico?: number } {
    return {
      idUsuario: 0,
      numeroJVPM: '',
      estado: true,
      fechaSalida: null
    };
  }

  especialidadVacia(): EspecialidadCrear & { idEspecialidad?: number } {
    return {
      nombre: '',
      descripcion: null,
      estado: true
    };
  }

  cargarDatos(): void {
    this.cargarMedicos();
    this.cargarUsuarios();
    this.cargarEspecialidades();
    this.cargarRelaciones();
  }

  cargarMedicos(): void {
    this.medicoService.getMedico(1, 1000).subscribe({
      next: (r) => {
        this.medicos.set(r.data ?? []);
        this.actualizarTabla();
      },
      error: (e: unknown) => {
        console.error('Error cargando médicos:', e);
      }
    });
  }

  cargarUsuarios(): void {
    this.usuarioService.getUsuarios(1, 1000).subscribe({
      next: (r) => {
        this.usuarios.set(r.data ?? []);
      },
      error: (e: unknown) => {
        console.error('Error cargando usuarios:', e);
      }
    });
  }

  cargarEspecialidades(): void {
    this.especialidadService.getEspecialidades(1, 1000).subscribe({
      next: (r) => {
        this.especialidades.set(r.data ?? []);
        this.actualizarTabla();
      },
      error: (e: unknown) => {
        console.error('Error cargando especialidades:', e);
      }
    });
  }

  cargarRelaciones(): void {
    this.relacionService.getMedicoEspecialidades(1, 1000).subscribe({
      next: (r) => {
        this.relaciones.set(r.data ?? []);
      },
      error: (e: unknown) => {
        console.error('Error cargando asignaciones:', e);
      }
    });
  }

  cambiarPestana(pestana: 'medicos' | 'especialidades'): void {
    this.pestana = pestana;
    this.paginaActual = 1;
    this.filtro = '';
    this.actualizarTabla();
  }

  get registrosActuales(): (MedicoIdentidad | Especialidad)[] {
    const datos: (MedicoIdentidad | Especialidad)[] =
      this.pestana === 'medicos'
        ? this.medicos()
        : this.especialidades();

    const texto = this.filtro.trim().toLowerCase();

    if (!texto) {
      return datos;
    }

    if (this.pestana === 'medicos') {
      return (datos as MedicoIdentidad[]).filter((m) => {
        const usuario = this.obtenerUsuario(m.idUsuario);

        const nombre = `${usuario?.nombres ?? ''} ${usuario?.apellidos ?? ''}`;

        return `${nombre} ${m.numeroJVPM}`
          .toLowerCase()
          .includes(texto);
      });
    }

    return (datos as Especialidad[]).filter((e) =>
      `${e.nombre} ${e.descripcion ?? ''}`
        .toLowerCase()
        .includes(texto)
    );
  }

  get registrosPaginados(): (MedicoIdentidad | Especialidad)[] {
    const inicio = (this.paginaActual - 1) * this.tamanoPagina;

    return this.registrosActuales.slice(
      inicio,
      inicio + this.tamanoPagina
    );
  }

  actualizarTabla(): void {
    this.totalRegistros = this.registrosActuales.length;

    this.totalPaginas = Math.max(
      1,
      Math.ceil(this.totalRegistros / this.tamanoPagina)
    );

    if (this.paginaActual > this.totalPaginas) {
      this.paginaActual = this.totalPaginas;
    }
  }

  buscar(): void {
    this.paginaActual = 1;
    this.actualizarTabla();
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.actualizarTabla();
  }

  cambiarTamanoPagina(tamano: number): void {
    this.tamanoPagina = tamano;
    this.paginaActual = 1;
    this.actualizarTabla();
  }

  obtenerUsuario(id: number): Usuario | undefined {
    return this.usuarios().find(
      (u) => u.idUsuario === id
    );
  }

  obtenerNombreUsuario(id: number): string {
    const usuario = this.obtenerUsuario(id);

    return usuario
      ? `${usuario.nombres} ${usuario.apellidos}`
      : `Usuario #${id}`;
  }

  obtenerEspecialidades(idMedico: number): Especialidad[] {
    const ids = this.relaciones()
      .filter((r) => r.idMedico === idMedico)
      .map((r) => r.idEspecialidad);

    return this.especialidades().filter((e) =>
      ids.includes(e.idEspecialidad)
    );
  }

  // MÉDICOS

  abrirNuevoMedico(): void {
    this.modoFormulario = 'nuevo';
    this.medicoSeleccionado = null;
    this.medicoFormulario = this.medicoVacio();
    this.mostrarFormulario = true;
  }

  verMedico(medico: MedicoIdentidad): void {
    this.modoFormulario = 'ver';
    this.medicoSeleccionado = medico;
    this.medicoFormulario = { ...medico };
    this.mostrarFormulario = true;
  }

  editarMedico(medico: MedicoIdentidad): void {
    this.modoFormulario = 'editar';
    this.medicoSeleccionado = medico;
    this.medicoFormulario = { ...medico };
    this.mostrarFormulario = true;
  }

  guardarMedico(): void {
    if (
      !this.medicoFormulario.idUsuario ||
      !this.medicoFormulario.numeroJVPM.trim() ||
      this.guardando
    ) {
      return;
    }

    this.guardando = true;

    if (
      this.modoFormulario === 'editar' &&
      this.medicoFormulario.idMedico
    ) {
      const data: MedicoActualizar = {
        idMedico: this.medicoFormulario.idMedico,
        idUsuario: this.medicoFormulario.idUsuario,
        numeroJVPM: this.medicoFormulario.numeroJVPM,
        estado: this.medicoFormulario.estado,
        fechaSalida: this.medicoFormulario.fechaSalida ?? null
      };

      this.medicoService.actualizarMedico(data).subscribe({
        next: () => this.finalizarMedico(),
        error: (e: unknown) => {
          console.error('Error actualizando médico:', e);
          this.guardando = false;
        }
      });

    } else {
      const data: MedicoCrear = {
        idUsuario: this.medicoFormulario.idUsuario,
        numeroJVPM: this.medicoFormulario.numeroJVPM,
        estado: this.medicoFormulario.estado,
        fechaSalida: this.medicoFormulario.fechaSalida ?? null
      };

      this.medicoService.crearMedico(data).subscribe({
        next: () => this.finalizarMedico(),
        error: (e: unknown) => {
          console.error('Error creando médico:', e);
          this.guardando = false;
        }
      });
    }
  }

  finalizarMedico(): void {
    this.mostrarFormulario = false;
    this.guardando = false;
    this.cargarMedicos();
  }

  eliminarMedico(medico: MedicoIdentidad): void {
    const nombre = this.obtenerNombreUsuario(medico.idUsuario);

    if (!confirm(`¿Eliminar al médico ${nombre}?`)) {
      return;
    }

    this.medicoService.eliminarMedico(medico.idMedico).subscribe({
      next: () => this.cargarDatos(),
      error: (e: unknown) => {
        console.error('Error eliminando médico:', e);
      }
    });
  }

  // ESPECIALIDADES

  abrirNuevaEspecialidad(): void {
    this.modoFormulario = 'nuevo';
    this.especialidadSeleccionada = null;
    this.especialidadFormulario = this.especialidadVacia();
    this.mostrarFormulario = true;
  }

  verEspecialidad(especialidad: Especialidad): void {
    this.modoFormulario = 'ver';
    this.especialidadSeleccionada = especialidad;
    this.especialidadFormulario = { ...especialidad };
    this.mostrarFormulario = true;
  }

  editarEspecialidad(especialidad: Especialidad): void {
    this.modoFormulario = 'editar';
    this.especialidadSeleccionada = especialidad;
    this.especialidadFormulario = { ...especialidad };
    this.mostrarFormulario = true;
  }

  guardarEspecialidad(): void {
    if (
      !this.especialidadFormulario.nombre.trim() ||
      this.guardando
    ) {
      return;
    }

    this.guardando = true;

    if (
      this.modoFormulario === 'editar' &&
      this.especialidadFormulario.idEspecialidad
    ) {
      const data: EspecialidadActualizar = {
        idEspecialidad: this.especialidadFormulario.idEspecialidad,
        nombre: this.especialidadFormulario.nombre,
        descripcion: this.especialidadFormulario.descripcion ?? null,
        estado: this.especialidadFormulario.estado
      };

      this.especialidadService.actualizarEspecialidad(data).subscribe({
        next: () => this.finalizarEspecialidad(),
        error: (e: unknown) => {
          console.error('Error actualizando especialidad:', e);
          this.guardando = false;
        }
      });

    } else {
      const data: EspecialidadCrear = {
        nombre: this.especialidadFormulario.nombre,
        descripcion: this.especialidadFormulario.descripcion ?? null,
        estado: this.especialidadFormulario.estado
      };

      this.especialidadService.crearEspecialidad(data).subscribe({
        next: () => this.finalizarEspecialidad(),
        error: (e: unknown) => {
          console.error('Error creando especialidad:', e);
          this.guardando = false;
        }
      });
    }
  }

  finalizarEspecialidad(): void {
    this.mostrarFormulario = false;
    this.guardando = false;
    this.cargarEspecialidades();
  }

  eliminarEspecialidad(especialidad: Especialidad): void {
    const asignada = this.relaciones().some(
      (r) => r.idEspecialidad === especialidad.idEspecialidad
    );

    if (asignada) {
      alert(
        'No se puede eliminar esta especialidad porque está asignada a uno o más médicos.'
      );
      return;
    }

    if (
      !confirm(
        `¿Eliminar la especialidad ${especialidad.nombre}?`
      )
    ) {
      return;
    }

    this.especialidadService
      .eliminarEspecialidad(especialidad.idEspecialidad)
      .subscribe({
        next: () => this.cargarEspecialidades(),
        error: (e: unknown) => {
          console.error('Error eliminando especialidad:', e);
        }
      });
  }

  // ASIGNACIÓN DE ESPECIALIDADES

  abrirAsignacion(medico: MedicoIdentidad): void {
    this.medicoSeleccionado = medico;
    this.medicoAsignacion = medico.idMedico;

    this.especialidadesSeleccionadas = this.relaciones()
      .filter((r) => r.idMedico === medico.idMedico)
      .map((r) => r.idEspecialidad);

    this.mostrarAsignacion = true;
  }

  cambiarEspecialidadSeleccionada(
    id: number,
    marcado: boolean
  ): void {
    if (marcado) {
      if (!this.especialidadesSeleccionadas.includes(id)) {
        this.especialidadesSeleccionadas.push(id);
      }
    } else {
      this.especialidadesSeleccionadas =
        this.especialidadesSeleccionadas.filter(
          (x) => x !== id
        );
    }
  }

  guardarAsignacion(): void {
    if (!this.medicoAsignacion || this.guardando) {
      return;
    }

    this.guardando = true;

    const anteriores = this.relaciones().filter(
      (r) => r.idMedico === this.medicoAsignacion
    );

    const agregar = this.especialidadesSeleccionadas.filter(
      (id) => !anteriores.some((r) => r.idEspecialidad === id)
    );

    const quitar = anteriores.filter(
      (r) => !this.especialidadesSeleccionadas.includes(r.idEspecialidad)
    );

    let pendientes = agregar.length + quitar.length;

    if (pendientes === 0) {
      this.mostrarAsignacion = false;
      this.guardando = false;
      return;
    }

    let errores = 0;

    const terminar = (): void => {
      pendientes--;

      if (pendientes === 0) {
        this.guardando = false;
        this.mostrarAsignacion = false;
        this.cargarRelaciones();

        if (errores > 0) {
          alert(
            'Algunas asignaciones no pudieron guardarse. Revisa la consola.'
          );
        }
      }
    };

    agregar.forEach((id: number) => {
      this.relacionService.crearMedicoEspecialidad({
        idMedico: this.medicoAsignacion,
        idEspecialidad: id
      }).subscribe({
        next: () => terminar(),
        error: (e: unknown) => {
          errores++;
          console.error('Error asignando especialidad:', e);
          terminar();
        }
      });
    });

    quitar.forEach((r: MedicoEspecialidadRelacion) => {
      this.relacionService.eliminarMedicoEspecialidad(
        r.idMedico,
        r.idEspecialidad
      ).subscribe({
        next: () => terminar(),
        error: (e: unknown) => {
          errores++;
          console.error('Error quitando especialidad:', e);
          terminar();
        }
      });
    });
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
  }

  cerrarAsignacion(): void {
    this.mostrarAsignacion = false;
  }
}
