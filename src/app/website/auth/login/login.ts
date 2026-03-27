// pages/login/login.component.ts
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private _router = inject(Router);
  private _authService = inject(AuthService);

  // بناء الفورم مع التحقق (Validation)
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  errorMessage: string = '';

  onSubmit() {
    if (this.loginForm.valid) {
      this._authService.login(this.loginForm.value as any).subscribe({
        next: (res) => {
          console.log('Login success!');
          this._router.navigate(['/']); // التوجه للرئيسية
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Email or Password incorrect';
        }
      });
    }
  }

  cancel() {
    this._router.navigate(['/']);
  }
}