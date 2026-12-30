import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm w-[calc(100%-3rem)] pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
      <div
        class="pointer-events-auto flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl text-sm font-bold transition-all"
        [ngClass]="{
          'bg-emerald-600/95 text-white border-emerald-400/40': toast.type === 'success',
          'bg-red-600/95 text-white border-red-400/40': toast.type === 'error',
          'bg-slate-900/95 text-white border-white/15': toast.type === 'info'
        }">
        <i class="fas text-base"
          [ngClass]="{
            'fa-check-circle': toast.type === 'success',
            'fa-exclamation-circle': toast.type === 'error',
            'fa-info-circle': toast.type === 'info'
          }"></i>
        <span class="flex-grow leading-snug">{{ toast.text }}</span>
        <button (click)="toastService.dismiss(toast.id)" class="opacity-70 hover:opacity-100 text-xs p-1">
          <i class="fas fa-times"></i>
        </button>
      </div>
      }
    </div>
  `
})
export class ToastContainer {
  toastService = inject(ToastService);
}
