import AppKit
let args = CommandLine.arguments
let src = args[1], out = args[2]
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
NSColor(calibratedRed: 0.06, green: 0.063, blue: 0.067, alpha: 0.38).setFill()
NSRect(x: 0, y: 0, width: W, height: H).fill(using: .sourceOver)
let grad = NSGradient(colors: [NSColor(calibratedWhite: 0.05, alpha: 0.0), NSColor(calibratedWhite: 0.05, alpha: 0.55)])!
grad.draw(in: NSRect(x: 0, y: 0, width: W, height: H), angle: 90)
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
// BD mark
let box: CGFloat = 92
let bx = (W - box) / 2, by: CGFloat = 372
gold.setStroke()
let r = NSBezierPath(rect: NSRect(x: bx, y: by, width: box, height: box)); r.lineWidth = 2; r.stroke()
let didot = NSFont(name: "Didot", size: 40)!
centered("BD", font: didot, color: goldLight, kern: 2, y: by + 22)
centered("PRIVATE VILLA CLUB", font: NSFont(name: "Didot", size: 58)!, color: .white, kern: 9, y: 262)
centered("PRIVATE HOLIDAY MEMBERSHIP", font: NSFont(name: "Avenir Next Medium", size: 17)!, color: goldLight, kern: 6, y: 226)
// thin rule
gold.setFill(); NSRect(x: (W - 64) / 2, y: 190, width: 64, height: 1.5).fill()
centered("Villanız. Tatiliniz. Kulübünüz.", font: NSFont(name: "Didot Italic", size: 34)!, color: NSColor(calibratedWhite: 1, alpha: 0.95), kern: 0.5, y: 118)
centered("KALKAN · TÜRKİYE", font: NSFont(name: "Avenir Next Demi Bold", size: 14)!, color: NSColor(calibratedWhite: 1, alpha: 0.8), kern: 5, y: 70)
NSGraphicsContext.restoreGraphicsState()
let data = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.86])!
try! data.write(to: URL(fileURLWithPath: out))
print("ok", data.count)
