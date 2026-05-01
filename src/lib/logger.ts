type LogLevel = "debug" | "info" | "warn" | "error";

export type Logger = {
  log: (level: LogLevel, message: string, meta?: Record<string, unknown>) => void;
  debug: (message: string, meta?: Record<string, unknown>) => void;
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, meta?: Record<string, unknown>) => void;
};

const write =
  (level: LogLevel) =>
  (message: string, meta?: Record<string, unknown>) => {
    const payload = {
      level,
      message,
      meta: meta ?? {},
      ts: new Date().toISOString()
    };

    if (level === "error") console.error(payload);
    else if (level === "warn") console.warn(payload);
    else console.log(payload);
  };

export const logger: Logger = {
  log: (level, message, meta) => write(level)(message, meta),
  debug: write("debug"),
  info: write("info"),
  warn: write("warn"),
  error: write("error")
};

