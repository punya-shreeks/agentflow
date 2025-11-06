"use client"

import { useEffect, useRef, useState } from "react"

export default function GeoPage() {
  const divRef = useRef<HTMLDivElement | null>(null)
  const [msg, setMsg] = useState("Loading map…")

  useEffect(() => {
    (async () => {
      try {
        const L: any = await import("leaflet")
        if (!divRef.current) return
        const map = L.map(divRef.current).setView([37.7749, -122.4194], 10)
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
        }).addTo(map)
        setMsg("")
      } catch (e) {
        setMsg("Install leaflet: npm i leaflet (showing placeholder)")
      }
    })()
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Geo-mapping Visualization</h1>
      <div className="h-[320px] border rounded-lg bg-muted relative">
        <div ref={divRef} className="absolute inset-0" />
        {msg && <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">{msg}</div>}
      </div>
    </div>
  )
}
