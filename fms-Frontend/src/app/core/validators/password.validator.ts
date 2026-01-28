import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function strongPasswordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const password = control.value as string;
    
    // Password must be at least 8 characters long
    if (password.length < 8) {
      return { 
        strongPassword: 'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).' 
      };
    }

    // Regex pattern for strong password validation
    // At least 1 uppercase letter, 1 lowercase letter, 1 number, 1 special character
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    
    if (!strongPasswordRegex.test(password)) {
      return { 
        strongPassword: 'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).' 
      };
    }

    return null;
  };
}

export function getPasswordStrength(password: string): {
  percentage: number;
  text: string;
  class: string;
  requirements: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
} {
  if (!password) {
    return {
      percentage: 0,
      text: 'None',
      class: 'bg-gray-300',
      requirements: {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false
      }
    };
  }

  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[@$!%*?&]/.test(password)
  };

  const metRequirements = Object.values(requirements).filter(Boolean).length;
  const percentage = (metRequirements / 5) * 100;

  let text = 'Weak';
  let className = 'bg-red-500';

  if (percentage >= 80) {
    text = 'Strong';
    className = 'bg-emerald-500';
  } else if (percentage >= 60) {
    text = 'Good';
    className = 'bg-blue-500';
  } else if (percentage >= 40) {
    text = 'Fair';
    className = 'bg-amber-500';
  }

  return {
    percentage,
    text,
    class: className,
    requirements
  };
}
