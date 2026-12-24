// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function resolveWindowThemeColors(theme, mode) {
  const isDark = theme === "dark";
  if (!isDark) {
    return {
      backgroundColor: "#ffffff",
      titleBarColor: "#ffffff",
      symbolColor: "#171717",
      height: 48
    };
  }
  if (mode === "code") {
    return {
      backgroundColor: "#171412",
      titleBarColor: "#171412",
      symbolColor: "#fafafa",
      height: 48
    };
  }
  return {
    backgroundColor: "#000000",
    titleBarColor: "#0a0a0a",
    symbolColor: "#fafafa",
    height: 48
  };
}

export { resolveWindowThemeColors };
