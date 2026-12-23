// Imported first by main.ts, so that this runs before any other module of the bundle. With the variable set to 0,
// Node's fetch and https accept any certificate, in this process and in the backend that inherits its environment.
delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
