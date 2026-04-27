import { Routes } from '@angular/router';
import { FormListComponent } from './components/form-list/form-list.component';
import { FormBuilderComponent } from './components/form-builder/form-builder.component';
import { FormRunnerComponent } from './components/form-runner/form-runner.component';
import { DataViewComponent } from './components/data-view/data-view.component';

export const routes: Routes = [
  { path: '', component: FormListComponent },
  { path: 'builder/:id', component: FormBuilderComponent },
  { path: 'run/:id', component: FormRunnerComponent },
  { path: 'data-view/:id', component: DataViewComponent },
  { path: '**', redirectTo: '' }
];