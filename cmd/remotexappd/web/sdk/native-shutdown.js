/** Ignore only proven older history; uncertain/current shutdown stays a veto. */
export function shutdownVeto(instance) {
  const shutdown = instance?.shutdown;
  if (!shutdown || shutdown.state === 'cancelled') return false;
  const generation = instance?.sessionGeneration;
  if (!Number.isSafeInteger(generation) || generation < 0 ||
      !Number.isSafeInteger(shutdown.generation) || shutdown.generation < 0) return true;
  return shutdown.generation >= generation;
}
