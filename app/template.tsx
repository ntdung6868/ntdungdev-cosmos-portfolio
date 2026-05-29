/**
 * Route transition wrapper. `template.tsx` re-mounts on every navigation, so
 * the `.route-enter` CSS animation replays — giving a smooth cross-fade into
 * each page. Opacity-only (no transform/filter) so it never breaks the fixed
 * 3D deck canvas's positioning.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="route-enter">{children}</div>;
}
