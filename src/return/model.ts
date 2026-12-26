import {
  DirectionalLight,
  MathUtils,
  NeutralToneMapping,
  PointLight,
  Mesh,
  OrthographicCamera,
  VSMShadowMap,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const angles = {
  hero: { yaw: 0.46, pitch: 0.76, lift: 0, detail: 0 },
  top: { yaw: 0, pitch: 1.5707, lift: 0, detail: 0 },
  components: { yaw: 0.46, pitch: 0.56, lift: 1.8, detail: 0 },
  touch: { yaw: 0.32, pitch: 1, lift: 0, detail: 1 },
}
type View = keyof typeof angles

// A small set of silhouette points keeps the whole instrument in frame during
// rotation, including the cable, which extends past both the case and the puck.
const bounds: Vector3[] = []
for (const x of [-3, 3])
  for (const y of [0, 1]) for (const z of [-2.18, 2.18]) bounds.push(new Vector3(x, y, z))
for (const [x, z] of [
  [4.4, 0.57],
  [4.74, 1.7],
  [4.4, 3.35],
  [3.7, 3.9],
])
  bounds.push(new Vector3(x, 0.12, z))
for (let n = 0; n < 16; n++)
  bounds.push(
    new Vector3(
      2.1 + 0.82 * Math.cos((n * Math.PI) / 8),
      0.15,
      3.82 + 0.82 * Math.sin((n * Math.PI) / 8),
    ),
  )

export async function mountModel(container: HTMLElement, view: View) {
  const { scene: instrument } = await new GLTFLoader().loadAsync(
    new URL('instrument.glb', document.baseURI).href,
  )
  const bars = instrument.getObjectByName('bars')
  if (!bars) throw new Error('Missing chime bars')
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (
    !context ||
    !(
      context.getExtension('EXT_color_buffer_float') ||
      context.getExtension('EXT_color_buffer_half_float')
    )
  ) {
    throw new Error('WebGL 2 with floating-point render targets unavailable')
  }
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = VSMShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new Scene()
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
  const lighting = new RoomEnvironment()
  const pmrem = new PMREMGenerator(renderer)
  const studio = pmrem.fromScene(lighting, 0.034)
  scene.environment = studio.texture
  scene.environmentIntensity = 0.46
  lighting.dispose()
  pmrem.dispose()

  const light = new DirectionalLight(0xfff9f0, 1.65)
  light.position.set(-3, 10, 4)
  light.castShadow = true
  Object.assign(light.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, far: 25 })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.set(1024, 1024)
  light.shadow.radius = 12
  light.shadow.blurSamples = 8
  light.shadow.normalBias = 0.014
  light.shadow.bias = -0.0002
  const rim = new PointLight(0xe5edff, 12)
  rim.position.set(-2.2, 3.8, -3.5)
  const ground = new Mesh(
    new PlaneGeometry(24, 24),
    new ShadowMaterial({ opacity: 0.12, color: 0x121a20 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.01
  ground.receiveShadow = true
  instrument.traverse((mesh) => {
    if (mesh instanceof Mesh) mesh.castShadow = mesh.receiveShadow = true
  })
  scene.add(instrument, ground, light, rim)
  canvas.tabIndex = 0
  canvas.setAttribute(
    'aria-label',
    '3D model of Return. Drag or use the arrow keys to rotate. Press Home to reset the view.',
  )
  Object.assign(canvas.style, {
    display: 'block',
    width: '100%',
    height: '100%',
    touchAction: 'none',
    cursor: 'grab',
  })

  let current = { ...angles[view] }
  let width = 0,
    height = 0,
    frame = 0,
    disposed = false
  const keys = [-2.54, 0.89].flatMap((x) => [-1.75, 1.75].map((z) => new Vector3(x, 0, z)))
  const silhouette = [...bounds, ...keys]
  const point = new Vector3()
  const draw = () => {
    const { yaw, pitch, lift, detail } = current
    // Orbiting only moves the camera. Rebuild the shadow map when the bars move.
    if (bars.position.y !== lift) renderer.shadowMap.needsUpdate = true
    bars.position.y = lift
    camera.position.setFromSphericalCoords(18, Math.PI / 2 - pitch, yaw)
    camera.lookAt(0, 0, 0)
    camera.updateMatrixWorld()
    for (const key of keys) key.y = 1.34 + lift
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity
    for (const p of silhouette) {
      point.copy(p).applyMatrix4(camera.matrixWorldInverse)
      x0 = Math.min(x0, point.x)
      x1 = Math.max(x1, point.x)
      y0 = Math.min(y0, point.y)
      y1 = Math.max(y1, point.y)
    }
    const aspect = width / height
    point.set(2.1, 0.2, 3.82).applyMatrix4(camera.matrixWorldInverse)
    const x = MathUtils.lerp((x0 + x1) / 2, point.x, detail)
    const y = MathUtils.lerp((y0 + y1) / 2, point.y, detail)
    const hh = MathUtils.lerp(
      Math.max(y1 - y0, (x1 - x0) / aspect) * 0.55,
      Math.max(1.35, 1.4 / aspect),
      detail,
    )
    camera.left = x - hh * aspect
    camera.right = x + hh * aspect
    camera.top = y + hh
    camera.bottom = y - hh
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  const resize = () => {
    if (disposed || (container.clientWidth === width && container.clientHeight === height)) return
    width = Math.max(1, container.clientWidth)
    height = Math.max(1, container.clientHeight)
    renderer.setSize(width, height, false)
    draw()
  }
  const observer = new ResizeObserver(resize)
  resize()
  container.append(canvas)
  observer.observe(container)

  const setView = (next: View) => {
    if (disposed) return
    cancelAnimationFrame(frame)
    view = next
    const start = { ...current },
      target = angles[next]
    if (
      start.pitch === target.pitch &&
      start.yaw === target.yaw &&
      start.lift === target.lift &&
      start.detail === target.detail
    )
      return
    const startTime = performance.now()
    const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 580
    const angle = MathUtils.euclideanModulo(target.yaw - start.yaw + Math.PI, 2 * Math.PI) - Math.PI
    const step = (time: number) => {
      const f = duration ? MathUtils.smoothstep(time - startTime, 0, duration) : 1
      current = {
        yaw: start.yaw + angle * f,
        pitch: MathUtils.lerp(start.pitch, target.pitch, f),
        lift: MathUtils.lerp(start.lift, target.lift, f),
        detail: MathUtils.lerp(start.detail, target.detail, f),
      }
      draw()
      if (f < 1) frame = requestAnimationFrame(step)
    }
    step(startTime)
  }
  const reset = () => setView(view)
  const rotate = (dx: number, dy: number) => {
    cancelAnimationFrame(frame)
    current.lift = angles[view].lift
    current.detail = angles[view].detail
    current.yaw += dx
    current.pitch = MathUtils.clamp(current.pitch + dy, 0.1, angles.top.pitch)
    frame = requestAnimationFrame(draw)
  }
  let drag: { id: number; x: number; y: number } | null = null
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = 'grabbing'
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    rotate((drag.x - e.clientX) * 0.01, (e.clientY - drag.y) * 0.008)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onlostpointercapture = () => {
    drag = null
    canvas.style.cursor = 'grab'
  }
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    switch (e.key) {
      case 'Home':
        reset()
        break
      case 'ArrowLeft':
        rotate(-0.16, 0)
        break
      case 'ArrowRight':
        rotate(0.16, 0)
        break
      case 'ArrowDown':
        rotate(0, -0.12)
        break
      case 'ArrowUp':
        rotate(0, 0.12)
        break
      default:
        return
    }
    e.preventDefault()
  }
  return {
    setView,
    reset,
    dispose() {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.remove()
      scene.traverse((mesh) => {
        if (mesh instanceof Mesh) {
          mesh.geometry.dispose()
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
          materials.forEach((material) => material.dispose())
        }
      })
      studio.dispose()
      light.shadow.dispose()
      renderer.dispose()
    },
  }
}
