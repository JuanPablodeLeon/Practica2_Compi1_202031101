import { Component } from '@angular/core';
import { Navbar } from '../navbar/navbar';
import { Router } from '@angular/router';

@Component({
  selector: 'app-eleccion-uso',
  standalone: true,
  imports: [Navbar],
  templateUrl: './eleccion-uso.html',
  styleUrl: './eleccion-uso.css',
})
export class EleccionUso {
  constructor(private router: Router){}

  goToUso(){
    this.router.navigate(['/uso']);
  }
}
