import { Injectable, signal } from '@angular/core';

export interface FieldErrors { [field: string]: string }

@Injectable({ providedIn: 'root' })
export class AuthErrorModalService {
  openSignal = signal(false);
  title = signal('');
  message = signal('');
  fieldErrors = signal<FieldErrors>({});

  open(title: string, message: string, fieldErrors: FieldErrors = {}) {
    this.title.set(title);
    this.message.set(message);
    this.fieldErrors.set(fieldErrors);
    this.openSignal.set(true);
  }

  close() {
    this.openSignal.set(false);
    this.fieldErrors.set({});
    this.title.set('');
    this.message.set('');
  }
}
