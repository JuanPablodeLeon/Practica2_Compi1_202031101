import { Component } from '@angular/core';
import { Navbar } from "../navbar/navbar";

@Component({
  selector: 'app-info-personal',
  standalone: true,
  imports: [Navbar],
  templateUrl: './info-personal.html',
  styleUrl: './info-personal.css',
})
export class InfoPersonal {}
