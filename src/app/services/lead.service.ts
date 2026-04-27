import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class LeadService {

  private api = 'https://actoursapps.com.pe:3005';

  constructor(private http: HttpClient) {}

  crearLead(payload: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/bluecat-form',
      payload
    );
  }

  getMiembrosWorkspace(workspaceId: string) {
    return this.http.get<any[]>(`https://actoursapps.com.pe:3005/workspace-members/${workspaceId}`);
  }

  actualizarLead(payload: any) {
    return this.http.put('https://actoursapps.com.pe:3005/bluecat-form', payload);
  }

  getTipoServicio() {
    return this.http.get<any[]>('https://actoursapps.com.pe:3005/tipo-servicio');
  }

  guardarTipoServicio(payload: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/ficha-tipo-servicio',
      payload
    );
  }

  guardarFicha(data: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/ficha',
      data
    );
  }

  actualizarFicha(co_ficha: string, data: any) {
    return this.http.put(
      `https://actoursapps.com.pe:3005/ficha/${co_ficha}`,
      data
    );
  }

  getCiudadesRuta() {
    return this.http.get<any[]>('https://actoursapps.com.pe:3005/ciudades-ruta');
  }

  guardarRutas(payload: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/ficha-rutas',
      payload
    );
  }

  getTipoViajero() {
    return this.http.get<any[]>('https://actoursapps.com.pe:3005/tipo-viajero');
  }

  guardarViajeros(payload: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/ficha-viajero',
      payload
    );
  }

  getCiudades() {
    return this.http.get<any[]>('https://actoursapps.com.pe:3005/ciudades');
  }

  getSho() {
    return this.http.get<any[]>('https://actoursapps.com.pe:3005/tipo-sho');
  }

  guardarHoteles(payload: any) {
    return this.http.post(
      'https://actoursapps.com.pe:3005/ficha-hotel',
      payload
    );
  }

  // 2. Traer todos los datos de esa ficha (SQL)
  getFichaCompleta(co_ficha: string) {
    return this.http.get<any>(`${this.api}/ficha-completa/${co_ficha}`);
  }

  vincularTrelloConFicha(co_ficha: string, boardId: string) {
    return this.http.put(`${this.api}/ficha-trello-link/${co_ficha}`, { boardId });
  }

  getFichaIdByBoard(boardId: string) {
    return this.http.get<any>(`${this.api}/ficha-by-board/${boardId}`);
  }

}