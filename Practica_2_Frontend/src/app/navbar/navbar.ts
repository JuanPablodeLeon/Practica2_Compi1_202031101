import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  constructor(private router: Router){}

  goToMain(){
    this.router.navigate(['/']);
  }

  goToInfo() {
    this.router.navigate(['/info-personal']);
  }
}
