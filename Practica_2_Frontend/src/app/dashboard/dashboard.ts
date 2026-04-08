import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { Navbar } from '../navbar/navbar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [Navbar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  constructor(private router: Router){}

  goToUpload() {
    this.router.navigate(['/cargar-xml']);
  }

  goToConfigs() {
    this.router.navigate(['/ver-configs']);
  }

  goToInfo() {
    this.router.navigate(['/info-personal']);
  }
}
