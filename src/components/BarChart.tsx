import { useState } from 'react'
import type { ChartPoint } from '../types'
import { bulanDariKey, bulanPanjang, rupiah } from '../lib/format'

const STEPS = [250_000, 500_000, 1_000_000, 1_500_000, 2_000_000, 2_500_000, 3_000_000, 5_000_000, 10_000_000]

function axisLabel(value: number): string {
  if (value === 0) return 'Rp 0'
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  }
  return `${(value / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 0 })} rb`
}

export function BarChart({ data }: { data: ChartPoint[] }) {
  const [hovered, setHovered] = useState<string | null>(null)

  const peak = Math.max(1, ...data.flatMap((point) => [point.pemasukan, point.pengeluaran]))
  const desired = peak / 3
  const step = STEPS.find((candidate) => candidate >= desired) ?? 10_000_000
  const niceMax = step * 3
  const ticks = [niceMax, niceMax * (2 / 3), niceMax * (1 / 3), 0]

  return (
    <div className="chart">
      <div className="chart__legend" aria-hidden="true">
        <span className="chart__legend-item">
          <span className="chart__swatch chart__swatch--in" /> Pemasukan
        </span>
        <span className="chart__legend-item">
          <span className="chart__swatch chart__swatch--out" /> Pengeluaran
        </span>
      </div>

      <div className="chart__plot">
        <div className="chart__axis" aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick}>{axisLabel(tick)}</span>
          ))}
        </div>

        <div className="chart__area">
          <div className="chart__grid" aria-hidden="true">
            {ticks.map((tick) => (
              <span key={tick} className="chart__gridline" />
            ))}
          </div>

          <div className="chart__groups">
            {data.map((point) => {
              const { short, year } = bulanDariKey(point.bulan)
              const surplus = point.pemasukan - point.pengeluaran
              const isHovered = hovered === point.bulan
              return (
                <div
                  key={point.bulan}
                  className={`chart__group${isHovered ? ' is-hovered' : ''}`}
                  tabIndex={0}
                  role="group"
                  aria-label={`${bulanPanjang(point.bulan)}: pemasukan ${rupiah(point.pemasukan)}, pengeluaran ${rupiah(point.pengeluaran)}`}
                  onMouseEnter={() => setHovered(point.bulan)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(point.bulan)}
                  onBlur={() => setHovered(null)}
                >
                  {isHovered ? (
                    <div className="chart__tooltip" role="tooltip">
                      <p className="chart__tooltip-title">{bulanPanjang(point.bulan)}</p>
                      <p>
                        <span>Pemasukan</span>
                        <strong>{rupiah(point.pemasukan)}</strong>
                      </p>
                      <p>
                        <span>Pengeluaran</span>
                        <strong>{rupiah(point.pengeluaran)}</strong>
                      </p>
                      <p className={surplus >= 0 ? 'is-surplus' : 'is-deficit'}>
                        <span>{surplus >= 0 ? 'Surplus' : 'Defisit'}</span>
                        <strong>
                          {surplus >= 0 ? '+' : '−'}
                          {rupiah(Math.abs(surplus))}
                        </strong>
                      </p>
                    </div>
                  ) : null}

                  <div className="chart__bars">
                    <span
                      className="chart__bar chart__bar--in"
                      style={{ height: `${Math.max(1.5, (point.pemasukan / niceMax) * 100)}%` }}
                    />
                    <span
                      className="chart__bar chart__bar--out"
                      style={{ height: `${Math.max(1.5, (point.pengeluaran / niceMax) * 100)}%` }}
                    />
                  </div>

                  <span className="chart__month">
                    {short} {year}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
