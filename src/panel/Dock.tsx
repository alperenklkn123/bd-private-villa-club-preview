import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** What needs a decision sits at the bottom of the screen, in reach of the thumb (#dock in Panel.tsx). */
export function Dock({ children }: { children: ReactNode }) {
  const place = document.getElementById('dock')
  return place && createPortal(children, place)
}
