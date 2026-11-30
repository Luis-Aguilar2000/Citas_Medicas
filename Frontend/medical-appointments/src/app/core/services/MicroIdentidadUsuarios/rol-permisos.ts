
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface RolPermiso {
  idRol: number;
  idPermiso: number;
}

export interface RolPermisoPaginado {
  data: RolPermiso[];
  totalRecords: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class RolPermisosService {

  private apiUrl = 'http://localhost:5144/RolPermisos';

  constructor(private http: HttpClient) {}

  getRolPermisos(
    pageNumber: number = 1,
    pageSize: number = 1000
  ): Observable<RolPermisoPaginado> {

    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    return this.http.get<RolPermisoPaginado>(
      this.apiUrl,
      { params }
    );
  }

  getRolPermiso(
    idRol: number,
    idPermiso: number
  ): Observable<RolPermiso> {
    return this.http.get<RolPermiso>(
      `${this.apiUrl}/${idRol}/${idPermiso}`
    );
  }

  asignarPermiso(datos: RolPermiso): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl, datos);
  }

  actualizarAsignacion(
    idRolActual: number,
    idPermisoActual: number,
    idRol: number,
    idPermiso: number
  ): Observable<boolean> {

    return this.http.put<boolean>(this.apiUrl, {
      idRolActual,
      idPermisoActual,
      idRol,
      idPermiso
    });
  }

  quitarPermiso(
    idRol: number,
    idPermiso: number
  ): Observable<boolean> {
    return this.http.delete<boolean>(
      `${this.apiUrl}/${idRol}/${idPermiso}`
    );
  }
}
