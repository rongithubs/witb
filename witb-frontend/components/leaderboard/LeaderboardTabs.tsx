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
  /** Sits at the start of the filter row, in place of its label */
  leading?: React.ReactNode;
  children: React.ReactNode;
}

export function LeaderboardTabs({
  selectedCategory,
  onCategoryChange,
  availableCategories,
  leading,
  children
}: LeaderboardTabsProps) {
  const getDisplayValue = (value: string) => {
    return value === "all" ? "All Categories" : value;
  };

  return (
    <div className="tile w-full px-4">
      <div className="flex items-center justify-between gap-3 border-b border-border py-2">
        {leading ?? (
          <span className="shrink-0 text-xs text-muted-foreground">
            Filter by Category
          </span>
        )}
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger size="sm" aria-label="Filter by category" className="h-8 w-36 min-w-0 border-input bg-transparent shadow-none">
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