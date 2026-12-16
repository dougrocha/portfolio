"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * A silent, looping demo. It plays while it is on screen, unless the visitor
 * paused it or prefers less motion.
 */
export function DemoVideo({
  className,
  ...props
}: {
  src: string
  poster: string
  width: number
  height: number
  "aria-label": string
  /** Styles the video's frame. */
  className?: string
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const pausedRef = React.useRef(false)
  const [playing, setPlaying] = React.useState(false)

  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    pausedRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) video.pause()
        // Browsers can refuse to start a video. The button still works.
        else if (!pausedRef.current) video.play().catch(() => {})
      },
      { threshold: 0.25 }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  function toggle() {
    const video = videoRef.current
    if (!video) return
    pausedRef.current = !video.paused
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <video
        ref={videoRef}
        {...props}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={cn("h-auto w-full", className)}
      />
      <button type="button" onClick={toggle} className="quiet-link text-sm">
        {playing ? "Pause video" : "Play video"}
      </button>
    </div>
  )
}
