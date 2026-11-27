import { useEffect, useRef } from "react"

interface UseStreamWatchdogParams {
    /** useChat status ("submitted" | "streaming" | "ready" | "error" | ...) */
    status: string
    /**
     * Anything that changes when stream activity happens (e.g. the messages
     * array). Every change resets the silence clock.
     */
    activityKey: unknown
    /** Called once when the stream has been silent past the limit. */
    onTimeout: () => void
    /** Silence allowed while waiting for the first byte (model thinking). */
    submittedTimeoutMs?: number
    /** Silence allowed mid-stream before declaring the connection dead. */
    streamingTimeoutMs?: number
    /** How often the silence clock is checked. */
    checkIntervalMs?: number
}

const DEFAULT_SUBMITTED_TIMEOUT_MS = 180_000
const DEFAULT_STREAMING_TIMEOUT_MS = 60_000
const DEFAULT_CHECK_INTERVAL_MS = 5_000

/**
 * Detects a silently stalled chat stream. A hung connection (e.g. the
 * gateway resetting an HTTP/2 stream half-open) never fires onError and
 * never delivers more chunks — without this the UI spins forever with no
 * feedback. When silence exceeds the limit, onTimeout fires exactly once
 * per request so the caller can stop the request and tell the user.
 */
export function useStreamWatchdog({
    status,
    activityKey,
    onTimeout,
    submittedTimeoutMs = DEFAULT_SUBMITTED_TIMEOUT_MS,
    streamingTimeoutMs = DEFAULT_STREAMING_TIMEOUT_MS,
    checkIntervalMs = DEFAULT_CHECK_INTERVAL_MS,
}: UseStreamWatchdogParams) {
    const lastActivityRef = useRef(Date.now())
    const firedRef = useRef(false)
    // Keep the latest callback without re-arming the interval every render
    const onTimeoutRef = useRef(onTimeout)
    onTimeoutRef.current = onTimeout

    // Every activity resets the silence clock
    // biome-ignore lint/correctness/useExhaustiveDependencies: activityKey is the reset signal itself
    useEffect(() => {
        lastActivityRef.current = Date.now()
    }, [activityKey])

    useEffect(() => {
        if (status !== "submitted" && status !== "streaming") {
            firedRef.current = false
            return
        }

        const interval = setInterval(() => {
            if (firedRef.current) return
            const silentFor = Date.now() - lastActivityRef.current
            const limit =
                status === "submitted" ? submittedTimeoutMs : streamingTimeoutMs
            if (silentFor >= limit) {
                firedRef.current = true
                onTimeoutRef.current()
            }
        }, checkIntervalMs)

        return () => clearInterval(interval)
    }, [status, submittedTimeoutMs, streamingTimeoutMs, checkIntervalMs])
}
