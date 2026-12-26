"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

interface LandingSceneProps {
  darkMode: boolean
  burstTrigger?: number
}

export function LandingScene({ darkMode, burstTrigger = 0 }: LandingSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const darkRef = useRef(darkMode)
  const burstRef = useRef(0)

  useEffect(() => {
    darkRef.current = darkMode
  }, [darkMode])

  useEffect(() => {
    if (burstTrigger > 0) {
      burstRef.current = 1
    }
  }, [burstTrigger])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      return
    }

    const width = container.clientWidth || window.innerWidth
    const height = container.clientHeight || window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0.35, 6.4)

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.9)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2)
    keyLight.position.set(3.5, 5, 4.5)
    scene.add(keyLight)

    const rimCyan = new THREE.PointLight(0x5eead4, 6.5, 16)
    rimCyan.position.set(-4.2, 1.5, 2.2)
    scene.add(rimCyan)

    const rimPink = new THREE.PointLight(0xe879f9, 5.5, 16)
    rimPink.position.set(4.2, -1.0, 2.5)
    scene.add(rimPink)

    const underFill = new THREE.PointLight(0xffc53d, 2.8, 12)
    underFill.position.set(0, -3.2, 2.0)
    scene.add(underFill)

    // Perspective Grid Floor
    const grid = new THREE.GridHelper(28, 28, 0x6b5ce7, 0x3b2f7a)
    grid.position.y = -2.15
    const gridMat = grid.material as THREE.Material
    gridMat.transparent = true
    gridMat.opacity = darkRef.current ? 0.42 : 0.22
    scene.add(grid)

    // Cute 3D Lavender Mascot (dome body + ears + glossy eyes + floating feet)
    const mascot = new THREE.Group()
    mascot.position.set(0, 0.15, 0)
    scene.add(mascot)

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xb7a4ff,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      iridescence: 0.35,
      iridescenceIOR: 1.3,
    })

    const domeGeo = new THREE.SphereGeometry(
      1.12,
      48,
      32,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.54
    )
    const dome = new THREE.Mesh(domeGeo, bodyMat)
    dome.scale.set(1.06, 1.0, 0.96)
    dome.position.y = -0.18
    mascot.add(dome)

    const baseCapGeo = new THREE.CylinderGeometry(1.18, 1.05, 0.22, 48)
    const baseCap = new THREE.Mesh(baseCapGeo, bodyMat)
    baseCap.scale.set(1.0, 1, 0.92)
    baseCap.position.y = -0.32
    mascot.add(baseCap)

    const earGeo = new THREE.CapsuleGeometry(0.18, 0.48, 12, 24)
    const leftEar = new THREE.Mesh(earGeo, bodyMat)
    leftEar.position.set(-0.26, 1.04, -0.02)
    leftEar.rotation.z = 0.2
    leftEar.rotation.x = -0.08
    mascot.add(leftEar)

    const rightEar = new THREE.Mesh(earGeo, bodyMat)
    rightEar.position.set(0.28, 1.06, 0.04)
    rightEar.rotation.z = -0.26
    rightEar.rotation.x = 0.06
    mascot.add(rightEar)

    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x15131a,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    })
    const eyeGeo = new THREE.SphereGeometry(0.115, 24, 24)
    const leftEyeBase = new THREE.Vector3(-0.28, 0.26, 0.98)
    const rightEyeBase = new THREE.Vector3(0.18, 0.26, 1.02)
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat)
    leftEye.scale.set(0.85, 1.45, 0.7)
    leftEye.position.copy(leftEyeBase)
    mascot.add(leftEye)

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat)
    rightEye.scale.set(0.85, 1.45, 0.7)
    rightEye.position.copy(rightEyeBase)
    mascot.add(rightEye)

    const footGeo = new THREE.CapsuleGeometry(0.15, 0.18, 10, 20)
    const leftFoot = new THREE.Mesh(footGeo, bodyMat)
    leftFoot.position.set(-0.34, -0.92, 0.16)
    leftFoot.rotation.z = 0.08
    mascot.add(leftFoot)

    const rightFoot = new THREE.Mesh(footGeo, bodyMat)
    rightFoot.position.set(0.26, -0.94, 0.22)
    rightFoot.rotation.z = -0.08
    mascot.add(rightFoot)

    // Floating side accents (mint sphere, mustard torus, tomato prism)
    const mintSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 36, 36),
      new THREE.MeshPhysicalMaterial({
        color: 0x7fd4b5,
        roughness: 0.2,
        clearcoat: 0.9,
      })
    )
    mintSphere.position.set(-2.95, -1.2, 0.6)
    scene.add(mintSphere)

    const knot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.32, 0.11, 80, 16),
      new THREE.MeshPhysicalMaterial({
        color: 0xffc53d,
        roughness: 0.22,
        metalness: 0.15,
        clearcoat: 0.85,
      })
    )
    knot.position.set(2.8, 1.15, -0.4)
    scene.add(knot)

    // Exploding Iridescent Cube Tunnel Ring (intro + interactive burst)
    const cubeGroup = new THREE.Group()
    scene.add(cubeGroup)

    const cubeGeo = new THREE.BoxGeometry(0.68, 0.68, 0.68)
    const edgeGeo = new THREE.EdgesGeometry(cubeGeo)
    const cubeFaceMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f0e17,
      roughness: 0.15,
      metalness: 0.65,
      iridescence: 1.0,
      iridescenceIOR: 1.6,
    })

    interface TunnelCube {
      mesh: THREE.Group
      angle: number
      ring: number
      baseRadius: number
      rotSpeedX: number
      rotSpeedY: number
    }

    const cubes: TunnelCube[] = []
    const edgeColors = [0x38bdf8, 0xe879f9, 0x7fd4b5, 0xffc53d]

    for (let ring = 0; ring < 2; ring++) {
      const count = ring === 0 ? 14 : 18
      const baseRadius = ring === 0 ? 3.55 : 4.65
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + ring * 0.22
        const holder = new THREE.Group()
        const box = new THREE.Mesh(cubeGeo, cubeFaceMat)
        const wire = new THREE.LineSegments(
          edgeGeo,
          new THREE.LineBasicMaterial({
            color: edgeColors[(i + ring) % edgeColors.length],
            transparent: true,
            opacity: 0.72,
          })
        )
        holder.add(box)
        holder.add(wire)
        cubeGroup.add(holder)

        cubes.push({
          mesh: holder,
          angle,
          ring,
          baseRadius,
          rotSpeedX: (Math.random() - 0.5) * 0.8,
          rotSpeedY: (Math.random() - 0.5) * 0.8,
        })
      }
    }

    // Mouse parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true })

    const onResize = () => {
      if (!container || !renderer) return
      const w = container.clientWidth || window.innerWidth
      const h = container.clientHeight || window.innerHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener("resize", onResize)

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches

    let introProgress = reducedMotion ? 1 : 0
    let rafId = 0
    const startTime = performance.now()
    let prevTime = startTime

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      const now = performance.now()
      const dt = Math.min((now - prevTime) / 1000, 0.05)
      prevTime = now
      const elapsed = (now - startTime) / 1000

      if (!reducedMotion) {
        introProgress = Math.min(1, introProgress + dt * 0.85)
      }
      const easeOut = 1 - Math.pow(1 - introProgress, 3)

      // Smooth pointer follow
      pointer.x += (pointer.targetX - pointer.x) * 0.11
      pointer.y += (pointer.targetY - pointer.y) * 0.11

      // Mascot bob & look toward cursor
      mascot.position.y = 0.14 + Math.sin(elapsed * 2.1) * 0.11
      mascot.rotation.y = pointer.x * 0.42 + Math.sin(elapsed * 0.7) * 0.08
      mascot.rotation.x = -pointer.y * 0.2

      // Eyes track cursor for a subtle lively gaze
      const eyeShiftX = pointer.x * 0.045
      const eyeShiftY = pointer.y * 0.032
      leftEye.position.set(
        leftEyeBase.x + eyeShiftX,
        leftEyeBase.y + eyeShiftY,
        leftEyeBase.z
      )
      rightEye.position.set(
        rightEyeBase.x + eyeShiftX,
        rightEyeBase.y + eyeShiftY,
        rightEyeBase.z
      )
      leftFoot.position.y = -0.92 + Math.sin(elapsed * 2.1 + 0.6) * 0.05
      rightFoot.position.y = -0.94 + Math.sin(elapsed * 2.1 + 1.4) * 0.05

      // Side accents
      mintSphere.position.y = -1.2 + Math.sin(elapsed * 1.4) * 0.14
      knot.rotation.x = elapsed * 0.55
      knot.rotation.y = elapsed * 0.4
      knot.position.y = 1.15 + Math.cos(elapsed * 1.5) * 0.12

      // Cube tunnel burst / idle orbit
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.2)
      }
      const extraSpread = burstRef.current * 1.6

      cubes.forEach((c) => {
        const radius =
          (0.65 + (c.baseRadius - 0.65) * easeOut) + extraSpread
        const zOffset =
          (1 - easeOut) * 3.4 - c.ring * 1.15 + Math.sin(elapsed + c.angle) * 0.15
        c.mesh.position.set(
          Math.cos(c.angle + elapsed * 0.07 * (c.ring === 0 ? 1 : -1)) * radius,
          Math.sin(c.angle + elapsed * 0.07 * (c.ring === 0 ? 1 : -1)) *
            (radius * 0.66),
          zOffset
        )
        c.mesh.rotation.x += dt * c.rotSpeedX
        c.mesh.rotation.y += dt * c.rotSpeedY
        const s = 0.75 + 0.25 * easeOut
        c.mesh.scale.setScalar(s)
      })

      // Camera subtle parallax & theme-aware grid opacity
      camera.position.x = pointer.x * 0.32
      camera.position.y = 0.35 + pointer.y * 0.2
      camera.lookAt(0, 0.05, 0)

      gridMat.opacity = darkRef.current ? 0.42 : 0.22

      renderer?.render(scene, camera)
    }

    animate()

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("resize", onResize)

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose()
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })

      if (renderer) {
        renderer.dispose()
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement)
        }
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="landing-canvas-wrap"
      aria-hidden="true"
    />
  )
}
