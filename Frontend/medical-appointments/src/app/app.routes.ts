import { Routes } from '@angular/router';

// Layout y acceso
import { MainLayout } from './layout/main-layout/main-layout';
import { Inicio } from './layout/inicio/inicio';
import { Login } from './features/Auth/login/login';

// MICRO: IDENTIDAD - USUARIOS
import { Usuarios } from './features/MicroIdentidadUsuarios/usuarios/usuarios';
import { RolesPermisos } from './features/MicroIdentidadUsuarios/roles-permisos/roles-permisos';
import { MedicoEspecialidad} from './features/MicroIdentidadUsuarios/medico-especialidad/medico-especialidad';

// MICRO: PACIENTES - AGENDAS
import { Pacientes } from './features/MicroPacientesAgendas/pacientes/pacientes';
import { Consultorios } from './features/MicroPacientesAgendas/consultorios/consultorios';
import { HorarioMedico } from './features/MicroPacientesAgendas/horario-medico/horario-medico';
import { AgendaCitas } from './features/MicroPacientesAgendas/agenda-citas/agenda-citas';
import { TurnosComponent } from './features/MicroPacientesAgendas/turnos/turnos/turnos';

// MICRO: FACTURACIÓN
import { Servicios } from './features/MicroFacturacion/servicios/servicios';
import { Facturas } from './features/MicroFacturacion/facturas/facturas';
import { Pagos } from './features/MicroFacturacion/pagos/pagos';

// MICRO: TRATAMIENTOS - LABORATORIO
import { Medicamentos } from './features/MicroTratamiento-Lab/medicamentos/medicamentos';
import { Recetas } from './features/MicroTratamiento-Lab/recetas/recetas';

// MICRO: EXPEDIENTES CLÍNICOS
import { ExpedientesClinicos } from './features/MicroExpedientesClinicos/expediente-clinico/expediente-clinico';
import { Atenciones } from './features/MicroExpedientesClinicos/atenciones/atenciones';
import { Diagnosticos } from './features/MicroExpedientesClinicos/diagnosticos/diagnosticos';
import { Sintomas } from './features/MicroExpedientesClinicos/sintomas/sintomas';

// SEGURIDAD
import { authGuard, authChildGuard } from './core/Auth/auth.guard';

export const routes: Routes = [

  // AUTENTICACIÓN
  {
    path: 'login',
    component: Login
  },

  // APLICACIÓN PRINCIPAL
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],

    children: [

      // INICIO
      { path: 'inicio', component: Inicio },

      // MICRO: IDENTIDAD - USUARIOS
      { path: 'usuarios', component: Usuarios },
      { path: 'roles-permisos', component: RolesPermisos },
      {path: 'medico-especialidad',component: MedicoEspecialidad},

      // MICRO: PACIENTES - AGENDAS
      { path: 'pacientes', component: Pacientes },
      { path: 'consultorios', component: Consultorios },
      { path: 'horarios-medicos', component: HorarioMedico },
      { path: 'agenda-citas', component: AgendaCitas },
      { path: 'turnos', component: TurnosComponent },

      // MICRO: FACTURACIÓN
      { path: 'servicios', component: Servicios },
      { path: 'facturas', component: Facturas },
      { path: 'pagos', component: Pagos },

      // MICRO: TRATAMIENTOS - LABORATORIO
      { path: 'medicamentos', component: Medicamentos },
      { path: 'prescripciones', component: Recetas },

      // MICRO: EXPEDIENTES CLÍNICOS
      { path: 'expediente-clinico', component: ExpedientesClinicos },
      { path: 'atenciones', component: Atenciones },
      { path: 'diagnosticos', component: Diagnosticos },
      { path: 'sintomas', component: Sintomas },

      // RUTA PREDETERMINADA
      { path: '', redirectTo: 'inicio', pathMatch: 'full' }
    ]
  },

  // RUTAS NO ENCONTRADAS
  {
    path: '**',
    redirectTo: 'inicio'
  }
];
