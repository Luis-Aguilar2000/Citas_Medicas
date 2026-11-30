
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  GenericCrudService,
  PagedResult
} from '../../generics/generic-crud.service';

export interface Rol {
  idRol: number;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
  fechaRegistro: string;
}

export interface RolCrear {
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RolesService extends GenericCrudService<Rol> {

  constructor(http: HttpClient) {
    super(http, 'http://localhost:5144/Roles');
  }

  getRoles(
    pagina: number = 1,
    tamano: number = 100
  ): Observable<PagedResult<Rol>> {
    return this.getPaged(pagina, tamano);
  }

  getRolById(id: number): Observable<Rol> {
    return this.getById(id);
  }

crearRol(rol: RolCrear): Observable<boolean> {
  return this.http.post<boolean>(
    this.apiUrl,
    rol
  );
}

  actualizarRol(rol: Rol): Observable<boolean> {
    return this.http.put<boolean>(
      'http://localhost:5144/Roles',
      rol
    );
  }

  eliminarRol(id: number): Observable<boolean> {
    return this.delete(id);
  }
}
