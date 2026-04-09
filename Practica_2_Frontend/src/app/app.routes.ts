import { Routes } from '@angular/router';
import { InfoPersonal } from './info-personal/info-personal';
import { Dashboard } from './dashboard/dashboard';
import { Definicion } from './definicion/definicion';
import { EleccionUso } from './eleccion-uso/eleccion-uso';
import { Uso } from './uso/uso';


export const routes: Routes = [
    {path: '', component: Dashboard},
    {path: 'info-personal', component: InfoPersonal},
    {path: 'definicion', component: Definicion},
    {path: 'eleccion-uso', component: EleccionUso},
    {path: 'uso', component: Uso}
];
