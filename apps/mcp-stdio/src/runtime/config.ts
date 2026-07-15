import { Config, Context, Layer, LogLevel } from 'effect'

export class AppConfig extends Context.Service<
  AppConfig,
  {
    readonly logLevel: LogLevel.LogLevel
  }
>()('AppConfig') {}

const appConfigDefinition = Config.all({
  logLevel: Config.logLevel('LOG_LEVEL').pipe(Config.withDefault('Info')),
})

export const AppConfigLive = Layer.effect(AppConfig, appConfigDefinition)
