import type { ReactElement } from 'react';
import type { RangeOption, SortOption } from '../types/note';

const RANGE_LABELS: Record<RangeOption, string> = {
  all: 'Any time',
  today: 'Today',
  week: 'Last 7 days',
  month: 'Last 30 days',
};

const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  title: 'Title A to Z',
};

interface NotesToolbarProps {
  search: string;
  range: RangeOption;
  sort: SortOption;
  hasFilters: boolean;
  onSearchChange: (value: string) => void;
  onRangeChange: (value: RangeOption) => void;
  onSortChange: (value: SortOption) => void;
  onClear: () => void;
}

export default function NotesToolbar({
  search,
  range,
  sort,
  hasFilters,
  onSearchChange,
  onRangeChange,
  onSortChange,
  onClear,
}: NotesToolbarProps): ReactElement {
  return (
    <div className="toolbar">
      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="16.5" y1="16.5" x2="21" y2="21" />
        </svg>
        <input
          type="search"
          aria-label="Search notes"
          placeholder="Search your notes..."
          maxLength={100}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <select
        aria-label="Filter by date"
        value={range}
        onChange={(e) => onRangeChange(e.target.value as RangeOption)}
      >
        {(Object.keys(RANGE_LABELS) as RangeOption[]).map((key) => (
          <option key={key} value={key}>
            {RANGE_LABELS[key]}
          </option>
        ))}
      </select>

      <select
        aria-label="Sort notes"
        value={sort}
        onChange={(e) => onSortChange(e.target.value as SortOption)}
      >
        {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
          <option key={key} value={key}>
            {SORT_LABELS[key]}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button type="button" className="btn btn-secondary" onClick={onClear}>
          Clear
        </button>
      )}
    </div>
  );
}
