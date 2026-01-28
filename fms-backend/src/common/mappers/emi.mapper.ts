import { EMISchedule } from '../../fees/emi/emi-schedule.entity';

export class EMIMapper {
  static mapScheduleToDto(schedule: EMISchedule) {
    return {
      id: schedule.id,
      student: {
        id: schedule.student.id,
        studentId: schedule.student.studentId,
        firstName: schedule.student.firstName,
        lastName: schedule.student.lastName,
      },
      class: {
        id: schedule.class.id,
        name: schedule.class.name,
      },
      academicYear: {
        id: schedule.academicYear.id,
        name: schedule.academicYear.name,
        startDate: schedule.academicYear.startDate,
        endDate: schedule.academicYear.endDate,
      },
      feeStructure: {
        id: schedule.feeStructure.id,
        name: schedule.feeStructure.name,
        totalFee: schedule.feeStructure.totalFee,
      },
      installmentNumber: schedule.installmentNumber,
      installmentAmount: Number(schedule.installmentAmount).toFixed(2),
      dueDate: new Date(schedule.dueDate).toISOString().split('T')[0],
      paidAmount: Number(schedule.paidAmount).toFixed(2),
      status: schedule.status,
      createdAt: schedule.createdAt,
      updatedAt: schedule.updatedAt,
    };
  }
}
