import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { 
  faExclamationTriangle, 
  faTrashAlt, 
  faSpinner, 
  faCheckCircle,
  faExclamationCircle,
  faInfoCircle,
  faCheck,
  faTimes
} from '@fortawesome/free-solid-svg-icons';

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, FontAwesomeModule],
  templateUrl: './confirmation-modal.component.html',
  styleUrls: ['./confirmation-modal.component.css']
})
export class ConfirmationModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to perform this action?';
  @Input() confirmationText = '';
  @Input() confirmText = 'Confirm';
  @Input() cancelText = 'Cancel';
  @Input() confirmButtonType: 'danger' | 'success' | 'warning' | 'info' = 'danger';
  @Input() iconType: 'danger' | 'warning' | 'info' | 'success' = 'danger';
  @Input() requiresVerification = false;
  @Input() verificationKeyword = 'DELETE';
  @Input() isLoading = false;
  
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  verificationText = '';

  // FontAwesome icons
  icons = {
    faExclamationTriangle,
    faTrashAlt,
    faSpinner,
    faCheckCircle,
    faExclamationCircle,
    faInfoCircle,
    faCheck,
    faTimes
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && !changes['isOpen'].currentValue) {
      this.reset();
    }
  }

  onConfirm() {
    if (this.requiresVerification && this.verificationText !== this.verificationKeyword) {
      return;
    }
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }

  onVerificationChange() {
    // Validation handled by template
  }

  reset() {
    this.verificationText = '';
  }

  // Close modal when clicking outside the content
  onBackdropClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (target.classList.contains('modal-backdrop') && !this.isLoading) {
      this.onCancel();
    }
  }

  // Get icon container class based on iconType
  getIconContainerClass(): string {
    switch (this.iconType) {
      case 'danger':
        return 'w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center';
      case 'warning':
        return 'w-12 h-12 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-xl flex items-center justify-center';
      case 'success':
        return 'w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center';
      case 'info':
        return 'w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center';
      default:
        return 'w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center';
    }
  }

  // Get icon class based on iconType
  getIconClass(): string {
    switch (this.iconType) {
      case 'danger':
        return 'fas fa-exclamation-triangle text-white';
      case 'warning':
        return 'fas fa-exclamation-circle text-white';
      case 'success':
        return 'fas fa-check-circle text-white';
      case 'info':
        return 'fas fa-info-circle text-white';
      default:
        return 'fas fa-exclamation-triangle text-white';
    }
  }

  // Get confirm button class based on button type
  getConfirmButtonClass(): string {
    const baseClasses = 'shadow-lg hover:shadow-xl transform hover:-translate-y-0.5';
    
    switch (this.confirmButtonType) {
      case 'danger':
        return `${baseClasses} bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 
                text-white focus:ring-red-500`;
      case 'success':
        return `${baseClasses} bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 
                text-white focus:ring-green-500`;
      case 'warning':
        return `${baseClasses} bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700 
                text-white focus:ring-yellow-500`;
      case 'info':
        return `${baseClasses} bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 
                text-white focus:ring-blue-500`;
      default:
        return `${baseClasses} bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 
                text-white focus:ring-red-500`;
    }
  }

  // Get confirm icon based on button type
  getConfirmIconClass(): string {
    switch (this.confirmButtonType) {
      case 'danger':
        return 'fas fa-trash-alt';
      case 'success':
        return 'fas fa-check';
      case 'warning':
        return 'fas fa-exclamation-circle';
      case 'info':
        return 'fas fa-info-circle';
      default:
        return 'fas fa-trash-alt';
    }
  }
}