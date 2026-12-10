import './grade-display.css'

export const tenantGradeLabels = {
  A: 'A · Rutin',
  B: 'B · Perlu dicek',
  C: 'C · Cek lebih dulu',
}

export type TenantGrade = keyof typeof tenantGradeLabels

export function isTenantGrade(value: unknown): value is TenantGrade {
  return typeof value === 'string' && Object.hasOwn(tenantGradeLabels, value)
}
