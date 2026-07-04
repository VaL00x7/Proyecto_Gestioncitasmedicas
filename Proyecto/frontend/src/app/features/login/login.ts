import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = '';
  clave = '';

  constructor(private readonly router: Router) {}

  ingresar(): void {
    this.router.navigateByUrl('/dashboard');
  }
}
