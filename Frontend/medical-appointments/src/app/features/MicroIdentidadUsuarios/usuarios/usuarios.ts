import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  effect,
  untracked
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  UsuariosService,
  Usuario,
  UsuarioCrear,
  UsuarioActualizar
} from '../../../core/services/MicroIdentidadUsuarios/usuarios';
import {
  RolesService,
  Rol
} from '../../../core/services/MicroIdentidadUsuarios/roles';
import {
  BusquedaService,
  SugerenciaBusqueda
} from '../../../core/services/Compartidos/busqueda';
import { BotonesAcciones } from '../../../shared/components/botones-acciones/botones-acciones';
import { Paginacion } from '../../../shared/components/paginacion/paginacion';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, BotonesAcciones, Paginacion],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit, OnDestroy {
  usuarios = signal<Usuario[]>([]);
  roles = signal<Rol[]>([]);

  paginaActual = 1;
  tamanoPagina = 10;
  totalRegistros = 0;
  totalPaginas = 0;

  mostrarFormulario = false;
  guardando = false;

  modoFormulario: 'nuevo' | 'ver' | 'editar' = 'nuevo';

  usuarioSeleccionado: Usuario | null = null;
  nuevoUsuario: UsuarioCrear = this.crearUsuarioVacio();

  private temporizadorPredicciones: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private usuariosService: UsuariosService,
    private rolesService: RolesService,
    private busquedaService: BusquedaService
  ) {
    effect(() => {
      this.busquedaService.texto();

      untracked(() => {
        this.paginaActual = 1;
        this.cargarUsuarios();
      });
    });

    effect(() => {
      const texto = this.busquedaService.entrada();

      if (this.temporizadorPredicciones) {
        clearTimeout(this.temporizadorPredicciones);
      }

      if (texto.trim().length < 2) {
        this.busquedaService.establecerSugerencias([]);
        return;
      }

      this.temporizadorPredicciones = setTimeout(() => {
        this.cargarPredicciones(texto);
      }, 350);
    });
  }

  ngOnInit(): void {
    this.busquedaService.configurar('Buscar usuarios...');
    this.cargarRoles();
  }

  ngOnDestroy(): void {
    if (this.temporizadorPredicciones) {
      clearTimeout(this.temporizadorPredicciones);
    }

    this.busquedaService.establecerSugerencias([]);
  }

  cargarUsuarios(): void {
    const texto = this.busquedaService.texto();
    const seleccionado = this.busquedaService.filtroSeleccionado();

    const filtro = seleccionado !== ''
      ? seleccionado
      : this.crearFiltroBusqueda(texto);

    this.usuariosService.getUsuarios(
      this.paginaActual,
      this.tamanoPagina,
      filtro
    ).subscribe({
      next: resultado => {
        this.usuarios.set(resultado.data ?? []);
        this.totalRegistros = resultado.totalRecords;
        this.totalPaginas = resultado.totalPages;
        this.paginaActual = resultado.currentPage;
      },
      error: error => console.error('Error cargando usuarios:', error)
    });
  }

  cargarRoles(): void {
    this.rolesService.getRoles(1, 100).subscribe({
      next: resultado => {
        this.roles.set((resultado.data ?? []).filter(rol => rol.estado));
      },
      error: error => console.error('Error cargando roles:', error)
    });
  }

  private cargarPredicciones(texto: string): void {
    const filtro = this.crearFiltroBusqueda(texto);

    if (!filtro) {
      this.busquedaService.establecerSugerencias([]);
      return;
    }

    this.usuariosService.getUsuarios(1, 5, filtro).subscribe({
      next: resultado => {
        if (this.busquedaService.entrada().trim() !== texto.trim()) {
          return;
        }

        const sugerencias: SugerenciaBusqueda[] = resultado.data.map(usuario => ({
          texto: `${usuario.nombres} ${usuario.apellidos}`.trim(),
          descripcion: usuario.correo,
          filtro: `IdUsuario == ${usuario.idUsuario}`
        }));

        this.busquedaService.establecerSugerencias(sugerencias);
      },
      error: error => {
        console.error('Error cargando sugerencias:', error);
        this.busquedaService.establecerSugerencias([]);
      }
    });
  }

  private crearFiltroBusqueda(texto: string): string {
    const valor = texto.trim();
    if (!valor) return '';

    return valor.split(/\s+/).map(palabra => {
      const segura = palabra
        .replace(/\\/g, '\\\\')
        .replace(/"/g, '\\"');

      return `(Nombres.Contains("${segura}") || Apellidos.Contains("${segura}") || Correo.Contains("${segura}"))`;
    }).join(' && ');
  }

  obtenerNombreRol(idRol: number): string {
    const rol = this.roles().find(r => r.idRol === idRol);
    return rol?.nombre ?? `Rol #${idRol}`;
  }

  abrirNuevoUsuario(): void {
    this.modoFormulario = 'nuevo';
    this.usuarioSeleccionado = null;
    this.nuevoUsuario = this.crearUsuarioVacio();
    this.mostrarFormulario = true;
  }

  verUsuario(usuario: Usuario): void {
    this.modoFormulario = 'ver';
    this.usuarioSeleccionado = usuario;
    this.nuevoUsuario = {
      ...usuario,
      password: ''
    };
    this.mostrarFormulario = true;
  }

  editarUsuario(usuario: Usuario): void {
    this.modoFormulario = 'editar';
    this.usuarioSeleccionado = usuario;
    this.nuevoUsuario = {
      ...usuario,
      password: ''
    };
    this.mostrarFormulario = true;
  }

  guardarUsuario(): void {
    if (!this.nuevoUsuario.nombres.trim()) {
      alert('Ingrese los nombres.');
      return;
    }

    if (!this.nuevoUsuario.apellidos.trim()) {
      alert('Ingrese los apellidos.');
      return;
    }

    if (!this.nuevoUsuario.correo.trim()) {
      alert('Ingrese el correo.');
      return;
    }

    if (this.nuevoUsuario.idRol <= 0) {
      alert('Seleccione un rol.');
      return;
    }

    if (this.modoFormulario === 'nuevo' && !this.nuevoUsuario.password.trim()) {
      alert('Ingrese una contraseña.');
      return;
    }

    if (this.guardando) return;

    if (this.modoFormulario === 'nuevo') {
      this.crearUsuario();
    } else if (this.modoFormulario === 'editar') {
      this.actualizarUsuario();
    }
  }

  private crearUsuario(): void {
    this.guardando = true;

    const datos: UsuarioCrear = {
      ...this.nuevoUsuario,
      nombres: this.nuevoUsuario.nombres.trim(),
      apellidos: this.nuevoUsuario.apellidos.trim(),
      correo: this.nuevoUsuario.correo.trim()
    };

    this.usuariosService.crearUsuario(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormulario();
        this.paginaActual = 1;
        this.cargarUsuarios();
      },
      error: error => {
        this.guardando = false;
        console.error('Error creando usuario:', error);
        alert(
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo registrar el usuario.'
        );
      }
    });
  }

  private actualizarUsuario(): void {
    if (!this.usuarioSeleccionado) return;

    this.guardando = true;

    const datos: UsuarioActualizar = {
      idUsuario: this.usuarioSeleccionado.idUsuario,
      nombres: this.nuevoUsuario.nombres.trim(),
      apellidos: this.nuevoUsuario.apellidos.trim(),
      correo: this.nuevoUsuario.correo.trim(),
      idRol: this.nuevoUsuario.idRol,
      estado: this.nuevoUsuario.estado
    };

    this.usuariosService.actualizarUsuario(datos).subscribe({
      next: () => {
        this.guardando = false;
        this.cerrarFormulario();
        this.cargarUsuarios();
      },
      error: error => {
        this.guardando = false;
        console.error('Error actualizando usuario:', error);
        alert(
          error.error?.mensaje ||
          error.error?.message ||
          'No se pudo actualizar el usuario.'
        );
      }
    });
  }

  eliminarUsuario(usuario: Usuario): void {
    const nombre = `${usuario.nombres} ${usuario.apellidos}`;

    if (!confirm(`¿Desea eliminar al usuario ${nombre}?`)) {
      return;
    }

    this.usuariosService.eliminarUsuario(usuario.idUsuario).subscribe({
      next: () => {
        if (this.usuarios().length === 1 && this.paginaActual > 1) {
          this.paginaActual--;
        }

        this.cargarUsuarios();
      },
      error: error => {
        console.error('Error eliminando usuario:', error);
        alert('No se pudo eliminar el usuario.');
      }
    });
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.modoFormulario = 'nuevo';
    this.usuarioSeleccionado = null;
    this.guardando = false;
    this.nuevoUsuario = this.crearUsuarioVacio();
  }

  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas || pagina === this.paginaActual) {
      return;
    }

    this.paginaActual = pagina;
    this.cargarUsuarios();
  }

  cambiarTamanoPagina(tamano: number): void {
    this.tamanoPagina = tamano;
    this.paginaActual = 1;
    this.cargarUsuarios();
  }

  private crearUsuarioVacio(): UsuarioCrear {
    return {
      nombres: '',
      apellidos: '',
      correo: '',
      password: '',
      idRol: 0,
      estado: true
    };
  }
}