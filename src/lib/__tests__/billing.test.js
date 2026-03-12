import { describe, it, expect, vi } from 'vitest'
import {
  calcElectricCost,
  calcWaterCost,
  calcTotalBill,
  formatPeso,
  buildBillMessage,
  buildReceipt,
} from '../billing'

describe('calcElectricCost', () => {
  it('calculates usage × rate', () => {
    expect(calcElectricCost(150, 100, 12)).toBe(600)
  })

  it('returns 0 when current equals previous', () => {
    expect(calcElectricCost(100, 100, 12)).toBe(0)
  })

  it('returns 0 when current is less than previous', () => {
    expect(calcElectricCost(90, 100, 12)).toBe(0)
  })
})

describe('calcWaterCost', () => {
  it('calculates usage × rate', () => {
    expect(calcWaterCost(30, 20, 35)).toBe(350)
  })

  it('returns 0 for zero usage', () => {
    expect(calcWaterCost(20, 20, 35)).toBe(0)
  })

  it('returns 0 for negative usage', () => {
    expect(calcWaterCost(15, 20, 35)).toBe(0)
  })
})

describe('calcTotalBill', () => {
  it('sums rent + electric + water', () => {
    expect(calcTotalBill(5000, 600, 350)).toBe(5950)
  })

  it('handles zero utilities', () => {
    expect(calcTotalBill(5000, 0, 0)).toBe(5000)
  })
})

describe('formatPeso', () => {
  it('formats a number with peso sign and 2 decimals', () => {
    expect(formatPeso(5000)).toBe('₱5,000.00')
  })

  it('handles zero', () => {
    expect(formatPeso(0)).toBe('₱0.00')
  })

  it('handles null/undefined', () => {
    expect(formatPeso(null)).toBe('₱0.00')
    expect(formatPeso(undefined)).toBe('₱0.00')
  })

  it('formats decimal amounts', () => {
    expect(formatPeso(1234.5)).toBe('₱1,234.50')
  })
})

describe('buildBillMessage', () => {
  const base = {
    tenantName: 'Juan',
    month: 'March 2026',
    baseRent: 5000,
    electricCost: 600,
    waterCost: 350,
    totalBill: 5950,
  }

  it('builds a message without GCash', () => {
    const msg = buildBillMessage(base)
    expect(msg).toContain('Hi Juan!')
    expect(msg).toContain('March 2026')
    expect(msg).toContain('₱5,000.00')
    expect(msg).toContain('₱5,950.00')
    expect(msg).not.toContain('GCash')
  })

  it('includes GCash number when provided', () => {
    const msg = buildBillMessage({ ...base, gcashNumber: '09171234567' })
    expect(msg).toContain('GCash: 09171234567')
  })
})

describe('buildReceipt', () => {
  const data = {
    unitName: 'Unit 1A',
    tenantName: 'Juan',
    month: 'March 2026',
    baseRent: 5000,
    electricCost: 600,
    waterCost: 350,
    totalBill: 5950,
    prevElectric: 100,
    currElectric: 150,
    prevWater: 20,
    currWater: 30,
    electricRate: 12,
    waterRate: 35,
    isPaid: false,
    paidAt: null,
  }

  it('includes unit and tenant info', () => {
    const receipt = buildReceipt(data)
    expect(receipt).toContain('Unit: Unit 1A')
    expect(receipt).toContain('Tenant: Juan')
  })

  it('shows electricity usage breakdown', () => {
    const receipt = buildReceipt(data)
    expect(receipt).toContain('50 kWh')
    expect(receipt).toContain('₱12.00/kWh')
  })

  it('shows water usage breakdown', () => {
    const receipt = buildReceipt(data)
    expect(receipt).toContain('10 cbm')
    expect(receipt).toContain('₱35.00/cbm')
  })

  it('shows UNPAID status', () => {
    const receipt = buildReceipt(data)
    expect(receipt).toContain('UNPAID')
  })

  it('shows PAID status with date', () => {
    const receipt = buildReceipt({ ...data, isPaid: true, paidAt: '2026-03-10T00:00:00Z' })
    expect(receipt).toContain('PAID')
  })

  it('includes GCash when provided', () => {
    const receipt = buildReceipt({ ...data, gcashNumber: '09171234567' })
    expect(receipt).toContain('GCash: 09171234567')
  })

  it('omits GCash when not provided', () => {
    const receipt = buildReceipt(data)
    expect(receipt).not.toContain('GCash')
  })
})
