export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0F0F10] text-[#E8E8ED] flex">
      {children}
    </div>
  );
}
