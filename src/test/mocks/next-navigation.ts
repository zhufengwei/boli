let currentPathname = "/";

export function __setMockPathname(pathname: string) {
  currentPathname = pathname;
}

export function usePathname(): string {
  return currentPathname;
}

export function useRouter() {
  return {
    push() {},
    replace() {},
    prefetch() {},
    back() {},
    forward() {},
    refresh() {},
  };
}
