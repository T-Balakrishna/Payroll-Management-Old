// defineAssociations.js
const defineAssociations = (models) => {
  const { 
    Attendance, 
    BiometricDevice, 
    Bus, 
    Caste, 
    Company, 
    Department, 
    Designation, 
    Employee, 
    EmployeeGrade, 
    EmployeeSalaryMaster,
    EmployeeSalaryComponent,
    EmployeeType, 
    Formula,
    Holiday, 
    HolidayPlan, 
    Leave, 
    LeaveAllocation, 
    LeavePolicy, 
    LeaveRequest, 
    LeaveType, 
    Permission,
    Punch, 
    Religion, 
    ResetToken,
    SalaryComponent,
    SalaryGeneration,
    SalaryGenerationDetail,
    Shift,
    // ShiftType,
    User,
  } = models;

  /** ================= BELONGS TO (Many → One) ================= **/

  // Employee core associations
  Employee.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  Employee.belongsTo(Department, { foreignKey: 'departmentId', targetKey: 'departmentId', as: 'department' });
  Employee.belongsTo(Designation, { foreignKey: 'designationId', targetKey: 'designationId', as: 'designation' });
  Employee.belongsTo(EmployeeType, { foreignKey: 'employeeTypeId', targetKey: 'employeeTypeId', as: 'employeeType' });
  Employee.belongsTo(EmployeeGrade, { foreignKey: 'employeeGradeId', targetKey: 'employeeGradeId', as: 'grade' });
  // Employee.belongsTo(ShiftType, { foreignKey: 'shiftTypeId', targetKey: 'shiftTypeId', as: 'shiftType' });
  Employee.belongsTo(Bus, { foreignKey: 'busId', targetKey: 'busId', as: 'bus' });
  Employee.belongsTo(Employee, { foreignKey: 'reportingManagerId', targetKey: 'employeeId', as: 'manager' });

  // Attendance
  Attendance.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  Attendance.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  // Attendance.belongsTo(ShiftType, { foreignKey: 'shiftTypeId', targetKey: 'shiftTypeId', as: 'shiftType' });
  // Attendance.belongsTo(ShiftAssignment, { foreignKey: 'shiftAssignmentId', targetKey: 'shiftAssignmentId', as: 'shiftAssignment' });
  Attendance.belongsTo(User, { foreignKey: 'approvedBy', targetKey: 'userId', as: 'approver' });

  // BiometricDevice
  BiometricDevice.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  BiometricDevice.belongsTo(User, { foreignKey: 'createdBy', targetKey: 'userNumber', as: 'creator' });
  BiometricDevice.belongsTo(User, { foreignKey: 'updatedBy', targetKey: 'userNumber', as: 'updater' });

  // Bus
  Bus.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  Bus.belongsTo(User, { foreignKey: 'createdBy', targetKey: 'userNumber', as: 'creator' });
  Bus.belongsTo(User, { foreignKey: 'updatedBy', targetKey: 'userNumber', as: 'updater' });

  // Company
  Company.belongsTo(User, { foreignKey: 'createdBy', targetKey: 'userNumber', as: 'creator' });
  Company.belongsTo(User, { foreignKey: 'updatedBy', targetKey: 'userNumber', as: 'updater' });

  // Department
  Department.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  Department.belongsTo(User, { foreignKey: 'createdBy', targetKey: 'userNumber', as: 'creator' });
  Department.belongsTo(User, { foreignKey: 'updatedBy', targetKey: 'userNumber', as: 'updater' });

  // Designation
  Designation.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  Designation.belongsTo(User, { foreignKey: 'createdBy', targetKey: 'userNumber', as: 'creator' });
  Designation.belongsTo(User, { foreignKey: 'updatedBy', targetKey: 'userNumber', as: 'updater' });

  // EmployeeSalaryMaster
  // EmployeeSalaryMaster.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  // EmployeeSalaryMaster.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });

  // Formula
  Formula.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  Formula.belongsTo(SalaryComponent, { foreignKey: 'salaryComponentId', targetKey: 'salaryComponentId', as: 'salaryComponent' });

  // Holiday
  Holiday.belongsTo(HolidayPlan, { foreignKey: 'holidayPlanId', targetKey: 'holidayPlanId', as: 'holidayPlan' });
  Holiday.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });

  // LeaveAllocation
  LeaveAllocation.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  LeaveAllocation.belongsTo(LeaveType, { foreignKey: 'leaveTypeId', targetKey: 'leaveTypeId', as: 'leaveType' });
  LeaveAllocation.belongsTo(LeavePolicy, { foreignKey: 'leavePolicyId', targetKey: 'leavePolicyId', as: 'leavePolicy' });
 
  // LeavePolicy
  LeavePolicy.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  LeavePolicy.belongsTo(EmployeeType, { foreignKey: 'employmentTypeId', targetKey: 'employeeTypeId', as: 'employmentType' });

  // LeaveRequest
  // LeaveRequest.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  // LeaveRequest.belongsTo(LeaveType, { foreignKey: 'leaveTypeId', targetKey: 'leaveTypeId', as: 'leaveType' });
  // LeaveRequest.belongsTo(LeaveAllocation, { foreignKey: 'leaveAllocationId', targetKey: 'leaveAllocationId', as: 'allocation' });
  // LeaveRequest.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });

  // Punch (BiometricPunch)
  Punch.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  Punch.belongsTo(BiometricDevice, { foreignKey: 'biometricDeviceId', targetKey: 'deviceId', as: 'device' });
  Punch.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });

  // SalaryComponent
  SalaryComponent.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });

  // SalaryGeneration
  SalaryGeneration.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });
  // SalaryGeneration.belongsTo(EmployeeSalaryMaster, { foreignKey: 'employeeSalaryMasterId', targetKey: 'employeeSalaryMasterId', as: 'salaryMaster' });
  SalaryGeneration.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  SalaryGeneration.belongsTo(User, { foreignKey: 'generatedBy', targetKey: 'userId', as: 'generator' });
  SalaryGeneration.belongsTo(User, { foreignKey: 'approvedBy', targetKey: 'userId', as: 'approver' });
  SalaryGeneration.belongsTo(User, { foreignKey: 'paidBy', targetKey: 'userId', as: 'payer' });

  // SalaryGenerationDetail
  // SalaryGenerationDetail.belongsTo(SalaryGeneration, { foreignKey: 'salaryGenerationId', targetKey: 'salaryGenerationId', as: 'salaryGeneration' });
  // SalaryGenerationDetail.belongsTo(SalaryComponent, { foreignKey: 'componentId', targetKey: 'salaryComponentId', as: 'component' });

  // User
  User.belongsTo(Company, { foreignKey: 'companyId', targetKey: 'companyId', as: 'company' });
  User.belongsTo(Department, { foreignKey: 'departmentId', targetKey: 'departmentId', as: 'department' });
  User.belongsTo(Employee, { foreignKey: 'employeeId', targetKey: 'employeeId', as: 'employee' });

  // ResetToken
  ResetToken.belongsTo(User, { foreignKey: 'userId', targetKey: 'userId', as: 'user' }); 

  /** ================= HAS MANY (One → Many) ================= **/ 

  Company.hasMany(Employee, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'employees' });
  Company.hasMany(Department, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'departments' });
  Company.hasMany(Designation, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'designations' });
  Company.hasMany(EmployeeType, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'employeeTypes' });
  Company.hasMany(EmployeeGrade, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'employeeGrades' });
  Company.hasMany(BiometricDevice, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'biometricDevices' });
  Company.hasMany(Bus, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'buses' });
  Company.hasMany(Attendance, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'attendances' });
  Company.hasMany(Punch, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'punches' });
  Company.hasMany(Formula, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'formulas' });
  Company.hasMany(SalaryComponent, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'salaryComponents' });
  Company.hasMany(LeavePolicy, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'leavePolicies' });
  Company.hasMany(User, { foreignKey: 'companyId', sourceKey: 'companyId', as: 'users' });

  Department.hasMany(Employee, { foreignKey: 'departmentId', sourceKey: 'departmentId', as: 'employees' });

  Designation.hasMany(Employee, { foreignKey: 'designationId', sourceKey: 'designationId', as: 'employees' });

  EmployeeType.hasMany(Employee, { foreignKey: 'employeeTypeId', sourceKey: 'employeeTypeId', as: 'employees' });

  EmployeeGrade.hasMany(Employee, { foreignKey: 'employeeGradeId', sourceKey: 'employeeGradeId', as: 'employees' });

  Bus.hasMany(Employee, { foreignKey: 'busId', sourceKey: 'busId', as: 'employees' });

  Employee.hasMany(Employee, { foreignKey: 'reportingManagerId', sourceKey: 'employeeId', as: 'subordinates' });
  Employee.hasMany(Attendance, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'attendances' });
  Employee.hasMany(LeaveAllocation, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'leaveAllocations' });
  // Employee.hasMany(LeaveRequest, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'leaveRequests' });
  Employee.hasMany(Punch, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'punches' });
  Employee.hasMany(SalaryGeneration, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'salaryGenerations' });
  Employee.hasMany(Permission, { foreignKey: 'employeeId', sourceKey: 'employeeId', as: 'permissions' });

  SalaryComponent.hasMany(Formula, { foreignKey: 'targetComponentId', sourceKey: 'salaryComponentId', as: 'formulas' });
  // SalaryComponent.hasMany(EmployeeSalaryComponent, { foreignKey: 'componentId', sourceKey: 'salaryComponentId', as: 'employeeComponents' });

  HolidayPlan.hasMany(Holiday, { foreignKey: 'holidayPlanId', sourceKey: 'holidayPlanId', as: 'holidays' });

  LeaveType.hasMany(LeaveAllocation, { foreignKey: 'leaveTypeId', sourceKey: 'leaveTypeId', as: 'allocations' });
  // LeaveType.hasMany(LeaveRequest, { foreignKey: 'leaveTypeId', sourceKey: 'leaveTypeId', as: 'requests' });

  // SalaryGeneration.hasMany(SalaryGenerationDetail, { foreignKey: 'salaryGenerationId', sourceKey: 'salaryGenerationId', as: 'details' });

  /** ================= Many-to-Many (if any) ================= **/
  // Add here if you have junction tables (e.g. Employee ↔ Permission, etc.)

  console.log('All associations have been successfully defined');
};

module.exports = defineAssociations;