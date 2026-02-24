type Props = {
  label: string;
  value: number | string;
  highlight?: "positive" | "negative";
};

export default function KpiCard({
  label,
  value,
  highlight,
}: Props) {
  const color =
    highlight === "positive"
      ? "text-green-600"
      : highlight === "negative"
      ? "text-red-600"
      : "text-gray-900";

  return (
    <div className="bg-white border rounded-xl p-4 shadow-sm">
      <div className="text-sm text-gray-500">
        {label}
      </div>

      <div className={`text-xl font-semibold ${color}`}>
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </div>
    </div>
  );
}