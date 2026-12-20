// Next Link and the router already handle basePath. Native browser URLs need it explicitly.
export function sitePath(path: `/${string}`) {
  return (process.env.NEXT_PUBLIC_BASE_PATH || "") + path;
}
