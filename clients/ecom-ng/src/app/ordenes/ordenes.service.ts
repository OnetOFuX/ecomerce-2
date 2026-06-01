import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from '../core/services/api.service';

export interface Orden {
  id: number;
  usuarioId: number;
  carritoId?: number;
  total: number;
  estado: string;
}

@Injectable({ providedIn: 'root' })
export class OrdenesService {
  constructor(
    private http: HttpClient,
    private api: ApiService,
  ) {}

  listar(): Observable<Orden[]> {
    return this.http.get<Orden[]>(this.api.buildUrl('/api/v1/ordenes'));
  }
}
