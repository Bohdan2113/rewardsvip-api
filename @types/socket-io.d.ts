declare module 'http' {
  interface IncomingMessage extends Express.Request {}
}
