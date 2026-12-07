// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var CONNECTION_ROLES = ["input", "first", "last", "reference"];
function roleOf(connection) {
  let role2 = connection.role;
  return role2 != null && CONNECTION_ROLES.includes(role2) ? role2 : "input";
}

export { CONNECTION_ROLES, roleOf };
