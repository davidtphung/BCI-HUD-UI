// TSL emits WGSL on WebGPU and GLSL on the WebGL2 backend. Both meshes
// share the same displacement, with independent local tension uniforms.
import {
  WebGPURenderer,
  Scene,
  OrthographicCamera,
  MeshBasicNodeMaterial,
  Mesh,
  RingGeometry,
  DoubleSide,
} from 'three/webgpu'
import { uniform, positionLocal, vec3, float, cos, sin, atan, vec4, uv } from 'three/tsl'

function elastic(rgb: number[], segments = 112) {
  const strength = uniform(0),
    v = uniform(0),
    phase = uniform(0)
  const p = positionLocal,
    angle = atan(p.y, p.x)
  const strain = cos(angle.mul(2).sub(phase)).mul(strength).mul(0.13)
  const ripple = sin(angle.mul(5).add(phase)).mul(0.04).mul(strength)
  const scale = float(1).add(strain).add(ripple)
  const material = new MeshBasicNodeMaterial({ transparent: true, side: DoubleSide, depthTest: false })
  material.positionNode = vec3(p.x.mul(scale).add(v.mul(p.y).mul(0.06)), p.y.mul(scale), 0)
  const light = sin(uv().x.mul(8).add(phase)).mul(0.22).add(0.65)
  material.colorNode = vec4(vec3(rgb[0], rgb[1], rgb[2]), light.mul(strength.mul(0.7).add(0.25)))
  const mesh = new Mesh(new RingGeometry(0.92, 1, segments), material)
  return { mesh, strength, v, phase }
}
export class ZeroHapticReticle {
  private renderer: WebGPURenderer
  private scene = new Scene()
  private cam = new OrthographicCamera(0, 1, 1, 0, 0.1, 20)
  private cursor = elastic([0.58, 0.41, 1])
  private well = elastic([0.15, 0.98, 0.78])
  private width = 0
  private height = 0
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGPURenderer({ canvas, alpha: true, antialias: true })
    this.renderer.setClearColor(0, 0)
    this.cam.position.z = 5
    this.scene.add(this.cursor.mesh, this.well.mesh)
  }
  async init() {
    await this.renderer.init()
  }
  draw(
    w: number,
    h: number,
    x: number,
    y: number,
    target: { x: number; y: number; r: number },
    t: number,
    intent: number,
    speed: number,
  ) {
    if (w !== this.width || h !== this.height) {
      this.renderer.setPixelRatio(Math.min(2, devicePixelRatio))
      this.renderer.setSize(w, h, false)
      this.cam.right = this.width = w
      this.cam.top = this.height = h
      this.cam.updateProjectionMatrix()
    }
    for (const o of [this.cursor, this.well]) {
      const cursor = o === this.cursor
      o.mesh.position.set(cursor ? x : target.x, h - (cursor ? y : target.y), 0)
      o.mesh.scale.setScalar(cursor ? 24 : target.r + 5)
      o.strength.value = intent
      o.phase.value = t * 0.004
      o.v.value = speed
    }
    this.renderer.render(this.scene, this.cam)
  }
  dispose() {
    for (const { mesh } of [this.cursor, this.well]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    this.renderer.dispose()
  }
}
