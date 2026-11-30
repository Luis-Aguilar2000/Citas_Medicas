
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagedResult } from '../../generics/generic-crud.service';

export interface Especialidad {
  idEspecialidad: number;
  nombre: string;
  descripcion: string | null;
  estado: boolean;
  fechaRegistro: string;
}

export interface EspecialidadCrear {
  nombre: string;
  descripcion: string | null;
  estado: boolean;
}

export interface EspecialidadActualizar extends EspecialidadCrear {
  idEspecialidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class EspecialidadesService {

  private readonly apiUrl = 'http://localhost:5144/Especialidades';

  constructor(private http: HttpClient) {}

  getEspecialidades(
    pageNumber: number = 1,
    pageSize: number = 1000
  ): Observable<PagedResult<Especialidad>> {
    return this.http.get<PagedResult<Especialidad>>(
      `${this.apiUrl}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  getEspecialidadById(id: number): Observable<Especialidad> {
    return this.http.get<Especialidad>(`${this.apiUrl}/${id}`);
  }

  crearEspecialidad(data: EspecialidadCrear): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl, data);
  }

  actualizarEspecialidad(data: EspecialidadActualizar): Observable<boolean> {
    return this.http.put<boolean>(this.apiUrl, data);
  }

  eliminarEspecialidad(id: number): Observable<boolean> {
    return this.http.delete<boolean>(`${this.apiUrl}/${id}`);
  }
}
