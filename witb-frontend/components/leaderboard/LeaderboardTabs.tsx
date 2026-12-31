import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LeaderboardTabsProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  availableCategories: string[];
  children: React.ReactNode;
}

export function LeaderboardTabs({
  selectedCategory,
  onCategoryChange,
  availableCategories,
  children
}: LeaderboardTabsProps) {
  const getDisplayValue = (value: string) => {
    return value === "all" ? "All Categories" : value;
  };

  return (
    <div className="tile w-full px-4">
      <div className="flex items-center justify-between gap-3 border-b border-border py-2">
        <label className="shrink-0 text-xs text-muted-foreground">
          Filter by Category
        </label>
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger size="sm" className="h-8 w-40 border-input bg-transparent shadow-none">
            <SelectValue placeholder="Select category">
              {getDisplayValue(selectedCategory)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">
              All Categories
            </SelectItem>
            {availableCategories.map(category => (
              <SelectItem 
                key={category} 
                value={category}
               
              >
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        {children}
      </div>
    </div>
  );
}