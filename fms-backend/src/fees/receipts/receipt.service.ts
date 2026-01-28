import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Receipt } from './receipt.entity';
import { Payment } from '../payments/payment.entity';
import { Student } from '../../students/student.entity';
import { EMISchedule } from '../emi/emi-schedule.entity';
import { ReceiptResponseDto, PaymentInfoDto, StudentInfoDto } from './dto/receipt-response.dto';
import PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReceiptService {
  constructor(
    @InjectRepository(Receipt)
    private receiptRepository: Repository<Receipt>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(EMISchedule)
    private emiScheduleRepository: Repository<EMISchedule>,
  ) {}

  async generateReceipt(paymentId: string): Promise<Receipt> {
    // Check if receipt already exists for this payment
    const existingReceipt = await this.receiptRepository.findOne({
      where: { paymentId },
    });

    if (existingReceipt) {
      throw new BadRequestException(
        'Receipt already generated for this payment',
      );
    }

    // Fetch payment with relations
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['student', 'emiSchedule'],
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    // Fetch student with class and academic year
    const student = await this.studentRepository.findOne({
      where: { id: payment.student.id },
      relations: ['class', 'class.academicYear'],
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Get academic year and class code
    const academicYearName = student.class.academicYear.name;
    const classCode = this._extractClassCode(student.class.name);

    // Generate sequential number
    const sequentialNumber = await this._generateSequentialNumber(
      student.class.academicYear.id,
      classCode,
    );

    // Generate receipt number
    const receiptNumber = `FMS/${academicYearName}/${classCode}/${sequentialNumber}`;

    // Generate PDF
    const pdfPath = await this._generatePDF(
      receiptNumber,
      student,
      payment,
      academicYearName,
      classCode,
    );

    // Create receipt entity
    const receipt = this.receiptRepository.create({
      receiptNumber,
      payment,
      student,
      totalAmount: payment.amountPaid,
      pdfPath,
    });

    return await this.receiptRepository.save(receipt);
  }

  async getReceiptByPaymentId(paymentId: string): Promise<ReceiptResponseDto> {
    const receipt = await this.receiptRepository.findOne({
      where: { paymentId },
      relations: ['payment', 'student'],
    });

    if (!receipt) {
      throw new NotFoundException('Receipt not found for this payment');
    }

    return this.formatReceiptResponse(receipt);
  }

  async downloadReceipt(receiptId: string): Promise<string> {
    const receipt = await this.receiptRepository.findOne({
      where: { id: receiptId },
      relations: ['payment', 'student'],
    });

    if (!receipt) {
      throw new NotFoundException('Receipt not found');
    }

    if (!receipt.pdfPath || !fs.existsSync(receipt.pdfPath)) {
      throw new NotFoundException('PDF file not found');
    }

    return receipt.pdfPath;
  }

  private async _generateSequentialNumber(
    academicYearId: string,
    classCode: string,
  ): Promise<string> {
    // Count existing receipts for this academic year and class code
    const count = await this.receiptRepository
      .createQueryBuilder('receipt')
      .where('receipt.receiptNumber LIKE :pattern', {
        pattern: `FMS/%/${classCode}/%`,
      })
      .getCount();

    const sequentialNumber = (count + 1).toString().padStart(6, '0');
    return sequentialNumber;
  }

  private _extractClassCode(className: string): string {
    // Extract class code from class name (e.g., "10A" from "Class 10A")
    const match = className.match(/(\d+[A-Z]?)/);
    return match ? match[1] : className;
  }

  private async _generatePDF(
    receiptNumber: string,
    student: Student,
    payment: Payment,
    academicYear: string,
    classCode: string,
  ): Promise<string> {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'receipts');

    // Ensure directory exists
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const pdfFileName = `${receiptNumber.replace(/\//g, '_')}.pdf`;
    const pdfFilePath = path.join(uploadsDir, pdfFileName);

    // Create PDF document
    const doc = new PDFDocument({ size: 'A4', margin: 40 });
    const writeStream = fs.createWriteStream(pdfFilePath);
    doc.pipe(writeStream);

    // Header
    doc
      .fontSize(20)
      .font('Helvetica-Bold')
      .text('RECEIPT', { align: 'center' })
      .moveDown(0.5);

    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();

    // Receipt details
    doc.fontSize(10).font('Helvetica');
    doc
      .text(`Receipt Number: ${receiptNumber}`, { align: 'right' })
      .text(`Generated: ${new Date(payment.paymentDate).toLocaleDateString()}`, {
        align: 'right',
      })
      .moveDown(0.5);

    // Student Information
    doc.fontSize(12).font('Helvetica-Bold').text('Student Information', {
      underline: true,
    });
    doc.fontSize(10).font('Helvetica');
    doc
      .text(`Name: ${student.firstName} ${student.lastName}`)
      .text(`Student ID: ${student.studentId}`)
      .text(`Class: ${classCode}`)
      .text(`Academic Year: ${academicYear}`)
      .moveDown(0.5);

    // Payment Details
    doc.fontSize(12).font('Helvetica-Bold').text('Payment Details', {
      underline: true,
    });
    doc.fontSize(10).font('Helvetica');
    doc
      .text(
        `Amount Paid: ₹${parseFloat(payment.amountPaid.toString()).toFixed(2)}`,
      )
      .text(`Payment Mode: ${payment.paymentMode}`)
      .text(
        `Payment Date: ${new Date(payment.paymentDate).toLocaleDateString()}`,
      )
      .moveDown(0.5);

    // Total Amount
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
    doc.fontSize(12).font('Helvetica-Bold');
    doc.text(
      `Total Amount: ₹${parseFloat(payment.amountPaid.toString()).toFixed(2)}`,
      { align: 'right' },
    );
    doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();

    // Footer
    doc.moveDown(1);
    doc.fontSize(9).font('Helvetica').text(
      'This is a computer-generated receipt. No signature required.',
      {
        align: 'center',
      },
    );

    // Finalize PDF
    doc.end();

    return new Promise((resolve, reject) => {
      writeStream.on('finish', () => {
        resolve(pdfFilePath);
      });

      writeStream.on('error', (error) => {
        reject(error);
      });

      doc.on('error', (error) => {
        reject(error);
      });
    });
  }

  private formatReceiptResponse(receipt: Receipt): ReceiptResponseDto {
    const paymentInfo: PaymentInfoDto = {
      id: receipt.payment.id,
      amountPaid: parseFloat(receipt.payment.amountPaid.toString()).toFixed(2),
      paymentMode: receipt.payment.paymentMode,
      paymentDate: receipt.payment.paymentDate.toISOString(),
    };

    const studentInfo: StudentInfoDto = {
      id: receipt.student.id,
      studentId: receipt.student.studentId,
      firstName: receipt.student.firstName,
      lastName: receipt.student.lastName,
      dateOfBirth: receipt.student.dateOfBirth instanceof Date 
        ? receipt.student.dateOfBirth.toISOString() 
        : new Date(receipt.student.dateOfBirth).toISOString(),
      gender: receipt.student.gender,
      guardianName: receipt.student.guardianName,
      guardianPhone: receipt.student.guardianPhone,
      guardianEmail: receipt.student.guardianEmail,
      status: receipt.student.status,
    };

    return {
      id: receipt.id,
      receiptNumber: receipt.receiptNumber,
      payment: paymentInfo,
      student: studentInfo,
      totalAmount: parseFloat(receipt.totalAmount.toString()).toFixed(2),
      generatedAt: receipt.generatedAt.toISOString(),
      pdfPath: receipt.pdfPath,
    };
  }
}
