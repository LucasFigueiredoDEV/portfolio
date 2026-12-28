import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const client = () => true
const server = () => false

// Keep the first browser render identical to the HTML generated at build time.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server)
}
