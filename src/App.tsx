import { Environment, OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { useMemo, useState } from 'react'

import './App.css'
import { CalibrationPanel } from './components/CalibrationPanel'
import { Eye } from './components/Eye'
import { Forceps } from './components/Forceps'
import { LightProbe } from './components/LightProbe'
import { MicroscopeView } from './components/MicroscopeView'
import { ShadowGeometry } from './components/ShadowGeometry'
import {
  defaultSettings,
  deriveSimulationGeometry,
  type SimulationGeometry,
  type SimulationSettings,
} from './simulation'

const minSidebarWidth = 340
const maxSidebarWidth = 760

function clampSidebarWidth(width: number) {
  return Math.min(Math.max(width, minSidebarWidth), maxSidebarWidth)
}

function App() {
  const [settings, setSettings] = useState<SimulationSettings>(defaultSettings)
  const [sidebarWidth, setSidebarWidth] = useState(430)
  const [isResizingSidebar, setIsResizingSidebar] = useState(false)
  const geometry = useMemo(() => deriveSimulationGeometry(settings), [settings])

  const handleSidebarResizeStart = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault()

    const startX = event.clientX
    const startWidth = sidebarWidth
    setIsResizingSidebar(true)

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const dragDelta = startX - moveEvent.clientX
      setSidebarWidth(clampSidebarWidth(startWidth + dragDelta))
    }

    const handlePointerUp = () => {
      setIsResizingSidebar(false)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
  }

  return (
    <main
      className={`app-shell${isResizingSidebar ? ' is-resizing-sidebar' : ''}`}
      style={{ '--sidebar-width': `${sidebarWidth}px` } as CSSProperties}
    >
      <section className="simulation-panel" aria-label="3D shadow eye simulation">
        <Canvas dpr={[1, 2]} shadows>
          <SimulationScene geometry={geometry} settings={settings} />
        </Canvas>

        <div className="scene-caption">
          <p className="eyebrow">ICRA-inspired geometry</p>
          <p>
            Yellow: light probe. Blue: forceps. Red: geometric shadow rays and retinal shadow
            points.
          </p>
        </div>

        <MicroscopeView geometry={geometry} settings={settings} />
      </section>

      <button
        aria-label="Resize estimation panel"
        className="sidebar-resize-handle"
        onPointerDown={handleSidebarResizeStart}
        title="Drag to resize estimation panel"
        type="button"
      />
      <CalibrationPanel geometry={geometry} setSettings={setSettings} settings={settings} />
    </main>
  )
}

function SimulationScene({
  geometry,
  settings,
}: {
  geometry: SimulationGeometry
  settings: SimulationSettings
}) {
  return (
    <>
      <color args={['#06111f']} attach="background" />
      <PerspectiveCamera makeDefault fov={42} position={[23, 20, 28]} />
      <OrbitControls
        enableDamping
        makeDefault
        maxDistance={58}
        minDistance={18}
        target={[0, -1, 0]}
      />
      <ambientLight intensity={0.55} />
      <directionalLight castShadow intensity={1.3} position={[12, 20, 8]} />
      <pointLight color="#ffd480" intensity={30} position={geometry.lightTip} />
      <Environment preset="city" />

      <group rotation={[0, -0.15, 0]}>
        <Eye showLabels={settings.showLabels} showRetina={settings.showRetina} />
        <LightProbe
          lightedCenter={geometry.lightedCenter}
          showCone={settings.showCone}
          showLabels={settings.showLabels}
          tip={geometry.lightTip}
          trocar={geometry.lightTrocar}
        />
        <Forceps
          pose={geometry.forcepsPose}
          showLabels={settings.showLabels}
          trocar={geometry.forcepsTrocar}
        />
        <ShadowGeometry
          forcepsPose={geometry.forcepsPose}
          leftShadow={geometry.leftShadow}
          lightTip={geometry.lightTip}
          rightShadow={geometry.rightShadow}
          showLabels={settings.showLabels}
          showRays={settings.showRays}
        />
      </group>
    </>
  )
}

export default App
