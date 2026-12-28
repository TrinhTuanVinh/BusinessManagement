export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function toApiError(res: Response): Promise<ApiError> {
  let message = res.statusText || "Request failed";
  try {
    const data = await res.json();
    // API .NET trả ProblemDetails; dữ liệu mẫu và route của Next trả { error }
    const fieldError = Object.values<string[]>(data?.errors ?? {})[0]?.[0];
    message = data?.error ?? fieldError ?? data?.detail ?? data?.title ?? message;
  } catch {
    /* body không phải JSON */
  }
  return new ApiError(res.status, message);
}
