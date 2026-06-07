import type { Dispatch, SetStateAction } from 'react'
import type { Vector3 } from 'three'

import { formatMm } from '../math/geometry'
import type { SimulationGeometry, SimulationSettings } from '../simulation'
import { PoseEstimationPanel } from './PoseEstimationPanel'

type CalibrationPanelProps = {
  geometry: SimulationGeometry
  setSettings: Dispatch<SetStateAction<SimulationSettings>>
  settings: SimulationSettings
}

type SliderProps = {
  description?: string
  label: string
  max: number
  min: number
  onChange: (value: number) => void
  step?: number
  unit?: string
  value: number
}

function Slider({
  description,
  label,
  max,
  min,
  onChange,
  step = 0.1,
  unit = '',
  value,
}: SliderProps) {
  return (
    <label className="control-row">
      <span>
        {label}
        <strong>
          {value.toFixed(step < 1 ? 1 : 0)}
          {unit}
        </strong>
      </span>
      <input
        max={max}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
        step={step}
        type="range"
        value={value}
      />
      {description ? <small>{description}</small> : null}
    </label>
  )
}

function Toggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: (value: boolean) => void
}) {
  return (
    <label className="toggle-row">
      <input
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        type="checkbox"
      />
      <span>{label}</span>
    </label>
  )
}

function vectorLabel(vector: Vector3) {
  return `${vector.x.toFixed(1)}, ${vector.y.toFixed(1)}, ${vector.z.toFixed(1)}`
}

export function CalibrationPanel({
  geometry,
  setSettings,
  settings,
}: CalibrationPanelProps) {
  const updateSetting = <Key extends keyof SimulationSettings>(
    key: Key,
    value: SimulationSettings[Key],
  ) => {
    setSettings((current) => ({ ...current, [key]: value }))
  }

  const shadowSeparation =
    geometry.leftShadow && geometry.rightShadow
      ? geometry.leftShadow.distanceTo(geometry.rightShadow)
      : 0

  return (
    <aside className="calibration-panel">
      <div>
        <p className="eyebrow">Shadow-based pose demo</p>
        <h1>Intraocular forceps estimation</h1>
        <p className="intro">
          Move the light probe and forceps to see how a 2D image can regain depth through the
          retinal shadow ray.
        </p>
      </div>

      <section className="panel-card">
        <h2>Forceps pose</h2>
        <Slider
          description="Moves the forceps tip left or right in the microscope plane."
          label="x"
          max={6}
          min={-6}
          onChange={(value) => updateSetting('forcepsX', value)}
          unit=" mm"
          value={settings.forcepsX}
        />
        <Slider
          description="Moves the forceps deeper into or closer out of the eye."
          label="depth y"
          max={5}
          min={-7}
          onChange={(value) => updateSetting('forcepsY', value)}
          unit=" mm"
          value={settings.forcepsY}
        />
        <Slider
          description="Moves the forceps tip forward or backward in the microscope plane."
          label="z"
          max={6}
          min={-6}
          onChange={(value) => updateSetting('forcepsZ', value)}
          unit=" mm"
          value={settings.forcepsZ}
        />
        <Slider
          description="Controls the distance between the two forceps tips."
          label="opening"
          max={5}
          min={0.3}
          onChange={(value) => updateSetting('openingMm', value)}
          unit=" mm"
          value={settings.openingMm}
        />
        <Slider
          description="Rotates the forceps around the vertical view axis."
          label="yaw"
          max={80}
          min={-80}
          onChange={(value) => updateSetting('forcepsYawDeg', value)}
          step={1}
          unit=" deg"
          value={settings.forcepsYawDeg}
        />
        <Slider
          description="Tilts the forceps shaft relative to the retina."
          label="pitch"
          max={55}
          min={-55}
          onChange={(value) => updateSetting('forcepsPitchDeg', value)}
          step={1}
          unit=" deg"
          value={settings.forcepsPitchDeg}
        />
      </section>

      <section className="panel-card">
        <h2>Light probe</h2>
        <Slider
          description="Moves the light trocar around the upper eye surface."
          label="trocar azimuth"
          max={-80}
          min={-175}
          onChange={(value) => updateSetting('lightAzimuthDeg', value)}
          step={1}
          unit=" deg"
          value={settings.lightAzimuthDeg}
        />
        <Slider
          description="Changes how far the trocar sits from the microscope centerline."
          label="trocar polar"
          max={52}
          min={18}
          onChange={(value) => updateSetting('lightPolarDeg', value)}
          step={1}
          unit=" deg"
          value={settings.lightPolarDeg}
        />
        <Slider
          description="Slides the light tip inward along the probe shaft."
          label="insertion"
          max={15}
          min={4}
          onChange={(value) => updateSetting('lightInsertionMm', value)}
          unit=" mm"
          value={settings.lightInsertionMm}
        />
        <Slider
          description="Aims the lighted retinal center left or right."
          label="lighted center x"
          max={5}
          min={-5}
          onChange={(value) => updateSetting('lightTargetX', value)}
          unit=" mm"
          value={settings.lightTargetX}
        />
        <Slider
          description="Aims the lighted retinal center forward or backward."
          label="lighted center z"
          max={5}
          min={-5}
          onChange={(value) => updateSetting('lightTargetZ', value)}
          unit=" mm"
          value={settings.lightTargetZ}
        />
      </section>

      <section className="panel-card">
        <h2>Calibration readout</h2>
        <dl className="readout-grid">
          <div>
            <dt>grasp center</dt>
            <dd>{vectorLabel(geometry.forcepsPose.center)}</dd>
          </div>
          <div>
            <dt>opening width</dt>
            <dd>{formatMm(geometry.forcepsPose.openingMm)}</dd>
          </div>
          <div>
            <dt>shadow span</dt>
            <dd>{formatMm(shadowSeparation)}</dd>
          </div>
          <div>
            <dt>limbus scale</dt>
            <dd>{geometry.limbusScaleMmPerPx.toFixed(4)} mm/px</dd>
          </div>
          <div>
            <dt>trocar scale</dt>
            <dd>{geometry.trocarScaleMmPerPx.toFixed(4)} mm/px</dd>
          </div>
          <div>
            <dt>trocar distance</dt>
            <dd>{formatMm(geometry.trocarPlanarDistanceMm)}</dd>
          </div>
        </dl>
        <Slider
          label="microscope zoom"
          max={3}
          min={0.8}
          onChange={(value) => updateSetting('magnification', value)}
          step={0.05}
          unit="x"
          value={settings.magnification}
        />
      </section>

      <PoseEstimationPanel geometry={geometry} settings={settings} />

      <section className="panel-card">
        <h2>Visible layers</h2>
        <div className="toggle-grid">
          <Toggle
            checked={settings.showRetina}
            label="retina surface"
            onChange={(value) => updateSetting('showRetina', value)}
          />
          <Toggle
            checked={settings.showCone}
            label="light cone"
            onChange={(value) => updateSetting('showCone', value)}
          />
          <Toggle
            checked={settings.showRays}
            label="shadow rays"
            onChange={(value) => updateSetting('showRays', value)}
          />
          <Toggle
            checked={settings.showLabels}
            label="3D labels"
            onChange={(value) => updateSetting('showLabels', value)}
          />
        </div>
      </section>
    </aside>
  )
}
