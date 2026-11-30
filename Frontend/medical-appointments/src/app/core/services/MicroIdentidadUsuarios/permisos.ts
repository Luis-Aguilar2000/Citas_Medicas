
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Permiso {
  idPermiso: number;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}

export interface PermisoCrear {
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}

export interface PermisoPaginado {
  data: Permiso[];
  totalRecords: number;
  pageSize: number;
  currentPage: number;
  totalPages: number;
}

@Injectable({
  providedIn: 'root'
})
export class PermisosService {

  private apiUrl = 'http://localhost:5144/Permisos';

  constructor(private http: HttpClient) {}

  getPermisos(
    pageNumber: number = 1,
    pageSize: number = 10
  ): Observable<PermisoPaginado> {

    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);

    return this.http.get<PermisoPaginado>(
      this.apiUrl,
      { params }
    );
  }

  getPermisoById(id: number): Observable<Permiso> {
    return this.http.get<Permiso>(`${this.apiUrl}/${id}`);
  }

  crearPermiso(datos: PermisoCrear): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl, datos);
  }

  actualizarPermiso(datos: Permiso): Observable<boolean> {
    return this.http.put<boolean>(this.apiUrl, datos);
  }

  eliminarPermiso(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/${id}`);
  }
}
