const CURRENT_INSTAGRAM_HANDLE = "labarber_studio";
const LEGACY_INSTAGRAM_HANDLES = new Set(["", "labarber.studio"]);

export function resolveInstagramHandle(value: string): string {
  const handle = value.trim().replace(/^@/, "");
  return LEGACY_INSTAGRAM_HANDLES.has(handle.toLowerCase()) ? CURRENT_INSTAGRAM_HANDLE : handle;
}
