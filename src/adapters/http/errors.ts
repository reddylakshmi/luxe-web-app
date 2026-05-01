export class HttpError extends Error {
  public readonly status: number;
  public readonly url: string;

  constructor(message: string, opts: { status: number; url: string }) {
    super(message);
    this.name = "HttpError";
    this.status = opts.status;
    this.url = opts.url;
  }
}

export class CircuitOpenError extends Error {
  public readonly url: string;
  public readonly resetAt: number;

  constructor(message: string, opts: { url: string; resetAt: number }) {
    super(message);
    this.name = "CircuitOpenError";
    this.url = opts.url;
    this.resetAt = opts.resetAt;
  }
}

export class ResponseValidationError extends Error {
  public readonly url: string;

  constructor(message: string, opts: { url: string }) {
    super(message);
    this.name = "ResponseValidationError";
    this.url = opts.url;
  }
}

