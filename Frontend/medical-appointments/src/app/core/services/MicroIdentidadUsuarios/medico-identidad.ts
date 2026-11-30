
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PagedResult } from '../../generics/generic-crud.service';

export interface MedicoIdentidad {
  idMedico: number;
  idUsuario: number;
  numeroJVPM: string;
  estado: boolean;
  fechaRegistro: string;
  fechaSalida: string | null;
}

export interface MedicoCrear {
  idUsuario: number;
  numeroJVPM: string;
  estado: boolean;
  fechaSalida?: string | null;
}

export interface MedicoActualizar {
  idMedico: number;
  idUsuario: number;
  numeroJVPM: string;
  estado: boolean;
  fechaSalida: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class MedicoIdentidadService {

  private readonly apiUrl = 'http://localhost:5144/Medicos';

  constructor(private http: HttpClient) {}

  getMedico(
    pageNumber: number = 1,
    pageSize: number = 1000
  ): Observable<PagedResult<MedicoIdentidad>> {
    return this.http.get<PagedResult<MedicoIdentidad>>(
      `${this.apiUrl}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  getMedicoById(id: number): Observable<MedicoIdentidad> {
    return this.http.get<MedicoIdentidad>(
      `${this.apiUrl}/${id}`
    );
  }

  crearMedico(data: MedicoCrear): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl, data);
  }

  actualizarMedico(data: MedicoActualizar): Observable<boolean> {
    return this.http.put<boolean>(this.apiUrl, data);
  }

  eliminarMedico(id: number): Observable<boolean> {
    return this.http.delete<boolean>(
      `${this.apiUrl}/${id}`
    );
  }
}
