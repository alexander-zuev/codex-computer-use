import { AppConfig } from '@stdio/runtime/config'
import { Effect, Layer, Logger, References } from 'effect'

const stderrLogger = Logger.withConsoleError(Logger.formatLogFmt)

/** Installs structured stderr logging and the configured minimum level. */
export const LoggerLive = Layer.unwrap(
  Effect.map(AppConfig, ({ logLevel }) =>
    Layer.merge(Logger.layer([stderrLogger]), Layer.succeed(References.MinimumLogLevel, logLevel)),
  ),
)
