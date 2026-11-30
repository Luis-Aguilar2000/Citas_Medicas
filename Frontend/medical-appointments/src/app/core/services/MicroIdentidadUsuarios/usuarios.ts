
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  GenericCrudService,
  PagedResult
} from '../../generics/generic-crud.service';

export interface Usuario {
  idUsuario: number;
  nombres: string;
  apellidos: string;
  correo: string;
  idRol: number;
  estado: boolean;
  fechaRegistro: string;
}

export interface UsuarioCrear {
  nombres: string;
  apellidos: string;
  correo: string;
  password: string;
  idRol: number;
  estado: boolean;
}

export interface UsuarioActualizar {
  idUsuario: number;
  nombres: string;
  apellidos: string;
  correo: string;
  idRol: number;
  estado: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService extends GenericCrudService<Usuario> {

  constructor(http: HttpClient) {
    super(http, 'http://localhost:5144/Usuarios');
  }

  getUsuarios(
    pagina: number = 1,
    tamano: number = 10,
    filtro: string = ''
  ): Observable<PagedResult<Usuario>> {
    return this.getPaged(pagina, tamano, filtro);
  }

  getUsuarioById(id: number): Observable<Usuario> {
    return this.getById(id);
  }

  crearUsuario(usuario: UsuarioCrear): Observable<boolean> {
    return this.http.post<boolean>(
      'http://localhost:5144/Usuarios',
      usuario
    );
  }

  actualizarUsuario(usuario: UsuarioActualizar): Observable<boolean> {
    return this.http.put<boolean>(
      'http://localhost:5144/Usuarios',
      usuario
    );
  }

  eliminarUsuario(id: number): Observable<boolean> {
    return this.delete(id);
  }
}
