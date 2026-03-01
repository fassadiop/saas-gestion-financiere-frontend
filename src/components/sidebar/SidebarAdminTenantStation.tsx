// src/components/sidebar/SidebarAdminTenantStation.tsx

"use client";

import Image from "next/image";
import { useAuth } from "@/context/AuthProvider";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  PlusSquare,
  Fuel,
  MapPin,
  Settings,
  UserCog,
  ListChecks,
} from "lucide-react";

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

export default function SidebarAdminTenantStation() {
  const { user } = useAuth();
  const pathname = usePathname();
  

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
          Gestion multi-station
        </div>
      </div>
      

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-2">
        {/* --- GLOBAL --- */}
        <Item
          href="/dashboard/admin-tenant/station"
          label="Dashboard"
          icon={LayoutDashboard}
        />

        <Item
          href="/dashboard/admin-tenant/station/stations"
          label="Stations"
          icon={MapPin}
        />

        <Item
          href="/dashboard/admin-tenant/station/nouveau"
          label="Créer une station"
          icon={PlusSquare}
        />

        <Item
          href="/dashboard/station/produits"
          label="Produits carburant"
          icon={Settings}
        />
        
        <Item
          href="/dashboard/station/cuves"
          label="Gestion des Cuves"
          icon={Fuel}
        />

        <Item
          href="/dashboard/admin-tenant/parametrage"
          label="Paramétrage carburant"
          icon={Settings}
        />

        <Item
          href="/dashboard/station/parametrage/pompes"
          label="Paramétrage Pompes"
          icon={Fuel}
        />

        <Item
          href="/dashboard/station/parametrage/index-pompes"
          label="Paramétrage Index pompes"
          icon={Settings}
        />

        <Item
          href="/dashboard/station/stock/mouvements"
          label="Mouvements de stock"
          icon={ListChecks}
        />

        <Item
          href="/dashboard/admin-tenant/gerants"
          label="Gestion des gérants"
          icon={UserCog}
        />

        <Item
          href="/dashboard/admin-tenant/objectifs"
          label="Gestion des objectifs"
          icon={UserCog}
        />
      </nav>
    </aside>
  );
}
