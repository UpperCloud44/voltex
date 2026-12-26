// Joins truthy class names. Keeps component markup readable without an extra dependency.
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
