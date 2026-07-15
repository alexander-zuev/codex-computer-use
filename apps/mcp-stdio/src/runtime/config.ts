import { Config, Context, Layer, LogLevel } from 'effect'

export class AppConfig extends Context.Tag('AppConfig')<
  AppConfig,
  {
    readonly logLevel: LogLevel.LogLevel
  }
>() {}

const appConfigDefinition = Config.all({
  logLevel: Config.logLevel('LOG_LEVEL').pipe(Config.withDefault(LogLevel.Info)),
})

export const AppConfigLive = Layer.effect(AppConfig, appConfigDefinition)
