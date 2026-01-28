export interface ReceiptResponse {
  id: string;
  receiptNumber: string;
  paymentId: string;
  studentId: string;
  amount: number;
  paymentDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReceiptApiResponse {
  success: boolean;
  message: string;
  data: ReceiptResponse;
}

export interface ReceiptByPaymentResponse {
  success: boolean;
  message: string;
  data: ReceiptResponse;
}
