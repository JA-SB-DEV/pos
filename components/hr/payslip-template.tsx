"use client"

import { useCurrencyFormat } from "@/hooks/use-currency-format"

interface PayslipTemplateProps {
  payroll: any
  employee: any
  period: any
  loans?: any[]
  novelties?: any[]
}

export function PayslipTemplate({ payroll, employee, period, loans = [], novelties = [] }: PayslipTemplateProps) {
  const { formatAmount } = useCurrencyFormat()

  return (
    <div className="bg-white text-black p-8 max-w-4xl mx-auto" id="payslip-print">
      {/* Header */}
      <div className="border-b-2 border-black pb-4 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">KYROS ERP</h1>
            <p className="text-sm">NIT: XXX.XXX.XXX-X</p>
            <p className="text-sm">Dirección: Calle XX #XX-XX</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold">DESPRENDIBLE DE PAGO</h2>
            <p className="text-sm">No. {payroll?.payroll_number}</p>
            <p className="text-sm">Período: {period?.period_name}</p>
            <p className="text-sm">
              {new Date(period?.start_date).toLocaleDateString("es-CO")} -{" "}
              {new Date(period?.end_date).toLocaleDateString("es-CO")}
            </p>
          </div>
        </div>
      </div>

      {/* Employee Info */}
      <div className="grid grid-cols-2 gap-4 mb-6 bg-gray-100 p-4 rounded">
        <div>
          <p className="text-sm"><strong>Empleado:</strong> {employee?.first_name} {employee?.last_name}</p>
          <p className="text-sm"><strong>Código:</strong> {employee?.employee_code}</p>
          <p className="text-sm"><strong>Cédula:</strong> {employee?.tax_id}</p>
          <p className="text-sm"><strong>Cargo:</strong> {employee?.position}</p>
        </div>
        <div>
          <p className="text-sm"><strong>Área:</strong> {employee?.department}</p>
          <p className="text-sm"><strong>Fecha Ingreso:</strong> {new Date(employee?.hire_date).toLocaleDateString("es-CO")}</p>
          <p className="text-sm"><strong>Tipo Contrato:</strong> {employee?.contract_type === 'fixed' ? 'Fijo' : employee?.contract_type === 'indefinite' ? 'Indefinido' : 'Obra/Labor'}</p>
          <p className="text-sm"><strong>Salario Base:</strong> {formatAmount(employee?.salary)}</p>
        </div>
      </div>

      {/* Devengados Detallados */}
      <div className="mb-6">
        <h3 className="text-lg font-bold bg-cyan-600 text-white p-2 mb-3">DEVENGADOS</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="text-left py-2 px-2">Concepto</th>
              <th className="text-right py-2 px-2">Cantidad</th>
              <th className="text-right py-2 px-2">Valor</th>
            </tr>
          </thead>
          <tbody>
            {/* Salario Base */}
            <tr className="border-b">
              <td className="py-2 px-2">Salario Base</td>
              <td className="text-right">30 días</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
            </tr>
            
            {/* Auxilio de Transporte */}
            {(payroll?.transport_allowance || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Auxilio de Transporte</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.transport_allowance || 0)}</td>
              </tr>
            )}
            
            {/* Horas Extras */}
            {(payroll?.overtime_pay || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Horas Extras</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.overtime_pay || 0)}</td>
              </tr>
            )}
            
            {/* Recargos */}
            {(payroll?.surcharges || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Recargos Nocturnos/Dominicales</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.surcharges || 0)}</td>
              </tr>
            )}
            
            {/* Comisiones */}
            {(payroll?.commissions || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Comisiones</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.commissions || 0)}</td>
              </tr>
            )}
            
            {/* Bonificaciones Salariales */}
            {(payroll?.salary_bonuses || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Bonificaciones Salariales</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.salary_bonuses || 0)}</td>
              </tr>
            )}
            
            {/* Bonificaciones No Salariales */}
            {(payroll?.non_salary_bonuses || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Bonificaciones No Salariales</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.non_salary_bonuses || 0)}</td>
              </tr>
            )}
            
            {/* Viáticos Salariales */}
            {(payroll?.salary_viatics || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Viáticos Salariales</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.salary_viatics || 0)}</td>
              </tr>
            )}
            
            {/* Viáticos No Salariales */}
            {(payroll?.non_salary_viatics || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Viáticos No Salariales</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.non_salary_viatics || 0)}</td>
              </tr>
            )}
            
            {/* Otros Ingresos */}
            {(payroll?.other_income || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Otros Ingresos</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.other_income || 0)}</td>
              </tr>
            )}
            
            <tr className="font-bold bg-cyan-100">
              <td className="py-2 px-2" colSpan={2}>TOTAL DEVENGADO</td>
              <td className="text-right">{formatAmount(payroll?.gross_salary || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Deducciones Detalladas */}
      <div className="mb-6">
        <h3 className="text-lg font-bold bg-red-600 text-white p-2 mb-3">DEDUCCIONES</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="text-left py-2 px-2">Concepto</th>
              <th className="text-right py-2 px-2">Base</th>
              <th className="text-right py-2 px-2">%</th>
              <th className="text-right py-2 px-2">Valor</th>
            </tr>
          </thead>
          <tbody>
            {/* Salud */}
            <tr className="border-b">
              <td className="py-2 px-2">Salud - {employee?.eps_name || 'EPS'}</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">4%</td>
              <td className="text-right">{formatAmount(payroll?.health_contribution || 0)}</td>
            </tr>
            
            {/* Pensión */}
            <tr className="border-b">
              <td className="py-2 px-2">Pensión - {employee?.afp_name || 'AFP'}</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">4%</td>
              <td className="text-right">{formatAmount(payroll?.pension_contribution || 0)}</td>
            </tr>
            
            {/* Fondo Solidaridad */}
            {(payroll?.solidarity_fund || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Fondo de Solidaridad Pensional</td>
                <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
                <td className="text-right">1-2%</td>
                <td className="text-right">{formatAmount(payroll?.solidarity_fund || 0)}</td>
              </tr>
            )}
            
            {/* Retención en la Fuente */}
            {(payroll?.withholding_tax || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Retención en la Fuente</td>
                <td className="text-right">-</td>
                <td className="text-right">-</td>
                <td className="text-right">{formatAmount(payroll?.withholding_tax || 0)}</td>
              </tr>
            )}
            
            {/* Préstamos */}
            {loans.length > 0 && loans.map((loan: any) => (
              <tr key={loan.id} className="border-b">
                <td className="py-2 px-2">Préstamo - {loan.loan_number}</td>
                <td className="text-right" colSpan={2}>Cuota {loan.installment_number}/{loan.total_installments}</td>
                <td className="text-right">{formatAmount(loan.installment_amount)}</td>
              </tr>
            ))}
            
            {/* Embargos */}
            {(payroll?.garnishments || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Embargos Judiciales</td>
                <td className="text-right" colSpan={2}>-</td>
                <td className="text-right">{formatAmount(payroll?.garnishments || 0)}</td>
              </tr>
            )}
            
            {/* Otras Deducciones */}
            {(payroll?.other_deductions || 0) > 0 && (
              <tr className="border-b">
                <td className="py-2 px-2">Otras Deducciones</td>
                <td className="text-right" colSpan={2}>-</td>
                <td className="text-right">{formatAmount(payroll?.other_deductions || 0)}</td>
              </tr>
            )}
            
            <tr className="font-bold bg-red-100">
              <td className="py-2 px-2" colSpan={3}>TOTAL DEDUCCIONES</td>
              <td className="text-right">{formatAmount(payroll?.total_deductions || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Prestaciones Sociales y Aportes Patronales */}
      <div className="mb-6">
        <h3 className="text-lg font-bold bg-green-600 text-white p-2 mb-3">PRESTACIONES SOCIALES Y PROVISIONES</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="text-left py-2 px-2">Concepto</th>
              <th className="text-right py-2 px-2">Base</th>
              <th className="text-right py-2 px-2">%</th>
              <th className="text-right py-2 px-2">Valor Mes</th>
            </tr>
          </thead>
          <tbody>
            {/* Cesantías */}
            <tr className="border-b">
              <td className="py-2 px-2">Cesantías</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">8.33%</td>
              <td className="text-right">{formatAmount(payroll?.severance || 0)}</td>
            </tr>
            
            {/* Intereses Cesantías */}
            <tr className="border-b">
              <td className="py-2 px-2">Intereses sobre Cesantías</td>
              <td className="text-right">{formatAmount(payroll?.severance || 0)}</td>
              <td className="text-right">12%</td>
              <td className="text-right">{formatAmount(payroll?.severance_interest || 0)}</td>
            </tr>
            
            {/* Prima */}
            <tr className="border-b">
              <td className="py-2 px-2">Prima de Servicios</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">8.33%</td>
              <td className="text-right">{formatAmount(payroll?.bonus || 0)}</td>
            </tr>
            
            {/* Vacaciones */}
            <tr className="border-b">
              <td className="py-2 px-2">Vacaciones</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">4.17%</td>
              <td className="text-right">{formatAmount(payroll?.vacation || 0)}</td>
            </tr>
            
            <tr className="font-bold bg-green-100">
              <td className="py-2 px-2" colSpan={3}>TOTAL PROVISIONES</td>
              <td className="text-right">{formatAmount(payroll?.total_provisions || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Aportes Patronales */}
      <div className="mb-6">
        <h3 className="text-lg font-bold bg-blue-600 text-white p-2 mb-3">APORTES PATRONALES (A CARGO DEL EMPLEADOR)</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-200">
              <th className="text-left py-2 px-2">Concepto</th>
              <th className="text-right py-2 px-2">Base</th>
              <th className="text-right py-2 px-2">%</th>
              <th className="text-right py-2 px-2">Valor</th>
            </tr>
          </thead>
          <tbody>
            {/* Salud Patronal */}
            <tr className="border-b">
              <td className="py-2 px-2">Salud (Empleador)</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">8.5%</td>
              <td className="text-right">{formatAmount(payroll?.employer_health || 0)}</td>
            </tr>
            
            {/* Pensión Patronal */}
            <tr className="border-b">
              <td className="py-2 px-2">Pensión (Empleador)</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">12%</td>
              <td className="text-right">{formatAmount(payroll?.employer_pension || 0)}</td>
            </tr>
            
            {/* ARL */}
            <tr className="border-b">
              <td className="py-2 px-2">ARL - Riesgo {employee?.arl_risk_level || 'I'}</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">0.522%</td>
              <td className="text-right">{formatAmount(payroll?.employer_arl || 0)}</td>
            </tr>
            
            {/* Caja Compensación */}
            <tr className="border-b">
              <td className="py-2 px-2">Caja de Compensación</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">4%</td>
              <td className="text-right">{formatAmount(payroll?.compensation_fund || 0)}</td>
            </tr>
            
            {/* ICBF */}
            <tr className="border-b">
              <td className="py-2 px-2">ICBF</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">3%</td>
              <td className="text-right">{formatAmount(payroll?.icbf || 0)}</td>
            </tr>
            
            {/* SENA */}
            <tr className="border-b">
              <td className="py-2 px-2">SENA</td>
              <td className="text-right">{formatAmount(payroll?.base_salary || 0)}</td>
              <td className="text-right">2%</td>
              <td className="text-right">{formatAmount(payroll?.sena || 0)}</td>
            </tr>
            
            <tr className="font-bold bg-blue-100">
              <td className="py-2 px-2" colSpan={3}>TOTAL APORTES PATRONALES</td>
              <td className="text-right">{formatAmount(payroll?.total_employer_contributions || 0)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Resumen Final */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="border-2 border-gray-300 p-4 rounded">
          <h4 className="font-bold mb-2">RESUMEN</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Total Devengado:</span>
              <span className="font-semibold">{formatAmount(payroll?.gross_salary || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Total Deducciones:</span>
              <span className="font-semibold text-red-600">-{formatAmount(payroll?.total_deductions || 0)}</span>
            </div>
            <div className="flex justify-between border-t-2 pt-1">
              <span className="font-bold">Neto a Pagar:</span>
              <span className="font-bold text-lg">{formatAmount(payroll?.net_salary || 0)}</span>
            </div>
          </div>
        </div>
        
        <div className="border-2 border-gray-300 p-4 rounded">
          <h4 className="font-bold mb-2">COSTO TOTAL EMPRESA</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Salario Neto:</span>
              <span>{formatAmount(payroll?.net_salary || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Aportes Patronales:</span>
              <span>{formatAmount(payroll?.total_employer_contributions || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Provisiones:</span>
              <span>{formatAmount(payroll?.total_provisions || 0)}</span>
            </div>
            <div className="flex justify-between border-t-2 pt-1">
              <span className="font-bold">Costo Total:</span>
              <span className="font-bold text-lg">{formatAmount(payroll?.total_cost || 0)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Net Pay Highlight */}
      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white p-6 rounded-lg shadow-lg mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold">NETO A PAGAR</h3>
            <p className="text-sm opacity-90">Transferir a cuenta {employee?.bank_account || 'XXX-XXXXX-XX'}</p>
            <p className="text-xs opacity-75 mt-1">Fecha de pago: {new Date(payroll?.payment_date || period?.payment_date).toLocaleDateString("es-CO")}</p>
          </div>
          <p className="text-4xl font-bold">{formatAmount(payroll?.net_salary || 0)}</p>
        </div>
      </div>

      {/* Payment Method */}
      <div className="bg-gray-100 p-4 rounded mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Método de Pago:</strong> {payroll?.payment_method === 'bank_transfer' ? 'Transferencia Bancaria' : payroll?.payment_method === 'check' ? 'Cheque' : 'Efectivo'}</p>
          </div>
          <div>
            <p><strong>Estado:</strong> {payroll?.status === 'paid' ? 'Pagado' : payroll?.status === 'approved' ? 'Aprobado' : 'Pendiente'}</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 pt-4 border-t-2 border-gray-300">
        <div className="grid grid-cols-2 gap-8 mb-6">
          <div className="text-center">
            <div className="border-t-2 border-black pt-2 mt-16">
              <p className="text-sm font-semibold">Firma del Empleado</p>
              <p className="text-xs">{employee?.first_name} {employee?.last_name}</p>
              <p className="text-xs">C.C. {employee?.tax_id}</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t-2 border-black pt-2 mt-16">
              <p className="text-sm font-semibold">Firma del Empleador</p>
              <p className="text-xs">KYROS ERP SAS</p>
              <p className="text-xs">NIT XXX.XXX.XXX-X</p>
            </div>
          </div>
        </div>
        
        <div className="text-center text-xs text-gray-600 space-y-1">
          <p className="font-semibold">Este documento es un desprendible de pago y certifica el pago de salario para el período indicado.</p>
          <p>Incluye devengados, deducciones, prestaciones sociales y aportes según la legislación laboral colombiana vigente.</p>
          <p className="mt-2">Fecha de emisión: {new Date().toLocaleDateString("es-CO")} | Documento generado por Kyros ERP</p>
        </div>
      </div>
    </div>
  )
}
