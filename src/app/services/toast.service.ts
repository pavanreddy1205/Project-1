import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private counter = 0;
  toasts = signal<ToastMessage[]>([]);

  private push(text: string, type: ToastMessage['type'], durationMs = 3200) {
    const id = ++this.counter;
    this.toasts.update(list => [...list.slice(-3), { id, text, type }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  success(text: string, durationMs = 3000) {
    this.push(text, 'success', durationMs);
  }

  error(text: string, durationMs = 4200) {
    this.push(text, 'error', durationMs);
  }

  info(text: string, durationMs = 3000) {
    this.push(text, 'info', durationMs);
  }

  dismiss(id: number) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
