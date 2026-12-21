import SwiftUI
import MetalKit
import SignalCore
import SwitchBridge

@main struct Studio: App {
    var body: some Scene {
        WindowGroup("Telepathy Studio") { Lab().frame(minWidth: 800, minHeight: 540) }
    }
}

struct Lab: View {
    @State private var stiffness = 180.0
    @State private var damping = 18.0
    @State private var era = 4
    @State private var hits = 0
    @State private var errors = 0
    @State private var locked = false
    private let names = ["1988", "2004", "2017", "2024", "2026"]
    var body: some View {
        VStack(spacing: 18) {
            HStack {
                Text("Telepathy Studio").font(.title.bold())
                Spacer()
                Picker("Response", selection: $era) {
                    ForEach(names.indices, id: \.self) { i in Text(names[i]).tag(i) }
                }.pickerStyle(.segmented).frame(width: 420)
            }
            Surface(k: stiffness, c: damping, era: era, locked: locked) { ok in
                if ok { hits += 1 } else { errors += 1 }
            }.clipShape(RoundedRectangle(cornerRadius: 18))
            HStack {
                Text("Stiffness \(Int(stiffness))")
                Slider(value: $stiffness, in: 20...400)
                Text("Damping \(Int(damping))")
                Slider(value: $damping, in: 2...44)
                Toggle("Neural lock", isOn: $locked)
            }
            Text("Move to the mint target and click.    \(hits) hits · \(errors) errors")
                .monospacedDigit()
        }.padding(24).tint(.purple)
    }
}

struct Surface: NSViewRepresentable {
    var k: Double
    var c: Double
    var era: Int
    var locked: Bool
    var onSelection: (Bool) -> Void
    func makeNSView(context: Context) -> HUD {
        let v = HUD(frame: .zero, device: MTLCreateSystemDefaultDevice())
        v.prepare()
        return v
    }
    func updateNSView(_ view: HUD, context: Context) {
        view.k=k; view.c=c; view.era=era; view.locked=locked; view.onSelection=onSelection
    }
}

final class HUD: MTKView {
    private var pipeline: MTLRenderPipelineState?
    private var queue: MTLCommandQueue?
    private var last = CACurrentMediaTime()
    private var position = SIMD2<Double>(0.48,0.51)
    private var velocity = SIMD2<Double>.zero
    private let targets = [SIMD2<Double>(0.74,0.36), SIMD2<Double>(0.43,0.23), SIMD2<Double>(0.48,0.75)]
    private var index = 0
    var k=180.0, c=18.0, era=4, locked=false
    var onSelection: ((Bool) -> Void)?
    func prepare() {
        guard let device, let url=Bundle.module.url(forResource:"Reticle",withExtension:"metal") else { return }
        do {
            let library = try device.makeLibrary(source: String(contentsOf: url, encoding: .utf8), options:nil)
            let desc = MTLRenderPipelineDescriptor()
            desc.vertexFunction = library.makeFunction(name:"quad")
            desc.fragmentFunction = library.makeFunction(name:"hud")
            desc.colorAttachments[0].pixelFormat = colorPixelFormat
            pipeline = try device.makeRenderPipelineState(descriptor:desc)
            queue = device.makeCommandQueue()
            preferredFramesPerSecond = 120
            dsp_reset(60)
        } catch { NSLog("Metal setup failed: %@", String(describing:error)) }
    }
    private var gap: Double {
        let delta = (targets[index]-position)*SIMD2<Double>(bounds.width,bounds.height)
        return (delta.x*delta.x+delta.y*delta.y).squareRoot()
    }
    override func mouseDown(with event: NSEvent) {
        guard !locked else {return}
        let hit = gap < 32
        if hit { index = (index+1)%targets.count }
        onSelection?(hit)
    }
    override func draw(_ dirtyRect: NSRect) {
        guard let window, bounds.width>0, bounds.height>0, let pipeline, let drawable=currentDrawable,
              let desc=currentRenderPassDescriptor, let buffer=queue?.makeCommandBuffer(),
              let encoder=buffer.makeRenderCommandEncoder(descriptor:desc) else {return}
        let point=convert(window.mouseLocationOutsideOfEventStream,from:nil)
        let now=CACurrentMediaTime()
        last=max(last,now-0.08)
        let aim=SIMD2<Double>(point.x/bounds.width,1-point.y/bounds.height)
        while now-last >= 0.005 {
            last += 0.005
            if locked || !bounds.contains(point) { continue }
            for i in 0..<2 {
                let stiffness = [38.0,56.0,100.0,280.0,k][era]
                velocity[i]=spring_velocity(position[i],velocity[i],aim[i],stiffness,c,1,0.005)
                position[i]=min(1,max(0,position[i]+velocity[i]*0.005))
            }
        }
        // Injection is intentionally opt-in only. This companion never moves the system pointer.
        _ = TSPostPointer(0,0,false)
        let goal=targets[index]
        let values:[Float] = [Float(position.x),Float(position.y),Float(goal.x),Float(goal.y),
                             Float(bounds.width),Float(bounds.height),Float(max(0,1-gap/130)),Float(era)]
        encoder.setRenderPipelineState(pipeline)
        values.withUnsafeBytes { raw in
            if let base = raw.baseAddress { encoder.setFragmentBytes(base,length:raw.count,index:0) }
        }
        encoder.drawPrimitives(type:.triangle,vertexStart:0,vertexCount:3)
        encoder.endEncoding()
        buffer.present(drawable)
        buffer.commit()
    }
}
