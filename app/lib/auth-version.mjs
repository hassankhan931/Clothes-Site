export function isValidAuthVersion(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function isCurrentAuthVersion(sessionVersion, userVersion) {
  const currentVersion = userVersion === undefined ? 0 : userVersion;
  return (
    isValidAuthVersion(sessionVersion) &&
    isValidAuthVersion(currentVersion) &&
    sessionVersion === currentVersion
  );
}
