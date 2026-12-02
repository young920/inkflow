// Shared post-display VLM validation loop.
//
// Extracted from useDiagramToolHandlers so both display_diagram (draw.io)
// and display_excalidraw can run the same screenshot → validate → retry
// pipeline. The retry mechanics live in chat-panel's sendAutomaticallyWhen
// (tool output-error → auto resend); this module only drives capture,
// validation state, and the tool outputs that feed it.
//
// Return contract: the boolean is "the caller must still emit its own
// success output". Most branches return true (validation is advisory and
// must never swallow the success); the invalid-retry and retries-exhausted
// branches return false because they write their own tool output.

import type { ValidationState } from "@/components/chat/ValidationCard"
import type { ValidationResult } from "@/lib/diagram-validator"
import { formatValidationFeedback } from "@/lib/diagram-validator"

export type AddToolOutputSuccess = {
    tool: string
    toolCallId: string
    state?: "output-available"
    output: string
    errorText?: undefined
}

export type AddToolOutputError = {
    tool: string
    toolCallId: string
    state: "output-error"
    output?: undefined
    errorText: string
}

export type AddToolOutputParams = AddToolOutputSuccess | AddToolOutputError

export type AddToolOutputFn = (params: AddToolOutputParams) => void

// Type for the validation function passed from useValidateDiagram hook
export type ValidateDiagramFn = (
    imageData: string,
    sessionId?: string,
) => Promise<ValidationResult>

export const MAX_VALIDATION_RETRIES = 3

export const DEFAULT_EXHAUSTED_OUTPUT =
    "Diagram displayed (validation issues noted but max retries reached)."

const DEBUG = process.env.NODE_ENV === "development"

export interface RunPostDisplayValidationParams {
    /** Tool name for addToolOutput — must match the tool the model called so hasToolErrors auto-retry matches. */
    toolName: string
    toolCallId: string
    capture?: () => Promise<string | null>
    validate?: ValidateDiagramFn
    enableVlmValidation: boolean
    sessionId?: string
    /** Shared per-toolCallId retry counters (the hook's validationRetryCountRef.current). */
    retryCounts: Map<string, number>
    onValidationStateChange?: (
        toolCallId: string,
        state: ValidationState,
    ) => void
    addToolOutput: AddToolOutputFn
    /** Success output used when retries are exhausted (asymmetric: written here, caller skips its own). */
    exhaustedOutput?: string
}

function log(message: string): void {
    if (DEBUG) {
        console.log(message)
    }
}

export async function runPostDisplayValidation(
    params: RunPostDisplayValidationParams,
): Promise<boolean> {
    const {
        toolName,
        toolCallId,
        capture,
        validate,
        enableVlmValidation,
        sessionId,
        retryCounts,
        onValidationStateChange,
        addToolOutput,
        exhaustedOutput = DEFAULT_EXHAUSTED_OUTPUT,
    } = params

    const updateState = (
        status: ValidationState["status"],
        options?: Omit<ValidationState, "status">,
    ) => {
        onValidationStateChange?.(toolCallId, { status, ...options })
    }

    if (!enableVlmValidation || !capture || !validate) {
        return true
    }

    let capturedPngData: string | null = null
    try {
        // Notify UI that we're starting capture
        updateState("capturing")

        // Small delay (100ms) to allow diagram rendering to complete before capture.
        // This is a best-effort heuristic and may need adjustment for complex diagrams or slower devices.
        await new Promise((resolve) => setTimeout(resolve, 100))

        capturedPngData = await capture()
        if (!capturedPngData) {
            // Capture failed (wrong canvas / empty scene / timeout) — skip validation
            updateState("skipped")
            return true
        }

        log(`[${toolName}] Captured PNG for validation`)

        const retryCount = retryCounts.get(toolCallId) || 0

        // Notify UI that we're validating (include the image)
        updateState("validating", {
            attempt: retryCount + 1,
            maxAttempts: MAX_VALIDATION_RETRIES,
            imageData: capturedPngData,
        })

        const result = await validate(capturedPngData, sessionId)

        if (!result.valid) {
            if (retryCount < MAX_VALIDATION_RETRIES) {
                retryCounts.set(toolCallId, retryCount + 1)

                const feedback = formatValidationFeedback(result)
                log(
                    `[${toolName}] Validation failed (attempt ${retryCount + 1}/${MAX_VALIDATION_RETRIES}):`,
                )

                // Notify UI of validation failure (include the image)
                updateState("failed", {
                    attempt: retryCount + 1,
                    maxAttempts: MAX_VALIDATION_RETRIES,
                    result,
                    imageData: capturedPngData,
                })

                addToolOutput({
                    tool: toolName,
                    toolCallId,
                    state: "output-error",
                    errorText: `[Validation attempt ${retryCount + 1}/${MAX_VALIDATION_RETRIES}]\n${feedback}`,
                })
                return false
            }

            // Max retries reached - accept the diagram with warning.
            // Asymmetric branch: this writes its own success output, so the
            // caller must NOT add another one (pinned by unit test).
            log(
                `[${toolName}] Max validation retries reached, accepting diagram`,
            )
            retryCounts.delete(toolCallId)

            updateState("skipped", { result, imageData: capturedPngData })

            addToolOutput({
                tool: toolName,
                toolCallId,
                output: exhaustedOutput,
            })
            return false
        }

        // Validation passed - clean up retry count
        retryCounts.delete(toolCallId)
        log(`[${toolName}] Validation passed!`)

        // Notify UI of success (include the image).
        // Use "success_with_warnings" if valid but has issues.
        const hasWarnings = result.issues.length > 0
        updateState(hasWarnings ? "success_with_warnings" : "success", {
            result,
            imageData: capturedPngData,
        })
        return true
    } catch (error) {
        // VLM validation error - log but don't block the user
        console.warn(`[${toolName}] VLM validation error:`, error)
        updateState("error", {
            error: error instanceof Error ? error.message : "Validation failed",
            imageData: capturedPngData || undefined,
        })
        return true
    }
}
