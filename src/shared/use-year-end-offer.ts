'use client'

import { useSyncExternalStore } from 'react'
import { isYearEndOfferActive, OFFER_END } from './year-end-offer'

function subscribeToOffer(onChange: () => void) {
  const remaining = Date.parse(OFFER_END) - Date.now()
  if (remaining <= 0) return () => {}
  const timer = window.setTimeout(onChange, Math.min(remaining, 2_147_483_647))
  return () => window.clearTimeout(timer)
}

export function useYearEndOffer() {
  return useSyncExternalStore(subscribeToOffer, isYearEndOfferActive, () => false)
}
