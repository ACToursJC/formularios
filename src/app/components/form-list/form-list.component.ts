import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormService } from '../../services/form.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2'; // Importar SweetAlert2

@Component({
  selector: 'app-form-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './form-list.component.html',
  styleUrls: ['./form-list.component.css']
})
export class FormListComponent implements OnInit {
  listaFormularios: any[] = [];
  cargando: boolean = true;
  categorias: any[] = []; 

  constructor(
    private formService: FormService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.obtenerFormularios();
    this.cargarCategorias();
  }

  obtenerFormularios() {
    this.cargando = true;
    this.formService.getFormularios().subscribe({
      next: (res) => {
        this.listaFormularios = res;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => this.cargando = false
    });
  }

  cargarCategorias() {
    this.formService.getCategorias().subscribe(res => this.categorias = res);
  }

  // ACCIÓN: ELIMINAR FORMULARIO
  async eliminarForm(id: number, nombre: string) {
    const result = await Swal.fire({
      title: '¿Estás seguro?',
      text: `Eliminarás el formulario "${nombre}". Los campos maestros no se borrarán.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      this.formService.eliminarFormulario(id).subscribe({
        next: () => {
          Swal.fire('Eliminado', 'El formulario ha sido borrado.', 'success');
          this.obtenerFormularios();
        },
        error: () => Swal.fire('Error', 'No se pudo eliminar el formulario.', 'error')
      });
    }
  }

  // ACCIÓN: CREAR FORMULARIO CON VALIDACIÓN
  async crearNuevoForm() {
    // Generamos las opciones del Select dinámicamente
    const opcionesSelect = this.categorias.map(cat => 
      `<option value="${cat.co_categoria}">${cat.de_categoria}</option>`
    ).join('');

    const { value: formValues } = await Swal.fire({
      title: 'Crear Nuevo Formulario',
      html: `
        <div class="text-start">
          <label class="form-label fw-bold small">Nombre del Formulario:</label>
          <input id="swal-name" class="swal2-input m-0 w-100" placeholder="Ej: Registro de Ventas">
          
          <label class="form-label fw-bold small mt-3">Asociar a Categoría (Opcional):</label>
          <select id="swal-cat" class="swal2-select m-0 w-100">
            <option value="">-- Sin Categoría (Global) --</option>
            ${opcionesSelect}
          </select>
          <div class="form-text mt-1" style="font-size: 0.75rem;">
            Si seleccionas una categoría, el formulario podrá usar sus campos personalizados.
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'Crear Formulario',
      cancelButtonText: 'Cancelar',
      preConfirm: () => {
        const nombre = (document.getElementById('swal-name') as HTMLInputElement).value;
        const categoria = (document.getElementById('swal-cat') as HTMLSelectElement).value;

        // VALIDACIÓN 1: Nombre vacío
        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio');
          return false;
        }

        // VALIDACIÓN 2: Duplicados
        const existe = this.listaFormularios.some(f => f.de_nombre.toLowerCase() === nombre.trim().toLowerCase());
        if (existe) {
          Swal.showValidationMessage('Ya existe un formulario con ese nombre');
          return false;
        }

        return { 
          de_nombre: nombre, 
          co_categoria: categoria ? Number(categoria) : null 
        };
      }
    });

    // Si el usuario confirmó y pasó las validaciones
    if (formValues) {
      this.formService.crearFormulario({
        de_nombre: formValues.de_nombre,
        de_descripcion: '',
        co_categoria: formValues.co_categoria
      }).subscribe({
        next: (res: any) => {
          Swal.fire({
            icon: 'success',
            title: '¡Creado!',
            text: 'Redirigiendo al diseñador...',
            timer: 1500,
            showConfirmButton: false
          });
          
          // Redirigimos automáticamente al builder del nuevo formulario
          setTimeout(() => {
            this.router.navigate(['/builder', res.co_formulario]);
          }, 1500);
        },
        error: () => Swal.fire('Error', 'No se pudo crear el formulario', 'error')
      });
    }
  }

  // Rutas de navegación
  editarEstructura(id: number) { this.router.navigate(['/builder', id]); }
  verDatos(id: number) { this.router.navigate(['/data-view', id]); }
  abrirFormulario(id: number) { this.router.navigate(['/run', id]); }
}