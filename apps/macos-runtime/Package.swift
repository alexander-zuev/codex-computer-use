// swift-tools-version: 6.2

import PackageDescription

let package = Package(
  name: "ComputerUseRuntime",
  platforms: [.macOS(.v14)],
  products: [
    .executable(name: "ComputerUseRuntime", targets: ["ComputerUseRuntime"])
  ],
  targets: [
    .executableTarget(name: "ComputerUseRuntime"),
    .testTarget(name: "MacOSRuntimeTests"),
  ]
)
