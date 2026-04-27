import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormService } from '../../services/form.service';
import { forkJoin } from 'rxjs';
import { 
  CdkDragDrop, 
  moveItemInArray, 
  transferArrayItem, 
  DragDropModule 
} from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

// Para poder usar los modales de Bootstrap desde TypeScript
declare var bootstrap: any;

@Component({
  selector: 'app-form-builder',
  standalone: true,
  imports: [CommonModule, DragDropModule, FormsModule],
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.css']
})
export class FormBuilderComponent implements OnInit {
  idFormulario!: number;
  camposDisponibles: any[] = [];
  camposEnFormulario: any[] = [];
  tiposControl: any[] = [];
  maestrosRaw: any[] = [];
  layoutSeleccionado: number = 12;
  layoutSeleccionadoID: number = 1; 

  categorias: any[] = [];
  idCategoriaActual: number | null = null;
  nuevaCatNombre: string = '';

  // Actualiza tu arreglo de fuentesDeDatos
  fuentesDeDatos = [
    { 
      nombre: 'Tipo de Servicio', 
      url: 'https://actoursapps.com.pe:3005/tipo-servicio', 
      valor: 'co_tipo_serv', 
      etiqueta: 'de_tipo_serv',
      filtro: '' 
    },
    { 
      nombre: 'Ciudades Ruta (N/I)', 
      url: 'https://actoursapps.com.pe:3005/ciudades-ruta', 
      valor: 'co_ciudad', 
      etiqueta: 'de_ciudad',
      filtro: 'N' // Por defecto Nacional
    },
    { 
      nombre: 'Tipo de Viajero', 
      url: 'https://actoursapps.com.pe:3005/tipo-viajero', 
      valor: 'co_tipo_viajero', 
      etiqueta: 'de_tipo_viajero',
      filtro: '' 
    },
    { 
      nombre: 'Catálogo de Hoteles/Servicios (SHO)', 
      url: 'https://actoursapps.com.pe:3005/tipo-sho', 
      valor: 'co_serv', 
      etiqueta: 'de_serv',
      filtro: '' 
    }
  ];

  layouts = [
    { id: 1, label: '1 Columna', ancho: 12, icon: 'bi-view-stacked' },
    { id: 2, label: '2 Columnas', ancho: 6, icon: 'bi-columns-gap' },
    { id: 3, label: '3 Columnas', ancho: 4, icon: 'bi-grid-3x3-gap' },
    { id: 4, label: '1/3 - 2/3', ancho: 4, icon: 'bi-layout-sidebar-inset' }, // El primero que sueltes será 4
    { id: 5, label: '2/3 - 1/3', ancho: 8, icon: 'bi-layout-sidebar-inset-reverse' } // El primero será 8
  ];

  // Objeto para crear un nuevo campo
  nuevoCampo: any = {
    de_label: '',
    co_tipo_control: 1,
    fg_dinamico: false,
    de_api_fuente: '',
    de_api_filtro: '',
    co_categoria: null,
    de_json_valor: '',
    de_json_etiqueta: '',
    opciones: []
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formService: FormService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.idFormulario = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarCategorias();
    this.cargarTodoAlInicio();
    this.cargarTiposControl();
  }

  cargarTiposControl() {
    this.formService.getTiposControl().subscribe(res => this.tiposControl = res);
  }

  // Carga inicial: Trae estructura de DB y maestros
  cargarTodoAlInicio() {
    forkJoin({
      estructura: this.formService.getFormStructure(this.idFormulario),
      maestros: this.formService.getAllCamposMaestros()
    }).subscribe({
      next: (res: any) => {
        // 1. Guardamos la estructura actual (derecha)
        this.camposEnFormulario = res.estructura;
        
        // 2. IMPORTANTE: El SP devuelve la categoría del formulario en el 3er conjunto de resultados.
        // Si tu backend mapea results[2][0], asegúrate de capturarlo:
        if (res.estructura.length > 0 && res.estructura[0].co_categoria_formulario !== undefined) {
          this.idCategoriaActual = res.estructura[0].co_categoria_formulario;
        }

        // 3. Guardamos todos los maestros y filtramos
        this.maestrosRaw = res.maestros;
        this.filtrarCamposPorCategoria();
      }
    });
  }

  actualizarCategoriaFormulario() {
    this.formService.actualizarCategoriaForm(this.idFormulario, this.idCategoriaActual).subscribe({
      next: () => {
        // Una vez actualizada la categoría en BD, refrescamos la bolsa de la izquierda
        this.filtrarCamposPorCategoria();
        // También actualizamos el valor por defecto para nuevos campos
        this.nuevoCampo.co_categoria = this.idCategoriaActual;
      }
    });
  }

  filtrarCamposPorCategoria() {
    const idsUsados = this.camposEnFormulario.map(c => Number(c.co_campo));
    
    this.camposDisponibles = this.maestrosRaw.filter(m => {
      const noEstaEnForm = !idsUsados.includes(Number(m.co_campo));
      // REGLA: Mostrar si es de la categoría actual O si es Global (null)
      const esCategoriaCorrecta = (m.co_categoria == this.idCategoriaActual) || (m.co_categoria == null);
      
      return noEstaEnForm && esCategoriaCorrecta;
    });
    
    this.cdr.detectChanges();
  }

  cargarCategorias() {
    this.formService.getCategorias().subscribe(res => this.categorias = res);
  }

  crearCategoria() {
    if(!this.nuevaCatNombre) return;
    this.formService.crearCategoria(this.nuevaCatNombre).subscribe(res => {
      this.cargarCategorias();
      this.nuevaCatNombre = '';
      alert('Categoría creada');
    });
  }

  // Esta es la clave: Filtra los maestros contra lo que TIENES EN PANTALLA, no contra la DB
  actualizarBolsaLocal(todosLosMaestros: any[]) {
    const idsUsados = this.camposEnFormulario.map(c => Number(c.co_campo));
    this.camposDisponibles = todosLosMaestros.filter(m => 
      !idsUsados.includes(Number(m.co_campo))
    );
    this.cdr.detectChanges();
  }

  // Se llama después de crear un nuevo campo maestro
  refrescarBolsaTrasCrearCampo() {
    this.formService.getAllCamposMaestros().subscribe(todos => {
      this.maestrosRaw = todos;
      this.filtrarCamposPorCategoria();
    });
  }

  onDrop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // 1. Obtener el item que viene de la bolsa
      const item = event.previousContainer.data[event.previousIndex];
      
      // 2. Buscar la configuración del layout seleccionado por ID
      const layoutConfig = this.layouts.find(l => l.id === this.layoutSeleccionadoID);
      
      // 3. Inyectar el ancho ANTES de la transferencia
      item.nu_ancho = layoutConfig ? layoutConfig.ancho : 12;

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
    this.cdr.detectChanges();
  }

  guardarEstructura() {
    const payload = this.camposEnFormulario.map((campo, index) => ({
      co_campo: campo.co_campo,
      nu_orden: index + 1,
      fg_permanente: campo.fg_permanente ? 1 : 0,
      nu_ancho: campo.nu_ancho // <--- ESTO SE ENVÍA AL BACKEND
    }));

    this.formService.saveEstructura(this.idFormulario, payload).subscribe({
      next: () => Swal.fire('Guardado', 'Diseño de columnas guardado con éxito', 'success'),
      error: () => Swal.fire('Error', 'No se pudo guardar la estructura', 'error')
    });
  }

  cambiarAnchoManual(item: any, ancho: number) {
    item.nu_ancho = ancho;
    this.cdr.detectChanges();
  }

  // --- Lógica del Modal para Nuevo Campo ---
  
  abrirModalNuevoCampo() {
    this.nuevoCampo = { 
      de_label: '', 
      co_tipo_control: 1, 
      fg_dinamico: false, // Por defecto manual
      de_api_fuente: '',
      de_api_filtro: '',
      opciones: [] 
    };
    const modal = new bootstrap.Modal(document.getElementById('modalNuevoCampo'));
    modal.show();
  }

  requiereOpciones(): boolean {
    // Buscamos el objeto del tipo de control seleccionado actualmente
    const controlSeleccionado = this.tiposControl.find(
      t => Number(t.co_tipo_control) === Number(this.nuevoCampo.co_tipo_control)
    );

    // IDs conocidos: 2: RADIO, 3: CHECKBOX_GROUP, 5: SELECT
    // Agregamos la condición de que el nombre sea 'CHIPS'
    return [2, 3, 5].includes(Number(this.nuevoCampo.co_tipo_control)) || 
          controlSeleccionado?.de_tipo_control === 'CHIPS';
  }

  agregarOpcion() {
    this.nuevoCampo.opciones.push({ etiqueta: '', valor: '' });
  }

  quitarOpcion(index: number) {
    this.nuevoCampo.opciones.splice(index, 1);
  }

  guardarNuevoCampoMaestro() {
    if (!this.nuevoCampo.de_label) return alert('La etiqueta es obligatoria');

    // Limpiar datos según la elección
    if (this.nuevoCampo.fg_dinamico) {
      this.nuevoCampo.opciones = []; // Borrar manuales si es dinámico
    } else {
      this.nuevoCampo.de_api_fuente = null;
      this.nuevoCampo.de_api_filtro = null;
      this.nuevoCampo.de_json_valor = null;
      this.nuevoCampo.de_json_etiqueta = null;
    }

    this.formService.crearCampoMaestro(this.nuevoCampo).subscribe({
      next: () => {
        const m = document.getElementById('modalNuevoCampo');
        const instance = bootstrap.Modal.getInstance(m);
        instance.hide();
        this.refrescarBolsaTrasCrearCampo(); 
      },
      error: () => alert('Error al crear el campo')
    });
  }

  eliminarCampoMaestro(idCampo: number, event: Event) {
    event.stopPropagation(); // Evita que el drag se active

    const confirmar = confirm('¿Estás seguro de eliminar este campo? Se borrará del catálogo global y de cualquier formulario que lo use.');
    
    if (confirmar) {
      this.formService.eliminarCampoMaestro(idCampo).subscribe({
        next: () => {
          // En lugar de cargar todo de nuevo (que desordenaría la derecha), 
          // solo actualizamos la bolsa izquierda contra lo que hay en el servidor
          this.refrescarBolsaTrasCrearCampo(); 
        },
        error: (err) => {
          console.error(err);
          alert('Error al eliminar el campo');
        }
      });
    }
  }

  irAListado() {
      this.router.navigate(['/']); // Ajusta la ruta según tu listado principal
  }

  // Método para Previsualizar
  previsualizar() {
      // Redirige al FormRunner con el ID actual
      this.router.navigate(['/form-runner', this.idFormulario]);
  }

  obtenerNombreCategoria(id: number | null): string {
    if (!id) return 'Global';
    const cat = this.categorias.find(c => Number(c.co_categoria) === Number(id));
    return cat ? cat.de_categoria : 'Sin nombre';
  }

  onFuenteDinamicaChange(event: any) {
    const fuente = this.fuentesDeDatos.find(f => f.url === event.target.value);
    if (fuente) {
      this.nuevoCampo.de_api_fuente = fuente.url;
      this.nuevoCampo.de_api_filtro = fuente.filtro;
      this.nuevoCampo.de_json_valor = fuente.valor;
      this.nuevoCampo.de_json_etiqueta = fuente.etiqueta;
    }
  }
}