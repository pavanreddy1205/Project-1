import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);

  year = new Date().getFullYear();
  newsletterEmail = '';
  subscribing = false;

  onSubscribe() {
    const email = this.newsletterEmail.trim();
    if (!email) {
      this.toast.error('Please enter your email address.');
      return;
    }
    this.subscribing = true;
    this.adminService.subscribeNewsletter(email).subscribe({
      next: res => {
        this.toast.success(res.message);
        this.newsletterEmail = '';
        this.subscribing = false;
      },
      error: err => {
        this.toast.error(err.message);
        this.subscribing = false;
      }
    });
  }
}
