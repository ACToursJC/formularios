import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FormService {

  private apiUrl = 'http://localhost:3000/api'; // Ajusta a tu puerto de Node/Express

  constructor(private http: HttpClient) { }

  // ==========================================
  // 1. GESTIÓN DE CATEGORÍAS (NUEVO)
  // ==========================================

  /** Obtiene la lista de categorías (Prospecto, Cotización, etc.) */
  getCategorias(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categorias`);
  }

  /** Crea una nueva categoría */
  crearCategoria(de_categoria: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/categorias`, { de_categoria });
  }

  // ==========================================
  // 2. GESTIÓN DE FORMULARIOS
  // ==========================================

  /** Obtiene todos los formularios creados (la cabecera) */
  getFormularios(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/forms`);
  }

  /** Obtiene un formulario específico por su ID (útil para saber su categoría) */
  getFormById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/forms/${id}`);
  }

  /** Crea un nuevo formulario en blanco */
  crearFormulario(data: { de_nombre: string, de_descripcion: string, co_categoria?: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/forms`, data);
  }

  // ==========================================
  // 3. GESTIÓN DE CAMPOS MAESTROS (CATÁLOGO GLOBAL)
  // ==========================================

  /** Obtiene todos los campos creados en el sistema */
  getAllCamposMaestros(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/campos-maestros`);
  }

  /** 
   * Crea un campo nuevo en el catálogo global.
   * El objeto 'campo' debe incluir co_categoria, de_api_fuente, etc. 
   */
  crearCampoMaestro(campo: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/campos-maestros`, campo);
  }

  /** Elimina un campo permanentemente del catálogo global */
  eliminarCampoMaestro(idCampo: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/campos-maestros/${idCampo}`);
  }

  /** Obtiene los tipos de controles disponibles (TEXT, SELECT, etc.) */
  getTiposControl(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/tipos-control`);
  }

  // ==========================================
  // 4. ESTRUCTURA DEL FORMULARIO (DESIGNER)
  // ==========================================

  /** Obtiene la estructura (campos asignados) de un formulario específico */
  getFormStructure(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/forms/${id}/structure`);
  }

  /** Guarda el nuevo orden y configuración (fg_permanente) de los campos */
  saveEstructura(idFormulario: number, estructura: any[]): Observable<any> {
    // El backend espera { campos: [...] }
    return this.http.post(`${this.apiUrl}/forms/${idFormulario}/structure`, { campos: estructura });
  }

  // ==========================================
  // 5. GESTIÓN DE FICHAS Y DATOS (RUNNER)
  // ==========================================

  /** Crea la cabecera de una respuesta (Ficha) */
  crearFicha(cabecera: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/fichas`, cabecera);
  }

  /** Guarda los valores ingresados por el usuario para cada campo de la ficha */
  guardarValoresFicha(co_ficha: number, valores: any[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/fichas/valores`, { co_ficha, valores });
  }

  eliminarFormulario(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/forms/${id}`);
  }

  /** Obtiene los datos llenados agrupados por formulario */
  getFichasPorFormulario(idForm: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/forms/${idForm}/data`);
  }

  actualizarCategoriaForm(idForm: number, idCat: number | null): Observable<any> {
    return this.http.patch(`${this.apiUrl}/forms/${idForm}/category`, { co_categoria: idCat });
  }
}