import { Component } from '@angular/core';

@Component({
  selector: 'app-direct-file-download',
  template: `
    <div class="p-4">
      <h3 class="text-lg font-semibold mb-4">Direct File Downloads</h3>
      <div class="space-y-2">
        <a 
          href="file:///F:/Project/FMS/fms-backend/uploads/receipts/FMS_2025-2026_10_000003.pdf"
          class="block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          target="_blank"
        >
          Download FMS_2025-2026_10_000003.pdf
        </a>
        <a 
          href="file:///F:/Project/FMS/fms-backend/uploads/receipts/FMS_2025-2026_10_000002.pdf"
          class="block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          target="_blank"
        >
          Download FMS_2025-2026_10_000002.pdf
        </a>
      </div>
      <p class="text-sm text-gray-600 mt-4">
        Note: File protocol works only for local access. For web deployment, configure your server to serve static files.
      </p>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class DirectFileDownloadComponent {}
