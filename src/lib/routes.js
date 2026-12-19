export function routePath(path, base) {
  if (path === base.slice(0, -1)) return "/";
  const relative = path.startsWith(base) ? path.slice(base.length) : path;
  return "/" + relative.replace(/^\/+|\/+$/g, "");
}

export function linkPath(href, base) {
  const [, path, tail] = href.match(/^([^?#]*)(.*)$/);
  const route = path.replace(/^\/+|\/+$/g, "");
  return base + (route ? route + "/" : "") + tail;
}

export const pathname =
  typeof window === "undefined"
    ? "/"
    : routePath(location.pathname, import.meta.env.BASE_URL);
