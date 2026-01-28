export const RESPONSE_MESSAGES = {
  CREATE_SUCCESS: (entity: string) => `${entity} created successfully`,
  UPDATE_SUCCESS: (entity: string) => `${entity} updated successfully`,
  DELETE_SUCCESS: (entity: string) => `${entity} deleted successfully`,
  RETRIEVE_SUCCESS: (entity: string) => `${entity} retrieved successfully`,
  RETRIEVE_ALL_SUCCESS: (entity: string) => `${entity} retrieved successfully`,
  TOGGLE_ACTIVE_SUCCESS: (entity: string, isActive: boolean) => 
    `${entity} ${isActive ? 'activated' : 'deactivated'} successfully`,
  TOGGLE_LOCK_SUCCESS: (entity: string, isLocked: boolean) => 
    `${entity} ${isLocked ? 'locked' : 'unlocked'} successfully`,
  PAYMENT_UPDATE_SUCCESS: 'Payment status updated successfully',
  FEE_APPLIED_SUCCESS: (feeType: string) => `${feeType} fee applied successfully`,
  CALCULATION_SUCCESS: (calculation: string) => `${calculation} calculated successfully`,
  STATUS_CHECK_SUCCESS: (status: string) => `${status} status checked successfully`,
  GENERATE_SUCCESS: (item: string) => `${item} generated successfully`,
  MARK_PAID_SUCCESS: (item: string) => `${item} marked as paid successfully`,
} as const;
