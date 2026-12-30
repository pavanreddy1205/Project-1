import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';
  loading = false;
  success = false;

  async onSubmit() {
    if (this.name.trim().length < 2) {
      this.error = 'Please enter your full name.';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters long.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match.';
      return;
    }

    this.loading = true;
    this.error = '';
    try {
      await firstValueFrom(this.authService.register(this.email.trim(), this.password, this.name.trim()));
      this.success = true;
      this.toast.success('Account created! Welcome to MobileGear.');
      setTimeout(() => {
        this.router.navigate(['/']);
      }, 1200);
    } catch (e: any) {
      this.error = e.message || 'Could not create account.';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}
