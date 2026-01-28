import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class VersionService {
  http = inject(HttpClient);
  base = environment.apiUrl;

  /**
   * Get all versions for a task
   * @param taskId - The ID of the task
   * @returns Observable with array of task versions (sorted by createdAt descending)
   */
  getTaskVersions(taskId: string) {
    return this.http.get(`${this.base}/tasks/${taskId}/versions`);
  }

  /**
   * Restore a task to a previous version
   * Creates a new version with current state before restoring
   * @param versionId - The ID of the version to restore
   * @param taskId - The ID of the task being restored
   * @returns Observable with restored task data
   */
  restoreVersion(versionId: string, taskId: string) {
    return this.http.post(`${this.base}/tasks/${taskId}/versions/restore/${versionId}`, {});
  }

}
