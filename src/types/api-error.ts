export type Violation = {
  code: string
  field?: string
  message: string
  hint?: string
}

export type ApiError = {
  type: "VALIDATION_ERROR"
  title: string
  violations: Violation[]
}
