// har page change par bounce animation
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="pop-in h-full">{children}</div>;
}