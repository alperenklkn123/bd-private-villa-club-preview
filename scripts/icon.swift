import AppKit
let out = CommandLine.arguments[1]
let S: CGFloat = 180
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(S), pixelsHigh: Int(S), bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
NSColor(calibratedRed: 0.11, green: 0.114, blue: 0.122, alpha: 1).setFill()
NSRect(x: 0, y: 0, width: S, height: S).fill()
let gold = NSColor(calibratedRed: 0.722, green: 0.592, blue: 0.353, alpha: 1)
gold.setStroke()
let r = NSBezierPath(rect: NSRect(x: 30, y: 30, width: 120, height: 120)); r.lineWidth = 2.5; r.stroke()
let p = NSMutableParagraphStyle(); p.alignment = .center
let s = NSAttributedString(string: "BD", attributes: [.font: NSFont(name: "Didot", size: 56)!, .foregroundColor: NSColor(calibratedRed: 0.851, green: 0.769, blue: 0.604, alpha: 1), .kern: 2, .paragraphStyle: p])
let h = s.size().height
s.draw(in: NSRect(x: 0, y: (S - h) / 2 - 2, width: S, height: h + 4))
NSGraphicsContext.restoreGraphicsState()
try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: out))
print("ok")
