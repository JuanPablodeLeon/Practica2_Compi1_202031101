import { Routes } from '@angular/router';
import { InfoPersonal } from './info-personal/info-personal';
import { Dashboard } from './dashboard/dashboard';


export const routes: Routes = [
    {path: '', component: Dashboard},
    {path: 'info-personal', component: InfoPersonal}
];
