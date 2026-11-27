import { renderHook } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { useStreamWatchdog } from "@/hooks/use-stream-watchdog"

describe("useStreamWatchdog", () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })
    afterEach(() => {
        vi.useRealTimers()
    })

    function setup(initial: { status: string; activityKey?: unknown }) {
        const onTimeout = vi.fn()
        const hook = renderHook(
            (props: { status: string; activityKey: unknown }) =>
                useStreamWatchdog({
                    status: props.status,
                    activityKey: props.activityKey,
                    onTimeout,
                    submittedTimeoutMs: 10_000,
                    streamingTimeoutMs: 5_000,
                    checkIntervalMs: 1_000,
                }),
            {
                initialProps: {
                    status: initial.status,
                    activityKey: initial.activityKey ?? 0,
                },
            },
        )
        return { onTimeout, hook }
    }

    it("fires when a streaming response goes silent past the limit", () => {
        const { onTimeout } = setup({ status: "streaming" })

        vi.advanceTimersByTime(5_500)
        expect(onTimeout).toHaveBeenCalledTimes(1)
    })

    it("stays quiet while chunks keep arriving", () => {
        const { onTimeout, hook } = setup({ status: "streaming" })

        // Simulate deltas every 4s for 20s — each one resets the clock
        for (let i = 1; i <= 5; i++) {
            vi.advanceTimersByTime(4_000)
            hook.rerender({ status: "streaming", activityKey: i })
        }
        expect(onTimeout).not.toHaveBeenCalled()

        // Now the stream dies
        vi.advanceTimersByTime(5_500)
        expect(onTimeout).toHaveBeenCalledTimes(1)
    })

    it("allows a longer thinking pause before the first byte", () => {
        const { onTimeout } = setup({ status: "submitted" })

        // 8s of silence: over the streaming limit but fine while submitted
        vi.advanceTimersByTime(8_000)
        expect(onTimeout).not.toHaveBeenCalled()

        vi.advanceTimersByTime(2_500)
        expect(onTimeout).toHaveBeenCalledTimes(1)
    })

    it("fires only once per request", () => {
        const { onTimeout } = setup({ status: "streaming" })

        vi.advanceTimersByTime(20_000)
        expect(onTimeout).toHaveBeenCalledTimes(1)
    })

    it("re-arms for the next request after the stream ends", () => {
        const { onTimeout, hook } = setup({ status: "streaming" })

        vi.advanceTimersByTime(5_500)
        expect(onTimeout).toHaveBeenCalledTimes(1)

        // Request ends, then a new one starts and stalls too
        hook.rerender({ status: "ready", activityKey: 1 })
        vi.advanceTimersByTime(10_000)
        hook.rerender({ status: "streaming", activityKey: 2 })
        vi.advanceTimersByTime(5_500)
        expect(onTimeout).toHaveBeenCalledTimes(2)
    })

    it("never fires when idle", () => {
        const { onTimeout } = setup({ status: "ready" })
        vi.advanceTimersByTime(60_000)
        expect(onTimeout).not.toHaveBeenCalled()
    })
})
