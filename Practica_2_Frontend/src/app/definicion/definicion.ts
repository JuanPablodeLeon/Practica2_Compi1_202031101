import { Component } from '@angular/core';
import { Navbar } from '../navbar/navbar';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface ErrorWison {
  tipo: string;
  mensaje: string;
  linea: number;
  columna: number;
}

@Component({
  selector: 'app-definicion',
  standalone: true,
  imports: [CommonModule, FormsModule,HttpClientModule, Navbar],
  templateUrl: './definicion.html',
  styleUrl: './definicion.css',
})
export class Definicion {
contenido: string = '';
  nombreArchivo: string = '';
  errores: ErrorWison[] = [];
  mensajeExito: string = '';
  cargando: boolean = false;

  private readonly API = 'http://localhost:4000';

  constructor(private http: HttpClient) {}

  // ── Cargar archivo .wison desde disco ────────────────────────────────────
  cargarArchivo(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const archivo = input.files[0];
    this.nombreArchivo = archivo.name.replace(/\.[^/.]+$/, ''); // sin extensión

    const reader = new FileReader();
    reader.onload = (e) => {
      this.contenido = e.target?.result as string || '';
    };
    reader.readAsText(archivo);
  }

  // ── Verificar la estructura Wison ─────────────────────────────────────────
  verificar() {
    this.errores = [];
    this.mensajeExito = '';

    if (!this.contenido.trim()) {
      this.errores = [{ tipo: 'ERROR', mensaje: 'El editor está vacío.', linea: 0, columna: 0 }];
      return;
    }
    if (!this.nombreArchivo.trim()) {
      this.errores = [{ tipo: 'ERROR', mensaje: 'Debes ingresar un nombre para el archivo.', linea: 0, columna: 0 }];
      return;
    }

    this.cargando = true;

    this.http.post<{ exito: boolean; errores: ErrorWison[]; rutaArchivo: string }>(
      `${this.API}/verificar`,
      { contenido: this.contenido, nombre: this.nombreArchivo }
    ).subscribe({
      next: (resp) => {
        this.cargando = false;
        if (resp.exito) {
          this.mensajeExito = `✅ Gramática válida. Archivo guardado: ${resp.rutaArchivo}`;
          this.errores = [];
        } else {
          this.errores = resp.errores;
          this.mensajeExito = '';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.errores = [{
          tipo: 'ERROR',
          mensaje: 'No se pudo conectar con el servidor: ' + (err.message || 'Error desconocido'),
          linea: 0,
          columna: 0
        }];
      }
    });
    console.log("asdas");
  }

  limpiar() {
    this.contenido = '';
    this.nombreArchivo = '';
    this.errores = [];
    this.mensajeExito = '';
  }
}
