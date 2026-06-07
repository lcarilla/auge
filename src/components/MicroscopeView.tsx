import type { Vector3 } from 'three'

import { projectToMicroscopeView } from '../math/geometry'
import type { SimulationGeometry, SimulationSettings } from '../simulation'

type MicroscopeViewProps = {
  geometry: SimulationGeometry
  settings: SimulationSettings
}

const viewSize = 240

function Dot({
  className,
  label,
  magnification,
  point,
}: {
  className: string
  label: string
  magnification: number
  point: Vector3 | null
}) {
  if (!point) {
    return null
  }

  const projected = projectToMicroscopeView(point, 12, magnification, viewSize)

  return (
    <g className={className}>
      <circle cx={projected.x} cy={projected.y} r="4.5" />
      <text x={projected.x + 6} y={projected.y - 6}>
        {label}
      </text>
    </g>
  )
}

function Segment({
  className,
  from,
  magnification,
  to,
}: {
  className: string
  from: Vector3 | null
  magnification: number
  to: Vector3 | null
}) {
  if (!from || !to) {
    return null
  }

  const start = projectToMicroscopeView(from, 12, magnification, viewSize)
  const end = projectToMicroscopeView(to, 12, magnification, viewSize)

  return <line className={className} x1={start.x} x2={end.x} y1={start.y} y2={end.y} />
}

export function MicroscopeView({ geometry, settings }: MicroscopeViewProps) {
  const scale = viewSize / ((geometry.eyeRadiusMm * 2) / settings.magnification)
  const retinaRadiusPx = geometry.eyeRadiusMm * scale
  const limbusRadiusPx = 6 * scale

  return (
    <aside className="microscope-view" aria-label="Synthetic microscope top view">
      <div className="panel-title-row">
        <div>
          <p className="eyebrow">2D microscope view</p>
          <h2>What the estimator sees</h2>
        </div>
        <span>{settings.magnification.toFixed(2)}x</span>
      </div>

      <svg viewBox={`0 0 ${viewSize} ${viewSize}`} role="img">
        <defs>
          <clipPath id="microscope-frame">
            <rect height={viewSize} rx="18" width={viewSize} x="0" y="0" />
          </clipPath>
        </defs>
        <g clipPath="url(#microscope-frame)">
          <rect className="scope-bg" height={viewSize} width={viewSize} />
          <circle className="retina-disc" cx="120" cy="120" r={retinaRadiusPx} />
          <circle className="limbus-disc" cx="120" cy="120" r={limbusRadiusPx} />
          <line className="scope-axis" x1="120" x2="120" y1="0" y2={viewSize} />
          <line className="scope-axis" x1="0" x2={viewSize} y1="120" y2="120" />

          <Segment
            className="scope-ray"
            from={geometry.forcepsPose.leftTip}
            magnification={settings.magnification}
            to={geometry.leftShadow}
          />
          <Segment
            className="scope-ray"
            from={geometry.forcepsPose.rightTip}
            magnification={settings.magnification}
            to={geometry.rightShadow}
          />
          <Segment
            className="scope-forceps"
            from={geometry.forcepsPose.leftTip}
            magnification={settings.magnification}
            to={geometry.forcepsPose.rightTip}
          />
          <Segment
            className="scope-shadow"
            from={geometry.leftShadow}
            magnification={settings.magnification}
            to={geometry.rightShadow}
          />

          <Dot
            className="scope-light"
            label="L"
            magnification={settings.magnification}
            point={geometry.lightTip}
          />
          <Dot
            className="scope-light-center"
            label="C"
            magnification={settings.magnification}
            point={geometry.lightedCenter}
          />
          <Dot
            className="scope-tip"
            label="T1"
            magnification={settings.magnification}
            point={geometry.forcepsPose.leftTip}
          />
          <Dot
            className="scope-tip"
            label="T2"
            magnification={settings.magnification}
            point={geometry.forcepsPose.rightTip}
          />
          <Dot
            className="scope-shadow-dot"
            label="S1"
            magnification={settings.magnification}
            point={geometry.leftShadow}
          />
          <Dot
            className="scope-shadow-dot"
            label="S2"
            magnification={settings.magnification}
            point={geometry.rightShadow}
          />
        </g>
      </svg>

      <p className="scope-note">
        The top view collapses depth. The red shadow points on the retinal sphere provide the
        missing geometric constraint.
      </p>
    </aside>
  )
}
