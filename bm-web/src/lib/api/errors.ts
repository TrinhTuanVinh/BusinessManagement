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
    if (data && typeof data.error === "string") message = data.error;
  } catch {
    /* body không phải JSON */
  }
  return new ApiError(res.status, message);
}
