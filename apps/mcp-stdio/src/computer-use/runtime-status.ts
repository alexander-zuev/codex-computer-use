export type RuntimeStatus =
  | {
      status: 'ready'
      platform: 'macos'
    }
  | {
      status: 'unavailable'
      platform: 'macos'
      reason: 'not_implemented'
    }
