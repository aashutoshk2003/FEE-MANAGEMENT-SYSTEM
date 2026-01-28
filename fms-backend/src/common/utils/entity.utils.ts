export class EntityUtils {
  static createEntityReference<T>(id: string): T {
    return { id } as T;
  }

  static formatCurrency(amount: number): string {
    return Number(amount).toFixed(2);
  }

  static formatDate(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }

  static handleDatabaseError(error: { code?: string; message?: string }): Error {
    if (error.code === '23505') {
      return new Error('Record already exists');
    }
    if (error.code === '23503') {
      return new Error('Referenced record does not exist');
    }
    if (error.code === '23502') {
      return new Error('Required field is missing');
    }
    return error instanceof Error ? error : new Error(error.message || 'Unknown database error');
  }
}
