import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const tokens = readFileSync(new URL('../styles/exe-design-tokens.css', import.meta.url), 'utf8')
const [light, dark] = tokens.split('.dark')

function readColor(section: string, name: string): string {
  const color = section.match(new RegExp(`--exe-${name}: (#[0-9a-f]{6});`))?.[1]
  if (!color) throw new Error(`Missing color token: ${name}`)
  return color
}

function luminance(color: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const channel = parseInt(color.slice(offset, offset + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722
}

function contrast(first: string, second: string): number {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (values[0]! + 0.05) / (values[1]! + 0.05)
}

describe('Exe visual tokens', () => {
  it('keeps text readable on shared surfaces in both themes', () => {
    for (const theme of [light!, dark!]) {
      for (const foreground of ['ink', 'muted', 'accent']) {
        expect(
          contrast(readColor(theme, foreground), readColor(theme, 'surface'))
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  it('keeps action and offer text readable on their backgrounds', () => {
    for (const [foreground, backgrounds] of [
      ['action-text', ['action-top', 'action-bottom']],
      ['offer-text', ['offer-top', 'offer-bottom']],
      ['offer-amount', ['offer-top', 'offer-bottom']],
    ] as const) {
      for (const background of backgrounds) {
        expect(
          contrast(readColor(light!, foreground), readColor(light!, background))
        ).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
