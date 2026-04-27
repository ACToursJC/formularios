import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormService } from '../../services/form.service';

@Component({
  selector: 'app-data-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-view.component.html'
})
export class DataViewComponent implements OnInit {
  idFormulario!: number;
  estructura: any[] = [];
  esquemaJSON: any = {};

  constructor(private route: ActivatedRoute, private formService: FormService) {}

  ngOnInit(): void {
    this.idFormulario = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarEstructura();
  }

  cargarEstructura() {
    this.formService.getFormStructure(this.idFormulario).subscribe(res => {
      this.estructura = res;
      this.generarEsquema(res);
    });
  }

  generarEsquema(campos: any[]) {
    // Creamos un ejemplo de cómo llegaría el JSON si se llenara
    const data: any = {};
    campos.forEach(c => {
      data[c.de_label.replace(/\s+/g, '_').toLowerCase()] = {
        id: c.co_campo,
        tipo: c.de_tipo_control,
        valor_ejemplo: ""
      };
    });
    this.esquemaJSON = { formulario: this.idFormulario, plantilla_data: data };
  }

  copiarEsquema() {
    navigator.clipboard.writeText(JSON.stringify(this.esquemaJSON, null, 2));
    alert('Esquema copiado al portapapeles');
  }
}