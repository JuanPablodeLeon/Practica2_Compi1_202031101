import { Component, NgModule, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { InfoPersonal } from './info-personal/info-personal';
import { NgIf } from "../../node_modules/@angular/common/types/_common_module-chunk";


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet/*, NgIf, InfoPersonal*/],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {}
