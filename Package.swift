// swift-tools-version: 5.9
import PackageDescription
let package = Package(
    name: "TelepathyStudio",
    platforms: [.macOS(.v14)],
    products: [.executable(name: "TelepathyStudio", targets: ["AtlasMac"])],
    targets: [
        .target(name: "SignalCore", path: "cpp", exclude: ["build.sh", "test.cpp"], publicHeadersPath: "."),
        .target(name: "SwitchBridge", path: "macos-native/SwitchBridge",
                linkerSettings: [.linkedFramework("ApplicationServices")]),
        .executableTarget(name: "AtlasMac", dependencies: ["SignalCore", "SwitchBridge"],
                          path: "macos-native/AtlasMac", resources: [.copy("Reticle.metal")])
    ], cxxLanguageStandard: .cxx20)
