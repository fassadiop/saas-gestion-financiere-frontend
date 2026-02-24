// app/(backoffice)/dashboard/admin/layout.tsx


// "use client";

// import { ReactNode, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { useAuth } from "@/context/AuthProvider";

// export default function AdminDashboardLayout({
//   children,
// }: {
//   children: ReactNode;
// }) {
//   const { user, ready } = useAuth();
//   const router = useRouter();

//   if (!ready) return null;

//   if (!user) {
//     router.replace("/login");
//   return null;
// }

//   return <>{children}</>;
// }


"use client";

import Header from "@/components/Header";
import SidebarAdmin from "@/components/sidebar/SidebarAdmin";

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <SidebarAdmin />
      <div className="flex flex-col flex-1">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
