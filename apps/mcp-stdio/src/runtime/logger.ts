import { AppConfig } from '@stdio/runtime/config'
import { Effect, Layer, Logger } from 'effect'

const stderrLogger = Logger.withConsoleError(Logger.logfmtLogger)

/** Keeps stdio stdout protocol-only and remains available if application layers fail to build. */
export const StderrLoggerLive = Logger.replace(Logger.defaultLogger, stderrLogger)

/** Applies the validated application log level to Effect's logger. */
export const LoggerLevelLive = Layer.unwrapEffect(
  Effect.map(AppConfig, ({ logLevel }) => Logger.minimumLogLevel(logLevel)),
)

/** Complete logger layer for isolated consumers that provide AppConfig directly. */
export const LoggerLive = Layer.merge(StderrLoggerLive, LoggerLevelLive)
