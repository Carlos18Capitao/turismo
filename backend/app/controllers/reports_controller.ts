import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'
import { DateTime } from 'luxon'

type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom'

function parseDate(input: unknown): DateTime | null {
  if (!input) return null
  const s = String(input)
  const dt = DateTime.fromISO(s, { zone: 'utc' })
  return dt.isValid ? dt.startOf('day') : null
}

function getRange(ctx: HttpContext) {
  const from = parseDate(ctx.request.input('from') ?? ctx.request.input('startDate'))
  const to = parseDate(ctx.request.input('to') ?? ctx.request.input('endDate'))
  const period = String(ctx.request.input('period') ?? 'monthly') as ReportPeriod
  return { from, to, period }
}

function applyRange(q: any, from: DateTime | null, to: DateTime | null, column = 'created_at') {
  if (from) q.where(column, '>=', from.toSQL()!)
  if (to) q.where(column, '<', to.plus({ days: 1 }).toSQL()!)
  return q
}

function periodToRange(period: ReportPeriod) {
  const now = DateTime.utc().startOf('day')
  switch (period) {
    case 'daily':
      return { from: now.minus({ days: 1 }), to: now }
    case 'weekly':
      return { from: now.minus({ days: 7 }), to: now }
    case 'monthly':
      return { from: now.minus({ months: 1 }), to: now }
    case 'quarterly':
      return { from: now.minus({ months: 3 }), to: now }
    case 'yearly':
      return { from: now.minus({ years: 1 }), to: now }
    default:
      return { from: null, to: null }
  }
}

function normalizeRange(input: {
  from: DateTime | null
  to: DateTime | null
  period: ReportPeriod
}) {
  if (input.from || input.to) return { ...input, from: input.from, to: input.to }
  if (input.period === 'custom') return input
  const derived = periodToRange(input.period)
  return { ...input, from: derived.from, to: derived.to }
}

function trend(current: number, previous: number): 'up' | 'down' | 'stable' {
  if (current === previous) return 'stable'
  return current > previous ? 'up' : 'down'
}

function changePercentage(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

function bucketExpression(period: ReportPeriod) {
  // Postgres date_trunc buckets
  switch (period) {
    case 'daily':
      return `date_trunc('day', created_at)`
    case 'weekly':
      return `date_trunc('week', created_at)`
    case 'quarterly':
      return `date_trunc('quarter', created_at)`
    case 'yearly':
      return `date_trunc('year', created_at)`
    case 'monthly':
    default:
      return `date_trunc('month', created_at)`
  }
}

function bucketLabel(period: ReportPeriod, iso: string) {
  const dt = DateTime.fromISO(iso, { zone: 'utc' })
  if (!dt.isValid) return iso

  switch (period) {
    case 'daily':
      return dt.setLocale('pt').toFormat('dd LLL')
    case 'weekly':
      return `Sem ${dt.setLocale('pt').toFormat('dd LLL')}`
    case 'quarterly':
      return `T${dt.quarter} ${dt.year}`
    case 'yearly':
      return String(dt.year)
    case 'monthly':
    default:
      // include year if necessary
      return dt.setLocale('pt').toFormat('LLL yy')
  }
}

export default class ReportsController {
  private async computeKpis(input: {
    from: DateTime | null
    to: DateTime | null
    period: ReportPeriod
  }) {
    const { from, to, period } = normalizeRange(input)

    // previous period: same duration immediately before "from"
    const durationDays = from && to ? Math.max(1, Math.round(to.diff(from, 'days').days) + 1) : null
    const prevTo = from ? from.minus({ days: 1 }) : null
    const prevFrom = durationDays && prevTo ? prevTo.minus({ days: durationDays - 1 }) : null

    const bookingsQ = db.from('bookings').count('* as count').sum('total_price as revenue')
    applyRange(bookingsQ, from, to, 'created_at')
    const [bookingsAgg] = await bookingsQ

    const prevBookingsQ = db.from('bookings').count('* as count').sum('total_price as revenue')
    applyRange(prevBookingsQ, prevFrom, prevTo, 'created_at')
    const [prevBookingsAgg] = await prevBookingsQ

    const revenue = Number(bookingsAgg?.revenue ?? 0)
    const bookings = Number(bookingsAgg?.count ?? 0)
    const prevRevenue = Number(prevBookingsAgg?.revenue ?? 0)
    const prevBookings = Number(prevBookingsAgg?.count ?? 0)

    const [paidAgg] = await applyRange(
      db.from('payments').count('* as count').where('status', 'paid'),
      from,
      to,
      'processed_at'
    )
    const [prevPaidAgg] = await applyRange(
      db.from('payments').count('* as count').where('status', 'paid'),
      prevFrom,
      prevTo,
      'processed_at'
    )
    const paid = Number(paidAgg?.count ?? 0)
    const prevPaid = Number(prevPaidAgg?.count ?? 0)

    const conversionRate = bookings === 0 ? 0 : Number(((paid / bookings) * 100).toFixed(1))
    const prevConversionRate =
      prevBookings === 0 ? 0 : Number(((prevPaid / prevBookings) * 100).toFixed(1))

    const avgTicket = bookings === 0 ? 0 : Math.round(revenue / bookings)
    const prevAvgTicket = prevBookings === 0 ? 0 : Math.round(prevRevenue / prevBookings)

    const [ratingAgg] = await applyRange(
      db.from('customer_feedback').avg('rating as avg'),
      from,
      to,
      'date'
    )
    const [prevRatingAgg] = await applyRange(
      db.from('customer_feedback').avg('rating as avg'),
      prevFrom,
      prevTo,
      'date'
    )
    const satisfaction = Number(Number(ratingAgg?.avg ?? 0).toFixed(1))
    const prevSatisfaction = Number(Number(prevRatingAgg?.avg ?? 0).toFixed(1))

    const [availabilityAgg] = await db
      .from('products')
      .where('status', 'active')
      .sum('availability as availability')

    const [qtyAgg] = await applyRange(
      db.from('bookings').sum('quantity as qty'),
      from,
      to,
      'created_at'
    )
    const totalAvailability = Number(availabilityAgg?.availability ?? 0)
    const bookedQty = Number(qtyAgg?.qty ?? 0)
    const occupancy =
      totalAvailability === 0
        ? 0
        : Math.min(100, Number(((bookedQty / totalAvailability) * 100).toFixed(1)))

    return {
      range: { from: from?.toISODate() ?? null, to: to?.toISODate() ?? null, period },
      kpis: [
        {
          id: 'kpi-revenue',
          title: 'Receita Total',
          value: revenue,
          previousValue: prevRevenue,
          unit: 'currency',
          trend: trend(revenue, prevRevenue),
          changePercentage: changePercentage(revenue, prevRevenue),
        },
        {
          id: 'kpi-bookings',
          title: 'Total de Reservas',
          value: bookings,
          previousValue: prevBookings,
          unit: 'number',
          trend: trend(bookings, prevBookings),
          changePercentage: changePercentage(bookings, prevBookings),
        },
        {
          id: 'kpi-conv',
          title: 'Taxa de Conversão',
          value: conversionRate,
          previousValue: prevConversionRate,
          unit: 'percentage',
          trend: trend(conversionRate, prevConversionRate),
          changePercentage: changePercentage(conversionRate, prevConversionRate),
        },
        {
          id: 'kpi-ticket',
          title: 'Ticket Médio',
          value: avgTicket,
          previousValue: prevAvgTicket,
          unit: 'currency',
          trend: trend(avgTicket, prevAvgTicket),
          changePercentage: changePercentage(avgTicket, prevAvgTicket),
        },
        {
          id: 'kpi-sat',
          title: 'Satisfação Cliente',
          value: satisfaction,
          previousValue: prevSatisfaction,
          unit: 'number',
          trend: trend(satisfaction, prevSatisfaction),
          changePercentage: changePercentage(satisfaction, prevSatisfaction),
        },
        {
          id: 'kpi-occ',
          title: 'Taxa de Ocupação',
          value: occupancy,
          previousValue: 0,
          unit: 'percentage',
          trend: occupancy === 0 ? 'stable' : 'up',
          changePercentage: occupancy === 0 ? 0 : 100,
        },
      ],
    }
  }

  private async computeSales(input: {
    from: DateTime | null
    to: DateTime | null
    period: ReportPeriod
  }) {
    const { from, to, period } = normalizeRange(input)

    const [agg] = await applyRange(
      db.from('bookings').count('* as bookings').sum('total_price as revenue'),
      from,
      to,
      'created_at'
    )
    const totalBookings = Number(agg?.bookings ?? 0)
    const totalSales = Number(agg?.revenue ?? 0)
    const averageTicket = totalBookings === 0 ? 0 : Math.round(totalSales / totalBookings)

    const topProducts = await applyRange(
      db
        .from('bookings')
        .select('product_name as name')
        .count('* as sales')
        .sum('total_price as revenue')
        .groupBy('product_name')
        .orderBy('revenue', 'desc')
        .limit(5),
      from,
      to,
      'created_at'
    )

    const salesByCategory = await applyRange(
      db
        .from('bookings')
        .select('product_type as category')
        .sum('total_price as amount')
        .groupBy('product_type')
        .orderBy('amount', 'desc'),
      from,
      to,
      'created_at'
    )

    const bucketExpr = bucketExpression(period)
    const byBucket = await applyRange(
      db
        .from('bookings')
        .select(db.raw(`${bucketExpr} as bucket`))
        .count('* as bookings')
        .sum('total_price as sales')
        .groupByRaw(bucketExpr)
        .orderBy('bucket', 'asc'),
      from,
      to,
      'created_at'
    )

    return {
      totalSales,
      totalBookings,
      averageTicket,
      topProducts: topProducts.map((r: any) => ({
        name: String(r.name ?? '—'),
        sales: Number(r.sales ?? 0),
        revenue: Number(r.revenue ?? 0),
      })),
      salesByCategory: salesByCategory.map((r: any) => ({
        category: String(r.category ?? 'Outros'),
        amount: Number(r.amount ?? 0),
      })),
      salesByMonth: byBucket.map((r: any) => {
        const bucketIso =
          r.bucket instanceof Date ? (r.bucket as Date).toISOString() : String(r.bucket)
        return {
          month: bucketLabel(period, bucketIso),
          sales: Number(r.sales ?? 0),
          bookings: Number(r.bookings ?? 0),
        }
      }),
    }
  }

  private async computeInventory(input: {
    from: DateTime | null
    to: DateTime | null
    period: ReportPeriod
  }) {
    // inventory is mostly snapshot; still accepts range for top performers
    const { from, to, period } = normalizeRange(input)

    const [totAgg] = await db.from('products').count('* as count')
    const [activeAgg] = await db.from('products').where('status', 'active').count('* as count')
    const [lowAgg] = await db
      .from('products')
      .where('status', 'active')
      .where('availability', '<=', 5)
      .count('* as count')

    const productsByCategory = await db
      .from('products')
      .select('type as category')
      .count('* as count')
      .groupBy('type')
      .orderBy('count', 'desc')

    const productsByStatus = await db
      .from('products')
      .select('status')
      .count('* as count')
      .groupBy('status')
      .orderBy('count', 'desc')

    const topPerformers = await applyRange(
      db
        .from('bookings')
        .select('product_name as name')
        .count('* as bookings')
        .sum('total_price as revenue')
        .groupBy('product_name')
        .orderBy('revenue', 'desc')
        .limit(5),
      from,
      to,
      'created_at'
    )

    return {
      period,
      totalProducts: Number(totAgg?.count ?? 0),
      activeProducts: Number(activeAgg?.count ?? 0),
      lowStockProducts: Number(lowAgg?.count ?? 0),
      productsByCategory: productsByCategory.map((r: any) => ({
        category: String(r.category ?? 'Outros'),
        count: Number(r.count ?? 0),
      })),
      productsByStatus: productsByStatus.map((r: any) => ({
        status: String(r.status ?? 'unknown'),
        count: Number(r.count ?? 0),
      })),
      topPerformers: topPerformers.map((r: any) => ({
        name: String(r.name ?? '—'),
        bookings: Number(r.bookings ?? 0),
        revenue: Number(r.revenue ?? 0),
      })),
    }
  }

  private async computeCustomers(input: {
    from: DateTime | null
    to: DateTime | null
    period: ReportPeriod
  }) {
    const { from, to, period } = normalizeRange(input)

    const [totalAgg] = await db.from('customers').count('* as count')
    const [newAgg] = await applyRange(
      db.from('customers').count('* as count'),
      from,
      to,
      'created_at'
    )
    const [returningAgg] = await applyRange(
      db.from('customers').where('total_bookings', '>=', 2).count('* as count'),
      from,
      to,
      'last_activity_at'
    )

    const bySegment = await db
      .from('customers')
      .select('segment')
      .count('* as count')
      .groupBy('segment')
      .orderBy('count', 'desc')

    const [ratingAgg] = await applyRange(
      db.from('customer_feedback').avg('rating as avg'),
      from,
      to,
      'date'
    )

    const topSpenders = await db
      .from('customers')
      .select(
        db.raw(`concat(first_name, ' ', last_name) as name`),
        'total_spent as totalSpent',
        'total_bookings as bookings'
      )
      .orderBy('total_spent', 'desc')
      .limit(5)

    return {
      period,
      totalCustomers: Number(totalAgg?.count ?? 0),
      newCustomers: Number(newAgg?.count ?? 0),
      returningCustomers: Number(returningAgg?.count ?? 0),
      customersBySegment: bySegment.map((r: any) => ({
        segment: String(r.segment ?? 'unknown'),
        count: Number(r.count ?? 0),
      })),
      satisfactionScore: Number(Number(ratingAgg?.avg ?? 0).toFixed(1)),
      topSpenders: topSpenders.map((r: any) => ({
        name: String(r.name ?? '—'),
        totalSpent: Number(r.totalSpent ?? 0),
        bookings: Number(r.bookings ?? 0),
      })),
    }
  }

  private async computeCampaigns(input: {
    from: DateTime | null
    to: DateTime | null
    period: ReportPeriod
  }) {
    const { from, to, period } = normalizeRange(input)

    let rows: any[] = []
    try {
      const base = db.from('campaigns')
      applyRange(base, from, to, 'start_date')

      rows = await base.select(
        'name',
        'channel',
        'reach',
        'conversions',
        'cost',
        'revenue',
        'status',
        'start_date as startDate',
        'end_date as endDate'
      )
    } catch (err: any) {
      // If campaigns table hasn't been migrated yet, don't break reports page.
      // Postgres: undefined_table => 42P01
      if (String(err?.code) !== '42P01') throw err
      rows = []
    }

    const activeCampaigns = rows.filter((r: any) => String(r.status) === 'active').length
    const totalReach = rows.reduce((a: number, r: any) => a + Number(r.reach ?? 0), 0)
    const totalConversions = rows.reduce((a: number, r: any) => a + Number(r.conversions ?? 0), 0)
    const conversionRate =
      totalReach === 0 ? 0 : Number(((totalConversions / totalReach) * 100).toFixed(1))

    const campaignPerformance = rows.map((r: any) => {
      const cost = Number(r.cost ?? 0)
      const revenue = Number(r.revenue ?? 0)
      const roi = cost === 0 ? 0 : Number((revenue / cost).toFixed(2))
      return {
        name: String(r.name ?? '—'),
        reach: Number(r.reach ?? 0),
        conversions: Number(r.conversions ?? 0),
        roi,
      }
    })

    const channelMap = new Map<string, { channel: string; reach: number; conversions: number }>()
    for (const r of rows) {
      const channel = String((r as any).channel ?? 'unknown')
      const cur = channelMap.get(channel) ?? { channel, reach: 0, conversions: 0 }
      cur.reach += Number((r as any).reach ?? 0)
      cur.conversions += Number((r as any).conversions ?? 0)
      channelMap.set(channel, cur)
    }

    return {
      period,
      activeCampaigns,
      totalReach,
      conversionRate,
      campaignPerformance,
      channelPerformance: Array.from(channelMap.values()).sort((a, b) => b.reach - a.reach),
    }
  }

  async kpis(ctx: HttpContext) {
    const { from, to, period } = getRange(ctx)
    const payload = await this.computeKpis({ from, to, period })
    return ctx.response.ok(payload)
  }

  async sales(ctx: HttpContext) {
    const { from, to, period } = getRange(ctx)
    const payload = await this.computeSales({ from, to, period })
    return ctx.response.ok(payload)
  }

  async inventory(ctx: HttpContext) {
    const { from, to, period } = getRange(ctx)
    const payload = await this.computeInventory({ from, to, period })
    return ctx.response.ok(payload)
  }

  async customers(ctx: HttpContext) {
    const { from, to, period } = getRange(ctx)
    const payload = await this.computeCustomers({ from, to, period })
    return ctx.response.ok(payload)
  }

  async campaigns(ctx: HttpContext) {
    const { from, to, period } = getRange(ctx)
    const payload = await this.computeCampaigns({ from, to, period })
    return ctx.response.ok(payload)
  }

  async export(ctx: HttpContext) {
    const type = String(ctx.params.type)
    const format = String(ctx.request.input('format') ?? 'pdf')
    const { from, to, period } = getRange(ctx)

    const payload =
      type === 'kpis'
        ? await this.computeKpis({ from, to, period })
        : type === 'sales'
          ? await this.computeSales({ from, to, period })
          : type === 'inventory'
            ? await this.computeInventory({ from, to, period })
            : type === 'customers'
              ? await this.computeCustomers({ from, to, period })
              : type === 'campaigns'
                ? await this.computeCampaigns({ from, to, period })
                : null

    if (!payload) {
      return ctx.response.badRequest({
        code: 'BAD_REQUEST',
        message: `Unknown report type "${type}"`,
      })
    }

    if (format === 'excel') {
      const wb = new ExcelJS.Workbook()
      const ws = wb.addWorksheet(type)
      ws.addRow(['report_type', type])
      ws.addRow(['generated_at', new Date().toISOString()])
      ws.addRow([])
      ws.addRow(['payload'])
      ws.addRow([JSON.stringify(payload)])

      const buf = (await wb.xlsx.writeBuffer()) as ArrayBuffer
      ctx.response.header(
        'content-type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      )
      ctx.response.header('content-disposition', `attachment; filename="${type}.xlsx"`)
      return ctx.response.send(Buffer.from(buf))
    }

    // pdf (default)
    const doc = new PDFDocument({ size: 'A4', margin: 50 })
    const chunks: Buffer[] = []
    doc.on('data', (c: any) => chunks.push(Buffer.from(c)))

    doc.fontSize(18).text(`Report: ${type}`)
    doc.moveDown()
    doc.fontSize(10).text(JSON.stringify(payload, null, 2))
    doc.end()

    await new Promise<void>((resolve) => doc.on('end', () => resolve()))
    const pdf = Buffer.concat(chunks)
    ctx.response.header('content-type', 'application/pdf')
    ctx.response.header('content-disposition', `attachment; filename="${type}.pdf"`)
    return ctx.response.send(pdf)
  }
}
