import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  email = '';
  password = '';
  error = '';
  loading = false;

  fillDemo(role: 'user' | 'admin') {
    if (role === 'admin') {
      this.email = 'admin@mobilegear.com';
      this.password = 'admin123';
    } else {
      this.email = 'demo@mobilegear.com';
      this.password = 'demo123';
    }
    this.error = '';
  }

  async onSubmit() {
    this.loading = true;
    this.error = '';
    try {
      const res = await firstValueFrom(this.authService.login(this.email.trim(), this.password));
      this.toast.success(`Welcome back, ${res.user.displayName || res.user.name}!`);
      this.router.navigate([res.user.role === 'admin' ? '/admin' : '/']);
    } catch (e: any) {
      this.error = e.message || 'Invalid credentials.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}
