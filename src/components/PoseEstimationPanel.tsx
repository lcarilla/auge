import katex from 'katex'

import {
  estimateTipFromShadowRay,
  type TipEstimate,
} from '../math/poseEstimation'
import type { SimulationGeometry, SimulationSettings } from '../simulation'

type PoseEstimationPanelProps = {
  geometry: SimulationGeometry
  settings: SimulationSettings
}

const microscopeViewSize = 240

function InlineMath({ math }: { math: string }) {
  return (
    <span
      className="math-inline"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, {
          output: 'html',
          throwOnError: false,
        }),
      }}
    />
  )
}

function BlockMath({ math }: { math: string }) {
  return (
    <div
      className="math-block"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(math, {
          displayMode: true,
          output: 'html',
          throwOnError: false,
        }),
      }}
    />
  )
}

function formatNumber(value: number | null) {
  return value === null ? 'not visible' : value.toFixed(3)
}

function latexNumber(value: number) {
  return value.toFixed(2)
}

function latexPair(point: { x: number; z: number }) {
  return `(${latexNumber(point.x)}, ${latexNumber(point.z)})`
}

function latexVector(vector: { x: number; y: number; z: number }) {
  return `(${latexNumber(vector.x)}, ${latexNumber(vector.y)}, ${latexNumber(vector.z)})`
}

function CalculationSubstitution({ estimate, label }: { estimate: TipEstimate; label: string }) {
  if (
    !estimate.projectedTipOffsetMm ||
    !estimate.projectedRayMm ||
    estimate.numerator === null ||
    estimate.denominator === null ||
    estimate.rayParameter === null ||
    !estimate.rayVectorMm ||
    estimate.shadowDepthMm === null ||
    !estimate.observedShadowPx ||
    !estimate.shadowProjectionMm ||
    estimate.shadowRadicandMm2 === null ||
    !estimate.shadowReconstructedMm ||
    !estimate.estimatedTip
  ) {
    return (
      <div className="substitution-card">
        <h3>{label}</h3>
        <p>Calculation unavailable because the shadow point is not visible.</p>
      </div>
    )
  }

  return (
    <div className="substitution-card">
      <h3>{label}</h3>
      <p>
        <span className="substitution-label">1. Pixel scale from microscope zoom</span>
        <span className="substitution-explanation">
          The top view is measured in pixels, but the eyeball model is in millimeters. This scale
          tells us how many millimeters one microscope pixel represents at the current zoom.
        </span>
        <BlockMath math={`\\sigma = \\frac{2r / m}{N}`} />
        <BlockMath
          math={`= \\frac{2(${latexNumber(12)}) / ${latexNumber(
            estimate.magnification,
          )}}{${estimate.viewSizePx}} = ${estimate.mmPerPx.toFixed(4)}\\,\\mathrm{mm/px}`}
        />
      </p>
      <p>
        <span className="substitution-label">2. Convert 2D tip pixels to millimeters</span>
        <span className="substitution-explanation">
          The microscope camera looks down onto the eye, so the image coordinates give the tip's
          horizontal <InlineMath math="x" /> and <InlineMath math="z" /> position, but not its
          depth.
        </span>
        <BlockMath
          math={`T^{px} = (${estimate.observedPx.x.toFixed(1)}, ${estimate.observedPx.y.toFixed(
            1,
          )}),\\quad c = ${latexNumber(estimate.viewCenterPx)}`}
        />
        <BlockMath
          math={`T_{xz} = \\left((T_x^{px} - c)\\sigma, -(T_y^{px} - c)\\sigma\\right)`}
        />
        <BlockMath
          math={`= \\left((${estimate.observedPx.x.toFixed(1)} - ${latexNumber(
            estimate.viewCenterPx,
          )})${estimate.mmPerPx.toFixed(4)}, -(${estimate.observedPx.y.toFixed(
            1,
          )} - ${latexNumber(estimate.viewCenterPx)})${estimate.mmPerPx.toFixed(
            4,
          )}\\right) = ${latexPair(estimate.projectedTipMm)}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">3. Convert 2D shadow pixels to retinal x/z</span>
        <span className="substitution-explanation">
          The shadow is visible in the same microscope image. Its pixel location gives the
          horizontal location where the shadow hits the retina.
        </span>
        <BlockMath
          math={`S^{px} = (${estimate.observedShadowPx.x.toFixed(
            1,
          )}, ${estimate.observedShadowPx.y.toFixed(1)}),\\quad c = ${latexNumber(
            estimate.viewCenterPx,
          )}`}
        />
        <BlockMath
          math={`S_{xz} = \\left((S_x^{px} - c)\\sigma, -(S_y^{px} - c)\\sigma\\right)`}
        />
        <BlockMath
          math={`= \\left((${estimate.observedShadowPx.x.toFixed(1)} - ${latexNumber(
            estimate.viewCenterPx,
          )})${estimate.mmPerPx.toFixed(4)}, -(${estimate.observedShadowPx.y.toFixed(
            1,
          )} - ${latexNumber(estimate.viewCenterPx)})${estimate.mmPerPx.toFixed(
            4,
          )}\\right) = ${latexPair(estimate.shadowProjectionMm)}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">4. Put the shadow on the retinal sphere</span>
        <span className="substitution-explanation">
          Unlike the floating tip, the shadow lies on the retinal surface. Once its{' '}
          <InlineMath math="x/z" /> position is known, the spherical eye model determines its depth.
        </span>
        <BlockMath math={`S_y = -\\sqrt{r^2 - S_x^2 - S_z^2}`} />
        <BlockMath
          math={`= -\\sqrt{${latexNumber(12)}^2 - (${latexNumber(
            estimate.shadowProjectionMm.x,
          )})^2 - (${latexNumber(estimate.shadowProjectionMm.z)})^2}`}
        />
        <BlockMath
          math={`= -\\sqrt{${formatNumber(estimate.shadowRadicandMm2)}} = ${latexNumber(
            estimate.shadowDepthMm,
          )}\\,\\mathrm{mm}`}
        />
        <BlockMath
          math={`S = ${latexVector(estimate.shadowReconstructedMm)}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">5. Known calibrated light tip</span>
        <span className="substitution-explanation">
          The light tip is treated as calibrated from the light probe pose. It is the origin of the
          ray that passes through the forceps tip and continues to the shadow.
        </span>
        <BlockMath math={`L = ${latexVector(estimate.lightTipMm)}\\,\\mathrm{mm}`} />
      </p>
      <p>
        <span className="substitution-label">6. Light and shadow define the ray</span>
        <span className="substitution-explanation">
          Light travels from the light tip through the forceps tip to the shadow. Therefore the
          hidden 3D tip must lie somewhere on the line from <InlineMath math="L" /> to{' '}
          <InlineMath math="S" />.
        </span>
        <BlockMath
          math={`S - L = ${latexVector(estimate.shadowReconstructedMm)} - ${latexVector(
            estimate.lightTipMm,
          )} = ${latexVector(estimate.rayVectorMm)}\\,\\mathrm{mm}`}
        />
        <BlockMath
          math={`S_{xz} - L_{xz} = ${latexPair(estimate.shadowProjectionMm)} - ${latexPair(
            estimate.lightProjectionMm,
          )} = ${latexPair(estimate.projectedRayMm)}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">7. Tip offset in the microscope plane</span>
        <span className="substitution-explanation">
          The 2D image tells us how far the visible tip projection is from the light tip projection.
          This is the constraint used to choose the correct point along the 3D ray.
        </span>
        <BlockMath
          math={`T_{xz} - L_{xz} = ${latexPair(estimate.projectedTipMm)} - ${latexPair(
            estimate.lightProjectionMm,
          )} = ${latexPair(estimate.projectedTipOffsetMm)}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">8. Solve ray parameter</span>
        <span className="substitution-explanation">
          The ray parameter <InlineMath math="t" /> says how far to travel from the light tip toward
          the shadow. We solve it only in the microscope plane, then reuse the same value in 3D.
        </span>
        <BlockMath
          math={`t = \\frac{(${latexNumber(estimate.projectedTipOffsetMm.x)})(${latexNumber(
            estimate.projectedRayMm.x,
          )}) + (${latexNumber(estimate.projectedTipOffsetMm.z)})(${latexNumber(
            estimate.projectedRayMm.z,
          )})}{(${latexNumber(estimate.projectedRayMm.x)})^2 + (${latexNumber(
            estimate.projectedRayMm.z,
          )})^2} = \\frac{${formatNumber(estimate.numerator)}}{${formatNumber(
            estimate.denominator,
          )}} = ${formatNumber(estimate.rayParameter)}`}
        />
      </p>
      <p>
        <span className="substitution-label">9. Recover 3D point</span>
        <span className="substitution-explanation">
          Now the missing depth is recovered by evaluating the full 3D ray at the solved parameter.
          This produces the estimated floating forceps tip position.
        </span>
        <BlockMath
          math={`P = L + t(S-L) = ${latexVector(estimate.lightTipMm)} + ${formatNumber(
            estimate.rayParameter,
          )}${latexVector(estimate.rayVectorMm)} = ${latexVector(
            estimate.estimatedTip,
          )}\\,\\mathrm{mm}`}
        />
      </p>
      <p>
        <span className="substitution-label">10. Compare with simulator ground truth</span>
        <span className="substitution-explanation">
          Because this is a simulation, we know the true forceps tip position. The error shows how
          close the shadow-based reconstruction is to that known value.
        </span>
        <BlockMath
          math={`e = \\|P - P_{true}\\| = \\|${latexVector(
            estimate.estimatedTip,
          )} - ${latexVector(estimate.trueTipMm)}\\|`}
        />
        <BlockMath math={`e = ${formatNumber(estimate.errorMm)}\\,\\mathrm{mm}`} />
      </p>
    </div>
  )
}

export function PoseEstimationPanel({ geometry, settings }: PoseEstimationPanelProps) {
  const leftEstimate = estimateTipFromShadowRay({
    actualTip: geometry.forcepsPose.leftTip,
    lightTip: geometry.lightTip,
    magnification: settings.magnification,
    shadowPoint: geometry.leftShadow,
    viewSize: microscopeViewSize,
  })
  const rightEstimate = estimateTipFromShadowRay({
    actualTip: geometry.forcepsPose.rightTip,
    lightTip: geometry.lightTip,
    magnification: settings.magnification,
    shadowPoint: geometry.rightShadow,
    viewSize: microscopeViewSize,
  })

  return (
    <section className="panel-card pose-estimation-card">
      <h2>2D to 3D calculation</h2>
      <p className="formula-note">
        The microscope gives only <InlineMath math="x/z" />. The retinal shadow adds a light ray,
        so depth can be recovered by finding the point on that ray whose projection matches the 2D
        tip.
      </p>

      <ol className="estimation-steps">
        <li>
          <span className="step-index">1</span>
          <p>
            Read the 2D tip projection <InlineMath math="T_{px}" /> and shadow point{' '}
            <InlineMath math="S_{px}" />.
          </p>
        </li>
        <li>
          <span className="step-index">2</span>
          <p>
            Put the shadow on the retinal sphere:
            <InlineMath math={`y = -\\sqrt{r^2 - x^2 - z^2}`} />
            </p>
        </li>
        <li>
          <span className="step-index">3</span>
          <p>
            Cast the shadow ray: <InlineMath math="R(t) = L + t(S - L)" />.
          </p>
        </li>
        <li>
          <span className="step-index">4</span>
          <p>
            Solve <InlineMath math="t" /> in the microscope plane, then evaluate{' '}
            <InlineMath math="R(t)" />.
          </p>
        </li>
      </ol>

      <p className="formula-note">
        The worked examples below show every derived value where it is produced, so the panel does
        not rely on unexplained summary numbers.
      </p>

      <div className="substitution-grid">
        <CalculationSubstitution estimate={leftEstimate} label="Left tip substitution" />
        <CalculationSubstitution estimate={rightEstimate} label="Right tip substitution" />
      </div>
    </section>
  )
}
