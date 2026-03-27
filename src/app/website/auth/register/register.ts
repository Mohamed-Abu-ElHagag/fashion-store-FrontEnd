import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  // 1. تحديث أسماء الحقول لتطابق الباك إند (full_name & phone_number)
  registerForm: FormGroup = this.fb.group({
    full_name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone_number: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]], // رقم موبايل مصري 11 رقم
    password: ['', [Validators.required, Validators.minLength(8)]] // الباك إند طالب 8 حروف
  });

  onSubmit() {
    if (this.registerForm.valid) {
      // بنبعت الـ value مباشرة لأن الحقول بقت متطابقة مع السيرفر
      this.authService.register(this.registerForm.value).subscribe({
        next: (res) => {
          alert('Account created successfully! 🎉');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          console.error(err);
          alert(err.error?.message || 'Registration failed ❌');
        }
      });
    }
  }
}