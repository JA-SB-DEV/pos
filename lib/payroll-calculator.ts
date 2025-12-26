// Colombian Payroll Calculator - 2024 Rates

export interface PayrollSettings {
  minimum_wage: number
  transport_allowance: number
  health_employee_rate: number
  pension_employee_rate: number
  health_employer_rate: number
  pension_employer_rate: number
  compensation_fund_rate: number
  icbf_rate: number
  sena_rate: number
  solidarity_fund_rate: number
  solidarity_fund_threshold: number
  uvt_value: number
}

export interface EmployeePayrollData {
  id: string
  salary: number
  transport_allowance: boolean
  arl_risk_level_rate: number
  worked_days?: number
  novelties?: any[]
  loans?: any[]
}

export interface PayrollResult {
  // Devengados
  base_salary: number
  transport_allowance: number
  overtime_pay: number
  surcharges: number
  commissions: number
  salary_bonuses: number
  non_salary_bonuses: number
  salary_viatics: number
  non_salary_viatics: number
  other_income: number
  
  // Totales devengados
  total_salary_income: number
  total_non_salary_income: number
  gross_salary: number
  
  // Deducciones empleado
  health_contribution: number
  pension_contribution: number
  solidarity_fund: number
  withholding_tax: number
  loans: number
  garnishments: number
  other_deductions: number
  total_deductions: number
  
  // Salario neto
  net_salary: number
  
  // Aportes patronales
  employer_health: number
  employer_pension: number
  employer_arl: number
  compensation_fund: number
  icbf: number
  sena: number
  total_employer_contributions: number
  
  // Provisiones
  severance: number
  severance_interest: number
  bonus: number
  vacation: number
  total_provisions: number
  
  // Costo total
  total_cost: number
}

export class ColombianPayrollCalculator {
  private settings: PayrollSettings

  constructor(settings: PayrollSettings) {
    this.settings = settings
  }

  calculatePayroll(employee: EmployeePayrollData): PayrollResult {
    // Initialize result
    const result: PayrollResult = {
      base_salary: 0,
      transport_allowance: 0,
      overtime_pay: 0,
      surcharges: 0,
      commissions: 0,
      salary_bonuses: 0,
      non_salary_bonuses: 0,
      salary_viatics: 0,
      non_salary_viatics: 0,
      other_income: 0,
      total_salary_income: 0,
      total_non_salary_income: 0,
      gross_salary: 0,
      health_contribution: 0,
      pension_contribution: 0,
      solidarity_fund: 0,
      withholding_tax: 0,
      loans: 0,
      garnishments: 0,
      other_deductions: 0,
      total_deductions: 0,
      net_salary: 0,
      employer_health: 0,
      employer_pension: 0,
      employer_arl: 0,
      compensation_fund: 0,
      icbf: 0,
      sena: 0,
      total_employer_contributions: 0,
      severance: 0,
      severance_interest: 0,
      bonus: 0,
      vacation: 0,
      total_provisions: 0,
      total_cost: 0,
    }

    // Calculate base salary (proportional to worked days if specified)
    const workedDays = employee.worked_days || 30
    result.base_salary = (employee.salary / 30) * workedDays

    // Transport allowance (only if salary <= 2 minimum wages)
    if (employee.transport_allowance && employee.salary <= this.settings.minimum_wage * 2) {
      result.transport_allowance = (this.settings.transport_allowance / 30) * workedDays
    }

    // Process novelties
    if (employee.novelties && employee.novelties.length > 0) {
      employee.novelties.forEach(novelty => {
        const value = novelty.total_value || 0

        // Categorize novelties
        if (novelty.novelty_type.includes('extra_hours')) {
          result.overtime_pay += value
        } else if (novelty.novelty_type.includes('surcharge')) {
          result.surcharges += value
        } else if (novelty.novelty_type === 'commission') {
          result.commissions += value
        } else if (novelty.novelty_type === 'salary_bonus') {
          result.salary_bonuses += value
        } else if (novelty.novelty_type === 'non_salary_bonus') {
          result.non_salary_bonuses += value
        } else if (novelty.novelty_type === 'salary_viatic') {
          result.salary_viatics += value
        } else if (novelty.novelty_type === 'non_salary_viatic') {
          result.non_salary_viatics += value
        } else {
          result.other_income += value
        }
      })
    }

    // Calculate totals
    result.total_salary_income = 
      result.base_salary +
      result.transport_allowance +
      result.overtime_pay +
      result.surcharges +
      result.commissions +
      result.salary_bonuses +
      result.salary_viatics

    result.total_non_salary_income =
      result.non_salary_bonuses +
      result.non_salary_viatics

    result.gross_salary = result.total_salary_income + result.total_non_salary_income

    // Base for social security (salary income without transport allowance)
    const social_security_base = result.total_salary_income - result.transport_allowance

    // Employee contributions
    result.health_contribution = social_security_base * this.settings.health_employee_rate
    result.pension_contribution = social_security_base * this.settings.pension_employee_rate

    // Solidarity fund (for salaries > 4 minimum wages)
    if (employee.salary > this.settings.solidarity_fund_threshold) {
      result.solidarity_fund = social_security_base * this.settings.solidarity_fund_rate
    }

    // Withholding tax (simplified - should use UVT tables)
    result.withholding_tax = this.calculateWithholdingTax(social_security_base)

    // Loans deductions
    if (employee.loans && employee.loans.length > 0) {
      result.loans = employee.loans.reduce((sum: number, loan: any) => sum + (loan.installment_amount || 0), 0)
    }

    // Total deductions
    result.total_deductions = 
      result.health_contribution +
      result.pension_contribution +
      result.solidarity_fund +
      result.withholding_tax +
      result.loans +
      result.garnishments +
      result.other_deductions

    // Net salary
    result.net_salary = result.gross_salary - result.total_deductions

    // Employer contributions
    result.employer_health = social_security_base * this.settings.health_employer_rate
    result.employer_pension = social_security_base * this.settings.pension_employer_rate
    result.employer_arl = social_security_base * employee.arl_risk_level_rate
    result.compensation_fund = social_security_base * this.settings.compensation_fund_rate
    
    // ICBF and SENA (only for companies with certain characteristics)
    // Simplified: apply if salary is below certain threshold
    if (employee.salary < this.settings.minimum_wage * 10) {
      result.icbf = social_security_base * this.settings.icbf_rate
      result.sena = social_security_base * this.settings.sena_rate
    }

    result.total_employer_contributions =
      result.employer_health +
      result.employer_pension +
      result.employer_arl +
      result.compensation_fund +
      result.icbf +
      result.sena

    // Provisions (monthly accrual)
    result.severance = (social_security_base * 30) / 360 // 1 month per year
    result.severance_interest = result.severance * 0.12 / 12 // 12% annual interest
    result.bonus = (social_security_base * 30) / 360 // 1 month per year
    result.vacation = (social_security_base * 15) / 360 // 15 days per year

    result.total_provisions =
      result.severance +
      result.severance_interest +
      result.bonus +
      result.vacation

    // Total cost
    result.total_cost = result.net_salary + result.total_employer_contributions + result.total_provisions

    return result
  }

  private calculateWithholdingTax(income: number): number {
    // Simplified withholding tax calculation
    // Real implementation should use UVT and tax tables
    
    const monthlyUVT = this.settings.uvt_value
    const incomeInUVT = income / monthlyUVT

    // Exempt up to 95 UVT
    if (incomeInUVT <= 95) {
      return 0
    }

    // Progressive rates (simplified)
    let tax = 0
    if (incomeInUVT > 95 && incomeInUVT <= 150) {
      tax = (income - 95 * monthlyUVT) * 0.19
    } else if (incomeInUVT > 150) {
      tax = (55 * monthlyUVT * 0.19) + ((income - 150 * monthlyUVT) * 0.28)
    }

    return Math.max(0, tax)
  }

  calculatePeriodPayroll(employees: EmployeePayrollData[]): PayrollResult {
    // Sum all employee payrolls
    const totalResult: PayrollResult = {
      base_salary: 0,
      transport_allowance: 0,
      overtime_pay: 0,
      surcharges: 0,
      commissions: 0,
      salary_bonuses: 0,
      non_salary_bonuses: 0,
      salary_viatics: 0,
      non_salary_viatics: 0,
      other_income: 0,
      total_salary_income: 0,
      total_non_salary_income: 0,
      gross_salary: 0,
      health_contribution: 0,
      pension_contribution: 0,
      solidarity_fund: 0,
      withholding_tax: 0,
      loans: 0,
      garnishments: 0,
      other_deductions: 0,
      total_deductions: 0,
      net_salary: 0,
      employer_health: 0,
      employer_pension: 0,
      employer_arl: 0,
      compensation_fund: 0,
      icbf: 0,
      sena: 0,
      total_employer_contributions: 0,
      severance: 0,
      severance_interest: 0,
      bonus: 0,
      vacation: 0,
      total_provisions: 0,
      total_cost: 0,
    }

    employees.forEach(employee => {
      const employeeResult = this.calculatePayroll(employee)
      
      // Sum all fields
      Object.keys(totalResult).forEach(key => {
        totalResult[key as keyof PayrollResult] += employeeResult[key as keyof PayrollResult]
      })
    })

    return totalResult
  }
}
