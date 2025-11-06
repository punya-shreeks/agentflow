"use client"

import { useEffect, useRef, useState } from "react"

export default function ThreeDPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [msg, setMsg] = useState("Loading 3D preview…")

  useEffect(() => {
    let frame = 0
    let renderer: any, scene: any, camera: any, cube: any
    (async () => {
      try {
        const THREE: any = await import("three")
        if (!canvasRef.current) return
        renderer = new THREE.WebGLRenderer({ antialias: true, canvas: canvasRef.current })
        const width = canvasRef.current.parentElement?.clientWidth || 640
        const height = 320
        renderer.setSize(width, height)
        scene = new THREE.Scene()
        camera = new THREE.PerspectiveCamera(70, width / height, 0.01, 10)
        camera.position.z = 1.5
        const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5)
        const material = new THREE.MeshNormalMaterial()
        cube = new THREE.Mesh(geometry, material)
        scene.add(cube)
        setMsg("")
        const animate = () => {
          frame = requestAnimationFrame(animate)
          cube.rotation.x += 0.01
          cube.rotation.y += 0.015
          renderer.render(scene, camera)
        }
        animate()
      } catch (e) {
        setMsg("Install three: npm i three (falling back to placeholder)")
      }
    })()
    return () => {
      if (frame) cancelAnimationFrame(frame)
      renderer?.dispose?.()
    }
  }, [])

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">3D Project Visualization</h1>
      <div className="h-[320px] border rounded-lg bg-background flex items-center justify-center relative">
        <canvas ref={canvasRef} className="absolute inset-0" />
        {msg && <div className="text-sm text-muted-foreground z-10">{msg}</div>}
      </div>
    </div>
  )
}
