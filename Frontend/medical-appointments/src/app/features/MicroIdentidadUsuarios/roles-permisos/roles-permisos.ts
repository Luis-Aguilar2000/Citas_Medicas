
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable } from 'rxjs';

import {
  RolesService,
  Rol,
  RolCrear
} from '../../../core/services/MicroIdentidadUsuarios/roles';

import {
  PermisosService,
  Permiso,
  PermisoCrear
} from '../../../core/services/MicroIdentidadUsuarios/permisos';

import {
  RolPermisosService,
  RolPermiso
} from '../../../core/services/MicroIdentidadUsuarios/rol-permisos';

import { Paginacion } from '../../../shared/components/paginacion/paginacion';

type Pestana = 'Roles' | 'Permisos';
type ModoFormulario = 'nuevo' | 'ver' | 'editar';

@Component({
  selector: 'app-roles-permisos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    Paginacion
  ],
  templateUrl: './roles-permisos.html',
  styleUrl: './roles-permisos.css'
})
export class RolesPermisos implements OnInit {

  pestana = signal<Pestana>('Roles');

  roles = signal<Rol[]>([]);
  permisos = signal<Permiso[]>([]);
  permisosSeleccionados = signal<number[]>([]);

  asignacionesActuales: RolPermiso[] = [];

  cargando = false;
  cargandoPermisos = false;
  cargandoAsignaciones = false;
  guardando = false;

  // FORMULARIO DE ROLES

  mostrarFormularioRol = false;
  modoFormularioRol: ModoFormulario = 'nuevo';
  rolSeleccionado: Rol | null = null;
  nuevoRol: RolCrear = this.rolVacio();

  // FORMULARIO DE PERMISOS

  mostrarFormularioPermiso = false;
  modoFormularioPermiso: ModoFormulario = 'nuevo';
  permisoSeleccionado: Permiso | null = null;
  nuevoPermiso: PermisoCrear = this.permisoVacio();

  // PAGINACIÓN

  paginaActual = 1;
  tamanoPagina = 10;
  totalRegistros = 0;
  totalPaginas = 0;

  // ASIGNACIÓN

  idRolAsignacion = 0;

  constructor(
    private rolesService: RolesService,
    private permisosService: PermisosService,
    private rolPermisosService: RolPermisosService
  ) {}

  ngOnInit(): void {
    this.cargarRoles();
    this.cargarPermisos();
  }

  cambiarPestana(valor: Pestana): void {
    this.pestana.set(valor);
  }

  // ROLES

  cargarRoles(): void {
    if (this.cargando) return;

    this.cargando = true;

    this.rolesService.getRoles(
      this.paginaActual,
      this.tamanoPagina
    ).subscribe({
      next: resultado => {
        this.roles.set(resultado.data ?? []);
        this.totalRegistros = resultado.totalRecords;
        this.totalPaginas = resultado.totalPages;
        this.paginaActual = resultado.currentPage;
        this.cargando = false;
      },
      error: error => {
        this.cargando = false;
        console.error('Error cargando roles:', error);
      }
    });
  }

  abrirNuevoRol(): void {
    this.modoFormularioRol = 'nuevo';
    this.rolSeleccionado = null;
    this.nuevoRol = this.rolVacio();
    this.mostrarFormularioRol = true;
  }

  verRol(rol: Rol): void {
    this.modoFormularioRol = 'ver';
    this.rolSeleccionado = rol;

    this.nuevoRol = {
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? '',
      estado: rol.estado
    };

    this.mostrarFormularioRol = true;
  }

  editarRol(rol: Rol): void {
    this.modoFormularioRol = 'editar';
    this.rolSeleccionado = rol;

    this.nuevoRol = {
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? '',
      estado: rol.estado
    };

    this.mostrarFormularioRol = true;
  }

  guardarRol(): void {
    if (!this.nuevoRol.nombre.trim()) {
      alert('El nombre del rol es obligatorio.');
      return;
    }

    if (this.guardando) return;

    if (this.modoFormularioRol === 'nuevo') {
      this.crearRol();
    } else if (this.modoFormularioRol === 'editar') {
      this.actualizarRol();
    }
  }

  private crearRol(): void {
    this.guardando = true;

    const datos: RolCrear = {
      nombre: this.nuevoRol.nombre.trim(),
      descripcion: this.nuevoRol.descripcion?.trim() || '',
      estado: this.nuevoRol.estado
    };

    this.rolesService.crearRol(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormularioRol();
        this.paginaActual = 1;
        this.cargarRoles();
      },
      error: error => {
        this.guardando = false;
        console.error('Error creando rol:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo registrar el rol.');
      }
    });
  }

  private actualizarRol(): void {
    if (!this.rolSeleccionado) return;

    this.guardando = true;

    const datos: Rol = {
      idRol: this.rolSeleccionado.idRol,
      nombre: this.nuevoRol.nombre.trim(),
      descripcion: this.nuevoRol.descripcion?.trim() || '',
      estado: this.nuevoRol.estado,
      fechaRegistro: this.rolSeleccionado.fechaRegistro
    };

    this.rolesService.actualizarRol(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormularioRol();
        this.cargarRoles();
      },
      error: error => {
        this.guardando = false;
        console.error('Error actualizando rol:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo actualizar el rol.');
      }
    });
  }

  eliminarRol(rol: Rol): void {
    if (!confirm(`¿Desea eliminar el rol "${rol.nombre}"?`)) return;

    this.rolesService.eliminarRol(rol.idRol).subscribe({
      next: () => {
        if (this.roles().length === 1 && this.paginaActual > 1) {
          this.paginaActual--;
        }

        if (this.idRolAsignacion === rol.idRol) {
          this.idRolAsignacion = 0;
          this.permisosSeleccionados.set([]);
          this.asignacionesActuales = [];
        }

        this.cargarRoles();
      },
      error: error => {
        console.error('Error eliminando rol:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo eliminar el rol.');
      }
    });
  }

  cerrarFormularioRol(): void {
    this.mostrarFormularioRol = false;
    this.rolSeleccionado = null;
    this.nuevoRol = this.rolVacio();
  }

  // PERMISOS

  cargarPermisos(): void {
    if (this.cargandoPermisos) return;

    this.cargandoPermisos = true;

    this.permisosService.getPermisos(1, 1000).subscribe({
      next: resultado => {
        this.permisos.set(resultado.data ?? []);
        this.cargandoPermisos = false;
      },
      error: error => {
        this.cargandoPermisos = false;
        console.error('Error cargando permisos:', error);
      }
    });
  }

  abrirNuevoPermiso(): void {
    this.modoFormularioPermiso = 'nuevo';
    this.permisoSeleccionado = null;
    this.nuevoPermiso = this.permisoVacio();
    this.mostrarFormularioPermiso = true;
  }

  verPermiso(permiso: Permiso): void {
    this.modoFormularioPermiso = 'ver';
    this.permisoSeleccionado = permiso;

    this.nuevoPermiso = {
      nombre: permiso.nombre,
      descripcion: permiso.descripcion ?? '',
      estado: permiso.estado
    };

    this.mostrarFormularioPermiso = true;
  }

  editarPermiso(permiso: Permiso): void {
    this.modoFormularioPermiso = 'editar';
    this.permisoSeleccionado = permiso;

    this.nuevoPermiso = {
      nombre: permiso.nombre,
      descripcion: permiso.descripcion ?? '',
      estado: permiso.estado
    };

    this.mostrarFormularioPermiso = true;
  }

  guardarPermiso(): void {
    if (!this.nuevoPermiso.nombre.trim()) {
      alert('El nombre del permiso es obligatorio.');
      return;
    }

    if (this.guardando) return;

    if (this.modoFormularioPermiso === 'nuevo') {
      this.crearPermiso();
    } else if (this.modoFormularioPermiso === 'editar') {
      this.actualizarPermiso();
    }
  }

  private crearPermiso(): void {
    this.guardando = true;

    const datos: PermisoCrear = {
      nombre: this.nuevoPermiso.nombre.trim(),
      descripcion: this.nuevoPermiso.descripcion?.trim() || '',
      estado: this.nuevoPermiso.estado
    };

    this.permisosService.crearPermiso(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormularioPermiso();
        this.cargarPermisos();
      },
      error: error => {
        this.guardando = false;
        console.error('Error creando permiso:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo registrar el permiso.');
      }
    });
  }

  private actualizarPermiso(): void {
    if (!this.permisoSeleccionado) return;

    this.guardando = true;

    const datos: Permiso = {
      idPermiso: this.permisoSeleccionado.idPermiso,
      nombre: this.nuevoPermiso.nombre.trim(),
      descripcion: this.nuevoPermiso.descripcion?.trim() || '',
      estado: this.nuevoPermiso.estado
    };

    this.permisosService.actualizarPermiso(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormularioPermiso();
        this.cargarPermisos();
      },
      error: error => {
        this.guardando = false;
        console.error('Error actualizando permiso:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo actualizar el permiso.');
      }
    });
  }

  eliminarPermiso(permiso: Permiso): void {
    if (!confirm(`¿Desea eliminar el permiso "${permiso.nombre}"?`)) return;

    this.permisosService.eliminarPermiso(permiso.idPermiso).subscribe({
      next: () => {
        this.permisosSeleccionados.update(lista =>
          lista.filter(id => id !== permiso.idPermiso)
        );

        this.cargarPermisos();

        if (this.idRolAsignacion > 0) {
          this.cargarAsignaciones();
        }
      },
      error: error => {
        console.error('Error eliminando permiso:', error);
        alert(error.error?.mensaje || error.error?.message || 'No se pudo eliminar el permiso.');
      }
    });
  }

  cerrarFormularioPermiso(): void {
    this.mostrarFormularioPermiso = false;
    this.permisoSeleccionado = null;
    this.nuevoPermiso = this.permisoVacio();
  }

  // ASIGNACIÓN DE PERMISOS A ROLES

  seleccionarRolAsignacion(idRol: number): void {
    this.idRolAsignacion = Number(idRol);
    this.permisosSeleccionados.set([]);
    this.asignacionesActuales = [];

    if (!this.idRolAsignacion) return;

    this.cargarAsignaciones();
  }

  cargarAsignaciones(): void {
    if (!this.idRolAsignacion || this.cargandoAsignaciones) return;

    this.cargandoAsignaciones = true;

    this.rolPermisosService.getRolPermisos(1, 1000).subscribe({
      next: resultado => {
        this.asignacionesActuales = (resultado.data ?? []).filter(
          relacion => relacion.idRol === this.idRolAsignacion
        );

        this.permisosSeleccionados.set(
          this.asignacionesActuales.map(relacion => relacion.idPermiso)
        );

        this.cargandoAsignaciones = false;
      },
      error: error => {
        this.cargandoAsignaciones = false;
        console.error('Error cargando asignaciones:', error);
        alert('No se pudieron consultar los permisos del rol.');
      }
    });
  }

  alternarPermiso(idPermiso: number, seleccionado: boolean): void {
    this.permisosSeleccionados.update(lista => {
      if (seleccionado) {
        return lista.includes(idPermiso) ? lista : [...lista, idPermiso];
      }

      return lista.filter(id => id !== idPermiso);
    });
  }

  guardarAsignaciones(): void {
    if (!this.idRolAsignacion) {
      alert('Seleccione un rol.');
      return;
    }

    if (this.guardando || this.cargandoAsignaciones) return;

    const actuales = this.asignacionesActuales.map(x => x.idPermiso);
    const seleccionados = this.permisosSeleccionados();

    const agregar = seleccionados.filter(id => !actuales.includes(id));
    const quitar = actuales.filter(id => !seleccionados.includes(id));

    const operaciones: Observable<boolean>[] = [
      ...agregar.map(idPermiso =>
        this.rolPermisosService.asignarPermiso({
          idRol: this.idRolAsignacion,
          idPermiso
        })
      ),
      ...quitar.map(idPermiso =>
        this.rolPermisosService.quitarPermiso(
          this.idRolAsignacion,
          idPermiso
        )
      )
    ];

    if (operaciones.length === 0) {
      alert('No hay cambios pendientes.');
      return;
    }

    this.guardando = true;

    forkJoin(operaciones).subscribe({
      next: () => {
        this.guardando = false;
        alert('Los permisos del rol se actualizaron correctamente.');
        this.cargarAsignaciones();
      },
      error: error => {
        this.guardando = false;
        console.error('Error guardando asignaciones:', error);
        alert('No se pudieron completar todas las asignaciones. Revise nuevamente el rol antes de volver a guardar.');
        this.cargarAsignaciones();
      }
    });
  }

  // PAGINACIÓN

  cambiarPagina(pagina: number): void {
    if (
      pagina < 1 ||
      pagina > this.totalPaginas ||
      pagina === this.paginaActual
    ) return;

    this.paginaActual = pagina;
    this.cargarRoles();
  }

  cambiarTamanoPagina(tamano: number): void {
    this.tamanoPagina = tamano;
    this.paginaActual = 1;
    this.cargarRoles();
  }

  // FORMULARIOS VACÍOS

  private rolVacio(): RolCrear {
    return {
      nombre: '',
      descripcion: '',
      estado: true
    };
  }

  private permisoVacio(): PermisoCrear {
    return {
      nombre: '',
      descripcion: '',
      estado: true
    };
  }
}
