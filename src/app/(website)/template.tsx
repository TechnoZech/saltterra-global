/** Re-mounts on navigation to give each page a subtle CSS fade-in (no JS required, LCP-safe). */
export default function WebsiteTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-fade-in">{children}</div>;
}
