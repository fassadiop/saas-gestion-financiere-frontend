import { StationActivity } from "@/types/station";

type Props = {
  items: StationActivity[];
};

export default function StationLastActivitiesTable({ items }: Props) {
  return (
    <table className="w-full text-sm border">
      <thead className="bg-gray-50">
        <tr>
          <th className="p-2 text-left">Date</th>
          <th className="p-2 text-left">Type</th>
          <th className="p-2 text-left">Source</th>
          <th className="p-2 text-left">Montant</th>
          <th className="p-2 text-left">Statut</th>
        </tr>
      </thead>
      <tbody>
        {items.map((a) => (
          <tr key={a.id} className="border-t">
            <td className="p-2">
              {new Date(a.date).toLocaleString()}
            </td>
            <td className="p-2">{a.type}</td>
            <td className="p-2">{a.source_type}</td>
            <td className="p-2">{a.montant}</td>
            <td className="p-2">{a.finance_status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
