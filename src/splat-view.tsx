import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { SparkRenderer, SplatMesh } from "@sparkjsdev/spark"




// Where the scene starts: at the source camera, the way single-photo methods such as SHARP
// save it (OpenCV axes: the camera at the origin, looking down +z, with y pointing down).
// The field of view is a typical phone photo's; the view fits it inside the screen.
const SOURCE_FOV = { horizontal: 60, vertical: 47 }
// How far the camera may turn away from the start, in radians, before the view stops.
const TURN = { side: 0.5, updown: 0.35 }

type Status = { state: "loading"; got: number; total: number } | { state: "ready" } | { state: "failed" }

function fitFov(aspect: number) {
  const tan = (deg: number) => Math.tan((deg * Math.PI) / 360)
  const vertical = Math.max(tan(SOURCE_FOV.vertical), tan(SOURCE_FOV.horizontal) / aspect)
  return (Math.atan(vertical) * 360) / Math.PI
}

// The median depth in front of the camera, from every 64th splat: the point the camera turns around.
function focusDepth(mesh: SplatMesh) {
  const depths: number[] = []
  mesh.forEachSplat((index, center) => {
    if (index % 64 === 0 && center.z > 0) depths.push(center.z)
  })
  depths.sort((a, b) => a - b)
  return depths.length ? depths[Math.floor(depths.length / 2)] : 2
}

async function fetchBytes(url: string, onProgress: (got: number, total: number) => void) {
  const response = await fetch(url)
  if (!response.ok || !response.body) throw new Error(String(response.status))
  const total = Number(response.headers.get("content-length") ?? 0)
  const chunks: Uint8Array[] = []
  let got = 0
  const reader = response.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    got += value.byteLength
    onProgress(got, total)
  }
  const bytes = new Uint8Array(got)
  let at = 0
  for (const chunk of chunks) {
    bytes.set(chunk, at)
    at += chunk.byteLength
  }
  return bytes
}

const mb = (bytes: number) => (bytes / 1024 / 1024).toFixed(1)

/** One splat file on a full-screen canvas: drag to turn, pinch or scroll to zoom, two fingers or right drag to pan. */
export default function SplatView({ path, reset }: { path: string; reset: number }) {
  const host = useRef<HTMLDivElement>(null)
  const restart = useRef<() => void>(() => {})
  const [status, setStatus] = useState<Status>({ state: "loading", got: 0, total: 0 })

  useEffect(() => restart.current(), [reset])

  useEffect(() => {
    const element = host.current!
    let stopped = false
    // A clear canvas, so the page color shows behind the splat.
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    element.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.add(new SparkRenderer({ renderer }))
    const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 1000)
    camera.up.set(0, -1, 0)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true

    function resize() {
      const { clientWidth: width, clientHeight: height } = element
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.fov = fitFov(camera.aspect)
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)

    function startView(depth: number) {
      controls.minAzimuthAngle = -Infinity
      controls.maxAzimuthAngle = Infinity
      controls.minPolarAngle = 0
      controls.maxPolarAngle = Math.PI
      camera.position.set(0, 0, 0)
      controls.target.set(0, 0, depth)
      controls.update()
      const azimuth = controls.getAzimuthalAngle()
      const polar = controls.getPolarAngle()
      controls.minAzimuthAngle = azimuth - TURN.side
      controls.maxAzimuthAngle = azimuth + TURN.side
      controls.minPolarAngle = polar - TURN.updown
      controls.maxPolarAngle = polar + TURN.updown
      controls.minDistance = depth * 0.25
      controls.maxDistance = depth * 1.6
      controls.update()
    }

    const name = path.split("/").pop()!
    fetchBytes(`/api/files/content?path=${encodeURIComponent(path)}`, (got, total) => !stopped && setStatus({ state: "loading", got, total }))
      .then(async bytes => {
        const mesh = new SplatMesh({ fileBytes: bytes, fileName: name })
        await mesh.initialized
        if (stopped) return mesh.dispose()
        scene.add(mesh)
        const depth = focusDepth(mesh)
        restart.current = () => startView(depth)
        startView(depth)
        renderer.setAnimationLoop(() => {
          controls.update()
          renderer.render(scene, camera)
        })
        setStatus({ state: "ready" })
      })
      .catch(() => !stopped && setStatus({ state: "failed" }))

    return () => {
      stopped = true
      restart.current = () => {}
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controls.dispose()
      scene.traverse(object => (object as Partial<SplatMesh>).dispose?.())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [path])

  return (
    <div className="fixed inset-0 bg-background">
      <div ref={host} className="size-full touch-none" />
      {status.state !== "ready" && (
        <p role="status" className="absolute inset-0 flex items-center justify-center text-muted-foreground tabular-nums">
          {status.state === "failed" ? "Could not open this file as a splat" : status.total ? `Loading ${mb(status.got)} / ${mb(status.total)} MB` : "Loading"}
        </p>
      )}
    </div>
  )
}
