import AppKit
let args = CommandLine.arguments
let src = args[1], out = args[2] // args[3]: logo PNG
let W: CGFloat = 1200, H: CGFloat = 630
guard let photo = NSImage(contentsOfFile: src) else { fatalError("no image") }
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(W), pixelsHigh: Int(H), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
let ctx = NSGraphicsContext.current!.cgContext
ctx.interpolationQuality = .high
// cover-fit photo
let ps = photo.size
let scale = max(W / ps.width, H / ps.height)
let dw = ps.width * scale, dh = ps.height * scale
photo.draw(in: NSRect(x: (W - dw) / 2, y: (H - dh) / 2, width: dw, height: dh), from: .zero, operation: .copy, fraction: 1)
// veil: overall + bottom-heavy gradient
NSColor(calibratedRed: 0.06, green: 0.063, blue: 0.067, alpha: 0.5).setFill()
NSRect(x: 0, y: 0, width: W, height: H).fill(using: .sourceOver)
let grad = NSGradient(colors: [NSColor(calibratedWhite: 0.05, alpha: 0.0), NSColor(calibratedWhite: 0.05, alpha: 0.55)])!
grad.draw(in: NSRect(x: 0, y: 0, width: W, height: H), angle: 90)
// soft dark pool behind the logo so the gold reads over any photo
let pool = NSGradient(colors: [NSColor(calibratedWhite: 0.04, alpha: 0.55), NSColor(calibratedWhite: 0.04, alpha: 0)])!
pool.draw(fromCenter: NSPoint(x: W / 2, y: H / 2 + 20), radius: 0, toCenter: NSPoint(x: W / 2, y: H / 2 + 20), radius: 460, options: [])
let gold = NSColor(calibratedRed: 0.722, green: 0.592, blue: 0.353, alpha: 1)
let goldLight = NSColor(calibratedRed: 0.851, green: 0.769, blue: 0.604, alpha: 1)
func centered(_ s: String, font: NSFont, color: NSColor, kern: CGFloat, y: CGFloat) {
  let p = NSMutableParagraphStyle(); p.alignment = .center
  let shadow = NSShadow(); shadow.shadowBlurRadius = 18; shadow.shadowColor = NSColor(calibratedWhite: 0, alpha: 0.35); shadow.shadowOffset = .zero
  let a: [NSAttributedString.Key: Any] = [.font: font, .foregroundColor: color, .kern: kern, .paragraphStyle: p, .shadow: shadow]
  let str = NSAttributedString(string: s, attributes: a)
  let h = str.size().height
  str.draw(in: NSRect(x: 0, y: y, width: W, height: h + 4))
}
// client logo (transparent PNG from scripts/logo.swift)
guard let logo = NSImage(contentsOfFile: args[3]) else { fatalError("no logo") }
let lh: CGFloat = 330, lw = logo.size.width / logo.size.height * lh
let glow = NSShadow(); glow.shadowBlurRadius = 24; glow.shadowColor = NSColor(calibratedWhite: 0, alpha: 0.45); glow.shadowOffset = .zero
NSGraphicsContext.saveGraphicsState(); glow.set()
logo.draw(in: NSRect(x: (W - lw) / 2, y: 206, width: lw, height: lh), from: .zero, operation: .sourceOver, fraction: 1)
NSGraphicsContext.restoreGraphicsState()
_ = (gold, goldLight)
centered("Villanız. Tatiliniz. Kulübünüz.", font: NSFont(name: "Didot Italic", size: 34)!, color: NSColor(calibratedWhite: 1, alpha: 0.95), kern: 0.5, y: 132)
centered("KALKAN · TÜRKİYE", font: NSFont(name: "Avenir Next Demi Bold", size: 14)!, color: NSColor(calibratedWhite: 1, alpha: 0.8), kern: 5, y: 78)
NSGraphicsContext.restoreGraphicsState()
let data = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.86])!
try! data.write(to: URL(fileURLWithPath: out))
print("ok", data.count)
