import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 min-h-screen space-y-8">
      <div>
        <span class="text-red-600 font-black text-xs uppercase tracking-[0.25em]">Account</span>
        <h1 class="text-3xl sm:text-5xl font-black text-main tracking-tight mt-1">My Profile</h1>
      </div>

      <!-- Profile Card -->
      <div class="glass rounded-3xl p-6 sm:p-8 border border-glass-border space-y-6">
        <div class="flex items-center gap-4 border-b border-glass-border pb-6">
          <div class="w-16 h-16 rounded-2xl gradient-bg text-white text-2xl font-black flex items-center justify-center shadow-lg">
            {{ (name || 'U').charAt(0).toUpperCase() }}
          </div>
          <div>
            <h2 class="text-xl font-black text-main">{{ authService.currentUser()?.displayName }}</h2>
            <p class="text-sm text-muted">{{ authService.currentUser()?.email }}</p>
            <span class="inline-block mt-1 px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-red-600/10 text-red-600">
              {{ authService.currentUser()?.role }}
            </span>
          </div>
        </div>

        <form (ngSubmit)="saveProfile()" class="space-y-5">
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-muted uppercase tracking-wider">Full Name</label>
              <input type="text" [(ngModel)]="name" name="name" required
                class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-muted uppercase tracking-wider">Phone</label>
              <input type="tel" [(ngModel)]="phone" name="phone" placeholder="+91 9876543210"
                class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
            </div>
          </div>

          <div class="pt-2">
            <h3 class="text-xs font-black uppercase tracking-[0.2em] text-main mb-3">Default Shipping Address</h3>
            <div class="space-y-4">
              <input type="text" [(ngModel)]="address" name="address" placeholder="Street Address"
                class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
              <div class="grid sm:grid-cols-3 gap-4">
                <input type="text" [(ngModel)]="city" name="city" placeholder="City"
                  class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
                <input type="text" [(ngModel)]="state" name="state" placeholder="State"
                  class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
                <input type="text" [(ngModel)]="zip" name="zip" placeholder="PIN / Zip"
                  class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
              </div>
            </div>
          </div>

          <button type="submit" [disabled]="saving"
            class="px-8 py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-xl font-black text-xs uppercase tracking-wider transition-all active:scale-95">
            {{ saving ? 'Saving...' : 'Save Changes' }}
          </button>
        </form>
      </div>

      <!-- Password Section -->
      <div class="glass rounded-3xl p-6 sm:p-8 border border-glass-border space-y-5">
        <h2 class="text-lg font-black text-main border-b border-glass-border pb-3">Change Password</h2>
        <form (ngSubmit)="updatePassword()" class="space-y-4">
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-muted uppercase tracking-wider">Current Password</label>
              <input type="password" [(ngModel)]="currentPassword" name="currentPassword" required
                class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-muted uppercase tracking-wider">New Password</label>
              <input type="password" [(ngModel)]="newPassword" name="newPassword" required placeholder="6+ characters"
                class="w-full px-4 py-3 bg-main border border-glass-border rounded-xl text-sm font-semibold text-main outline-none focus:border-red-500">
            </div>
          </div>
          <button type="submit" [disabled]="updatingPassword"
            class="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black text-xs uppercase tracking-wider transition-all">
            {{ updatingPassword ? 'Updating...' : 'Update Password' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class Profile implements OnInit {
  authService = inject(AuthService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  name = '';
  phone = '';
  address = '';
  city = '';
  state = '';
  zip = '';
  saving = false;

  currentPassword = '';
  newPassword = '';
  updatingPassword = false;

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.name = user.displayName || user.name || '';
      this.phone = user.phone || user.defaultAddress?.phone || '';
      this.address = user.defaultAddress?.address || '';
      this.city = user.defaultAddress?.city || '';
      this.state = user.defaultAddress?.state || '';
      this.zip = user.defaultAddress?.zip || '';
    }
  }

  saveProfile() {
    this.saving = true;
    this.authService.updateProfile({
      name: this.name,
      phone: this.phone,
      defaultAddress: {
        name: this.name,
        email: this.authService.currentUser()?.email,
        address: this.address,
        city: this.city,
        state: this.state,
        zip: this.zip,
        phone: this.phone
      }
    }).subscribe({
      next: () => {
        this.toast.success('Profile saved successfully.');
        this.saving = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.toast.error(err.message);
        this.saving = false;
        this.cdr.markForCheck();
      }
    });
  }

  updatePassword() {
    this.updatingPassword = true;
    this.authService.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: res => {
        this.toast.success(res.message);
        this.currentPassword = '';
        this.newPassword = '';
        this.updatingPassword = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.toast.error(err.message);
        this.updatingPassword = false;
        this.cdr.markForCheck();
      }
    });
  }
}
