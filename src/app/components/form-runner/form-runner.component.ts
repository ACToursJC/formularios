import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormService } from '../../services/form.service';
import { LeadService } from '../../services/lead.service'; // Asegúrate de que la ruta sea correcta
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormControl, FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-form-runner',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './form-runner.component.html',
  styleUrls: ['./form-runner.component.css']
})
export class FormRunnerComponent implements OnInit {
  idFormulario!: number;
  dynamicForm: FormGroup;
  camposVisibles: any[] = [];
  camposOpcionales: any[] = [];
  busquedasChips: { [key: number]: string } = {};

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formService: FormService,
    private leadService: LeadService, // Inyectamos el servicio de Actours
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private http: HttpClient,
  ) {
    this.dynamicForm = this.fb.group({});
  }

  ngOnInit(): void {
    this.idFormulario = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarEstructura();
  }

  cargarEstructura() {
    this.formService.getFormStructure(this.idFormulario).subscribe({
      next: (res) => {
        this.camposVisibles = [];
        this.camposOpcionales = []; // Esto quedará vacío si todos están en el layout

        res.forEach(campo => {
          // Lógica de carga de APIs (Select, Chips, etc.) se mantiene igual...
          if (campo.de_api_fuente) {
            this.http.get<any[]>(campo.de_api_fuente).subscribe({
              next: (dataApi) => {
                let filtrados = dataApi;
                if (campo.de_api_fuente.includes('ciudades-ruta') && campo.de_api_filtro) {
                  filtrados = dataApi.filter(x => x.fg_tipo_ruta === campo.de_api_filtro);
                }
                campo.opciones = filtrados.map(item => ({
                  valor: String(item[campo.de_json_valor] || '').trim(),
                  etiqueta: String(item[campo.de_json_etiqueta] || '').trim()
                }));
                this.cdr.detectChanges();
              }
            });
          }

          this.agregarCampoAlFormulario(campo);
        });
        this.cdr.detectChanges();
      }
    });
  }

  agregarCampoAlFormulario(campo: any) {
    if (this.camposVisibles.find(c => c.co_campo === campo.co_campo)) return;
    this.camposVisibles.push(campo);

    // CAMBIO CLAVE: fg_permanente ahora define si el campo es requerido
    const validators = campo.fg_permanente === 1 ? [Validators.required] : [];
    
    this.dynamicForm.addControl(
      campo.co_campo.toString(), 
      new FormControl('', validators)
    );

    this.cdr.detectChanges();
  }

  // --- LÓGICA CHIPS ---
  toggleChip(campo: any, valor: string) {
    const control = this.dynamicForm.get(campo.co_campo.toString());
    let seleccionados = control?.value ? control.value.split(',').filter((x: string) => x.length > 0) : [];

    if (seleccionados.includes(valor)) {
      seleccionados = seleccionados.filter((v: string) => v !== valor);
    } else {
      seleccionados.push(valor);
    }

    control?.setValue(seleccionados.join(','));
    this.cdr.detectChanges();
  }

  getOpcionesFiltradas(campo: any) {
    const busqueda = (this.busquedasChips[campo.co_campo] || '').toLowerCase();
    if (!busqueda || !campo.opciones) return [];
    
    return campo.opciones.filter((opt: any) => 
      opt.etiqueta.toLowerCase().includes(busqueda) || 
      opt.valor.toLowerCase().includes(busqueda)
    ).slice(0, 10);
  }

  // --- PROCESAMIENTO Y GENERACIÓN DE JSON ---
  async guardarTodo() {
    if (this.dynamicForm.invalid) {
      Swal.fire('Incompleto', 'Por favor, complete los campos obligatorios (*)', 'error');
      return;
    }

    const formRawValue = this.dynamicForm.getRawValue();
    
    // Construcción del objeto JSON estructurado
    const jsonSalida = {
      metadata: {
        co_formulario: this.idFormulario,
        fecha_generacion: new Date().toISOString(),
        usuario: 'ADMIN_USER' 
      },
      data: this.camposVisibles.map(campo => {
        const valor = formRawValue[campo.co_campo.toString()];
        return {
          co_campo: campo.co_campo,
          label: campo.de_label,
          valor: valor,
          texto_seleccionado: this.obtenerTextoSeleccionado(campo, valor)
        };
      })
    };

    // --- INTEGRACIÓN CON TRELLO / LEAD SERVICE (COMENTADO PARA ACTIVAR LUEGO) ---
    /*
    this.leadService.crearLead(jsonSalida).subscribe({
      next: (res: any) => {
        // Una vez creado el lead, se podría vincular a Trello si existe el boardId
        // this.leadService.vincularTrelloConFicha(res.co_ficha, 'ID_TABLERO').subscribe(...);
        Swal.fire('Enviado', 'Los datos se han sincronizado con LeadService y Trello', 'success');
      },
      error: (err) => Swal.fire('Error API', 'No se pudo enviar el Lead', 'error')
    });
    */

    console.log('JSON para Integración:', jsonSalida);
    
    // Mostrar JSON en pantalla
    await Swal.fire({
      title: '<strong>JSON de Integración Generado</strong>',
      icon: 'success',
      html: `
        <p class="text-start small">Objeto listo para ser procesado por los servicios de Actours:</p>
        <textarea readonly class="form-control font-monospace small" style="height: 250px; font-size: 11px; background: #f8f9fa;">
          ${JSON.stringify(jsonSalida, null, 2)}
        </textarea>
      `,
      showCloseButton: true,
      confirmButtonText: '<i class="bi bi-copy"></i> Copiar JSON',
    }).then((result) => {
      if (result.isConfirmed) {
        navigator.clipboard.writeText(JSON.stringify(jsonSalida));
        Swal.fire('Copiado', 'El JSON ha sido copiado al portapapeles', 'info');
      }
    });
  }

  obtenerTextoSeleccionado(campo: any, valor: any): string {
    if (!campo.opciones || !valor) return valor;
    
    if (campo.de_tipo_control === 'CHECKBOX_GROUP' || campo.de_tipo_control === 'CHIPS') {
      const valores = valor.split(',');
      return campo.opciones
        .filter((opt: any) => valores.includes(opt.valor))
        .map((opt: any) => opt.etiqueta)
        .join(', ');
    }

    const opcion = campo.opciones.find((opt: any) => opt.valor == valor);
    return opcion ? opcion.etiqueta : valor;
  }
}