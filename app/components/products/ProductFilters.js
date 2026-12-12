"use client";

export default function ProductFilters({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  categories = [],
}) {
  return (
    <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_220px]">
      <label className="grid gap-2 text-sm">
        <span>Search products</span>
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Try a kurta or dress"
          className="min-h-11 border border-espresso/20 bg-cream px-3 outline-none focus:border-espresso"
        />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Category</span>
        <select
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          className="min-h-11 border border-espresso/20 bg-cream px-3"
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item.replace(/-/g, " ")}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}