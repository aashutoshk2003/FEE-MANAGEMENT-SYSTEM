import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthErrorModalService } from './auth-error-modal.service';

@Component({
  selector: 'app-auth-error-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auth-error-modal.component.html',
  styleUrls: ['./auth-error-modal.component.css']
})
export class AuthErrorModalComponent {
  constructor(public modal: AuthErrorModalService) {}
  // Expose global Object so template can call Object.keys safely
  Object = Object;
}
