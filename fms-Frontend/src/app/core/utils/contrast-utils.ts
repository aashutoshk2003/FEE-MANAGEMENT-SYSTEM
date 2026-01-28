// contrast-utils.ts
export class ContrastUtils {
  
  /**
   * Calculates the luminance of a hex color
   */
  private static getLuminance(hex: string): number {
    if (!hex) return 1; // Default to white (light)
    
    // Remove # if present
    hex = hex.replace(/^#/, '');
    
    // Convert to RGB
    let r, g, b;
    if (hex.length === 3) {
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.substring(0, 2), 16);
      g = parseInt(hex.substring(2, 4), 16);
      b = parseInt(hex.substring(4, 6), 16);
    } else {
      return 1; // Default to white if invalid
    }
    
    // Convert to relative luminance
    const [rL, gL, bL] = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    
    return 0.2126 * rL + 0.7152 * gL + 0.0722 * bL;
  }

  /**
   * Determines if a color is light or dark
   */
  static isLightColor(hex: string): boolean {
    if (!hex) return true; // Default to light
    
    const luminance = this.getLuminance(hex);
    return luminance > 0.5;
  }

  /**
   * Gets contrasting text color for a background
   */
  static getContrastColor(hex: string): string {
    if (!hex) return '#000000';
    
    const isLight = this.isLightColor(hex);
    return isLight ? '#000000' : '#ffffff';
  }

  /**
   * Gets appropriate button styles for a background
   */
  static getButtonStyles(hex: string): { 
    background: string; 
    text: string;
    hoverBackground: string;
    border: string;
  } {
    const isLight = this.isLightColor(hex);
    
    if (isLight) {
      // For light backgrounds, use dark buttons
      return {
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        text: '#ffffff',
        hoverBackground: 'linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)',
        border: 'none'
      };
    } else {
      // For dark backgrounds, use lighter buttons
      return {
        background: 'linear-gradient(135deg, #60a5fa 0%, #8b5cf6 100%)',
        text: '#ffffff',
        hoverBackground: 'linear-gradient(135deg, #3b82f6 0%, #7c3aed 100%)',
        border: 'none'
      };
    }
  }

  /**
   * Gets secondary/outlined button styles
   */
  static getSecondaryButtonStyles(hex: string): { 
    background: string; 
    text: string;
    border: string;
    hoverBackground: string;
  } {
    const isLight = this.isLightColor(hex);
    const contrastColor = this.getContrastColor(hex);
    
    if (isLight) {
      return {
        background: 'transparent',
        text: contrastColor,
        border: `1px solid ${contrastColor}40`,
        hoverBackground: `${contrastColor}10`
      };
    } else {
      return {
        background: 'transparent',
        text: contrastColor,
        border: `1px solid ${contrastColor}40`,
        hoverBackground: `${contrastColor}10`
      };
    }
  }

  /**
   * Gets badge/chip styles for task priority
   */
  static getPriorityBadgeStyles(priority: string, backgroundColor?: string): {
    background: string;
    text: string;
    border: string;
  } {
    const isLightBg = this.isLightColor(backgroundColor || '#ffffff');
    
    const baseStyles = {
      high: {
        light: { background: 'rgba(239, 68, 68, 0.2)', text: '#dc2626', border: 'rgba(239, 68, 68, 0.3)' },
        dark: { background: 'rgba(239, 68, 68, 0.3)', text: '#fca5a5', border: 'rgba(239, 68, 68, 0.4)' }
      },
      medium: {
        light: { background: 'rgba(245, 158, 11, 0.2)', text: '#d97706', border: 'rgba(245, 158, 11, 0.3)' },
        dark: { background: 'rgba(245, 158, 11, 0.3)', text: '#fcd34d', border: 'rgba(245, 158, 11, 0.4)' }
      },
      low: {
        light: { background: 'rgba(34, 197, 94, 0.2)', text: '#16a34a', border: 'rgba(34, 197, 94, 0.3)' },
        dark: { background: 'rgba(34, 197, 94, 0.3)', text: '#86efac', border: 'rgba(34, 197, 94, 0.4)' }
      }
    };

    const priorityKey = priority || 'low';
    const bgType = isLightBg ? 'light' : 'dark';
    
    return baseStyles[priorityKey as keyof typeof baseStyles][bgType];
  }
}