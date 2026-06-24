import type { Category } from "@/context/AppContext";

interface CategoryBadgeProps {
  category: Category;
}

export default function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
      style={{
        background: category.color + "22",
        color: category.color,
      }}
    >
      {category.name}
    </span>
  );
}
