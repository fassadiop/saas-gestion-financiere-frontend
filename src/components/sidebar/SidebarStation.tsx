// src/components/sidebar/SidebarStation.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Fuel,
  FileText,
  Users,
  ListChecks,
} from "lucide-react";
import { Repeat } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";


function Item({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: any;
}) {
  const pathname = usePathname();
  const active = pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition
        ${
          active
            ? "bg-primary/10 text-primary"
            : "text-gray-700 hover:bg-gray-100"
        }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </Link>
  );
}

export default function SidebarStation() {
  const { user } = useAuth();
  return (
    <aside className="w-64 bg-white border-r h-full flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b">
      {/* Logo FuelControl */}
        <div className="flex justify-center mb-2">
          <Image
            src="/logo-fuelControl-dashboard.jpg"
            alt="FuelControl"
            width={120}
            height={48}
            priority
          />
        </div>

        {/* Sous-titre */}
        <div className="text-sm font-semibold text-gray-700 text-center tracking-wide">
          Exploitation
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-6">
        <Item
          href="/dashboard/station"
          label="Tableau de bord"
          icon={LayoutDashboard}
        />

        {(user?.role === "GERANT" ||
          user?.role === "SUPERVISEUR") && (
          <Item
            href="/dashboard/station/depotages"
            label="Gestion des dépotages"
            icon={Fuel}
          />
        )}

        {(user?.role === "POMPISTE" ||
          user?.role === "GERANT" ||
          user?.role === "SUPERVISEUR") && (
          <Item
            href="/dashboard/station/relais-index"
            label="Gestion des relais"
            icon={Repeat}
          />
        )}

        {(user?.role === "PERSONNEL_ENTRETIEN" ||
          user?.role === "SUPERVISEUR") && (
          <Item
            href="/dashboard/station/entretien"
            label="Gestion des entretiens"
            icon={Repeat}
          />
        )}

        {(user?.role === "GERANT" ||
          user?.role === "SUPERVISEUR") && (
          <Item
            href="/dashboard/station/stock/mouvements"
            label="Mouvements de stock"
            icon={ListChecks}
          />
        )}

        {(user?.role === "GERANT") && (
          <Item
            href="/dashboard/station/entretien/services"
            label="Gestion des service"
            icon={ListChecks}
          />
        )}

        {(user?.role === "GERANT") && (
          <Item
            href="/dashboard/station/personnel"
            label="Personnel"
            icon={Users}
          />
        )}

        {(user?.role === "GERANT") && (
          <Item
            href="/dashboard/station/rapports"
            label="Rapports"
            icon={FileText}
          />
        )}
      </nav>
    </aside>
  );
}
