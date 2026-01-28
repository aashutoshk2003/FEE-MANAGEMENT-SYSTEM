import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts = signal<Toast[]>([]);

  showSuccess(message: string) {
    this.addToast('success', message);
  }

  showError(message: string) {
    this.addToast('error', message);
  }

  showInfo(message: string) {
    this.addToast('info', message);
  }

  private addToast(type: Toast['type'], message: string) {
    const id = Date.now();
    this.toasts.update((list) => [...list, { id, type, message }]);

    setTimeout(() => this.removeToast(id), 3000);
  }

  removeToast(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
