export enum PaymentMode {
  CASH = 'CASH',
  CARD = 'CARD',
  BANK_TRANSFER = 'BANK_TRANSFER',
  UPI = 'UPI'
}

export interface CreatePaymentDto {
  studentId: string;
  emiScheduleId: string;
  amountPaid: number;
  paymentMode: PaymentMode;
}

export interface PaymentResponse {
  id: string;
  studentId: string;
  emiScheduleId: string;
  amountPaid: number;
  paymentMode: PaymentMode;
  transactionId?: string;
  paymentDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentApiResponse {
  success: boolean;
  message: string;
  data: PaymentResponse;
}

export interface PaymentListResponse {
  success: boolean;
  message: string;
  data: {
    payments: PaymentResponse[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface PaymentQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  studentId?: string;
  paymentMode?: PaymentMode;
  startDate?: string;
  endDate?: string;
}
