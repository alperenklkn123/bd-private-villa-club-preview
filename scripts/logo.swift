// Cuts the client's logo (gold on charcoal JPG) into transparent PNGs and icons.
// Usage: swift scripts/logo.swift design/logo-original.jpg public
import AppKit

let args = CommandLine.arguments
let src = args[1], outDir = args[2]
guard let srcData = try? Data(contentsOf: URL(fileURLWithPath: src)),
      let srcRep = NSBitmapImageRep(data: srcData) else { fatalError("cannot read \(src)") }
let W = srcRep.pixelsWide, H = srcRep.pixelsHigh

// Redraw into a known RGBA8 layout (row 0 = top).
func blank(_ w: Int, _ h: Int) -> NSBitmapImageRep {
  NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4,
                   hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: w * 4, bitsPerPixel: 32)!
}
let rgba = blank(W, H)
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rgba)
srcRep.draw(in: NSRect(x: 0, y: 0, width: W, height: H))
NSGraphicsContext.restoreGraphicsState()
let px = rgba.bitmapData!

// Background colour: average of the four corner patches.
var bg = [0.0, 0.0, 0.0]; var n = 0.0
for (cx, cy) in [(0, 0), (W - 40, 0), (0, H - 40), (W - 40, H - 40)] {
  for y in cy..<cy + 40 { for x in cx..<cx + 40 {
    let i = (y * W + x) * 4
    for c in 0..<3 { bg[c] += Double(px[i + c]) }; n += 1
  } }
}
bg = bg.map { $0 / n }
print("bg", bg.map { Int($0) })

// Alpha from how far red rises above the background (gold is red-heavy, the charcoal is neutral).
let out = blank(W, H)
let o = out.bitmapData!
var alpha = [Double](repeating: 0, count: W * H)
for y in 0..<H { for x in 0..<W {
  let i = (y * W + x) * 4
  let r = Double(px[i]), g = Double(px[i + 1]), b = Double(px[i + 2])
  var a = (r - bg[0] - 10) / 120
  a = min(1, max(0, a))
  alpha[y * W + x] = a
  if a <= 0 { o[i] = 0; o[i + 1] = 0; o[i + 2] = 0; o[i + 3] = 0; continue }
  // un-blend from the background so edges keep a true gold colour
  let rr = min(255, max(0, bg[0] + (r - bg[0]) / a))
  let gg = min(255, max(0, bg[1] + (g - bg[1]) / a))
  let bb = min(255, max(0, bg[2] + (b - bg[2]) / a))
  // premultiplied storage
  o[i] = UInt8(rr * a); o[i + 1] = UInt8(gg * a); o[i + 2] = UInt8(bb * a); o[i + 3] = UInt8(a * 255)
} }

// A deeper gold for light backgrounds (the embossed highlights wash out on white).
let ink = blank(W, H)
let k = ink.bitmapData!
for i in stride(from: 0, to: W * H * 4, by: 4) {
  k[i] = UInt8(Double(o[i]) * 0.74); k[i + 1] = UInt8(Double(o[i + 1]) * 0.7); k[i + 2] = UInt8(Double(o[i + 2]) * 0.62)
  k[i + 3] = o[i + 3]
}

// Row groups separated by empty rows.
func rowHas(_ y: Int) -> Bool { for x in 0..<W where alpha[y * W + x] > 0.3 { return true }; return false }
var groups: [(Int, Int)] = []
var start = -1
for y in 0..<H {
  let has = rowHas(y)
  if has && start < 0 { start = y }
  if !has && start >= 0 { groups.append((start, y - 1)); start = -1 }
}
groups = groups.filter { $0.1 - $0.0 > 3 }
print("groups", groups)
func cols(_ y0: Int, _ y1: Int) -> (Int, Int) {
  var x0 = W, x1 = 0
  for y in y0...y1 { for x in 0..<W where alpha[y * W + x] > 0.3 { x0 = min(x0, x); x1 = max(x1, x) } }
  return (x0, x1)
}

// Crop a region of `rep` and scale it to a target size, with padding, into a PNG.
func export(_ rep: NSBitmapImageRep, _ rect: NSRect, _ tw: Int, _ th: Int, _ pad: CGFloat, _ fill: NSColor?, _ name: String) {
  let dst = blank(tw, th)
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: dst)
  NSGraphicsContext.current!.imageInterpolation = .high
  if let fill { fill.setFill(); NSRect(x: 0, y: 0, width: tw, height: th).fill() }
  let img = NSImage(size: NSSize(width: W, height: H)); img.addRepresentation(rep)
  // AppKit images are bottom-up: flip the crop rectangle
  let from = NSRect(x: rect.minX, y: CGFloat(H) - rect.maxY, width: rect.width, height: rect.height)
  let s = min((CGFloat(tw) - 2 * pad) / rect.width, (CGFloat(th) - 2 * pad) / rect.height)
  let dw = rect.width * s, dh = rect.height * s
  img.draw(in: NSRect(x: (CGFloat(tw) - dw) / 2, y: (CGFloat(th) - dh) / 2, width: dw, height: dh), from: from, operation: .sourceOver, fraction: 1)
  NSGraphicsContext.restoreGraphicsState()
  let data = dst.representation(using: .png, properties: [:])!
  try! data.write(to: URL(fileURLWithPath: "\(outDir)/\(name)"))
  print(name, tw, "x", th, data.count, "bytes")
}

let first = groups.first!, last = groups.last!
let (mx0, mx1) = cols(first.0, first.1)
var (fx0, fx1) = (W, 0)
for g in groups { let c = cols(g.0, g.1); fx0 = min(fx0, c.0); fx1 = max(fx1, c.1) }
let markRect = NSRect(x: mx0, y: first.0, width: mx1 - mx0 + 1, height: first.1 - first.0 + 1)
let fullRect = NSRect(x: fx0, y: first.0, width: fx1 - fx0 + 1, height: last.1 - first.0 + 1)
print("mark", markRect, "full", fullRect)

// Transparent site logos (2x the largest display size).
let mh = 220, mw = Int((markRect.width / markRect.height * 220).rounded())
export(out, markRect, mw + 8, mh + 8, 4, nil, "brand/logo-mark.png")
let fw = 640, fh = Int((fullRect.height / fullRect.width * 640).rounded())
export(out, fullRect, fw + 8, fh + 8, 4, nil, "brand/logo.png")
export(ink, markRect, mw + 8, mh + 8, 4, nil, "brand/logo-mark-ink.png")
export(ink, fullRect, fw + 8, fh + 8, 4, nil, "brand/logo-ink.png")

// Icons: the mark on the logo's own charcoal.
let charcoal = NSColor(calibratedRed: CGFloat(bg[0] / 255), green: CGFloat(bg[1] / 255), blue: CGFloat(bg[2] / 255), alpha: 1)
export(out, markRect, 180, 180, 26, charcoal, "apple-touch-icon.png")
export(out, markRect, 64, 64, 6, charcoal, "favicon.png")
export(out, markRect, 512, 512, 72, charcoal, "brand/logo-icon-512.png")
