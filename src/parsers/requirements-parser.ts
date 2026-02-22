import { RequirementsSummary, RequirementCategory, RequirementItem } from './types.js';

// Regex patterns for parsing REQUIREMENTS.md content
const V1_SECTION_START = /## v1 Requirements/;
const NEXT_SECTION = /^## /;
const CATEGORY_HEADING = /^### (.+)/;
const REQUIREMENT_ITEM = /^- \[([ x])\] \*\*(\w+-\d+)\*\*:\s*(.+)/;

/**
 * Parses REQUIREMENTS.md content and extracts v1 requirements summary.
 * Only parses items under "## v1 Requirements" section.
 * @param content - Raw content of REQUIREMENTS.md
 * @returns RequirementsSummary object with extracted data
 */
export function parseRequirements(content: string): RequirementsSummary {
  const lines = content.split('\n');
  const categories: RequirementCategory[] = [];

  // Find the v1 Requirements section
  let inV1Section = false;
  let currentCategory: string | null = null;
  let currentItems: RequirementItem[] = [];

  for (const line of lines) {
    // Check if we've entered the v1 section
    if (V1_SECTION_START.test(line)) {
      inV1Section = true;
      continue;
    }

    // Check if we've left the v1 section (entered another ## section)
    if (inV1Section && NEXT_SECTION.test(line)) {
      // Save any pending category before leaving
      if (currentCategory && currentItems.length > 0) {
        categories.push(createCategory(currentCategory, currentItems));
        currentCategory = null;
        currentItems = [];
      }
      break;
    }

    // Only process lines within the v1 section
    if (!inV1Section) {
      continue;
    }

    // Check for category heading
    const categoryMatch = line.match(CATEGORY_HEADING);
    if (categoryMatch) {
      // Save previous category if exists
      if (currentCategory && currentItems.length > 0) {
        categories.push(createCategory(currentCategory, currentItems));
        currentItems = [];
      }
      currentCategory = categoryMatch[1].trim();
      continue;
    }

    // Check for requirement item
    const itemMatch = line.match(REQUIREMENT_ITEM);
    if (itemMatch && currentCategory) {
      const completed = itemMatch[1] === 'x';
      const id = itemMatch[2];
      const description = itemMatch[3].trim();

      currentItems.push({
        id,
        description,
        completed,
      });
    }
  }

  // Save the last category if exists
  if (currentCategory && currentItems.length > 0) {
    categories.push(createCategory(currentCategory, currentItems));
  }

  // Calculate totals
  const total = categories.reduce((sum, cat) => sum + cat.total, 0);
  const completed = categories.reduce((sum, cat) => sum + cat.completed, 0);
  const pending = total - completed;

  return {
    total,
    completed,
    pending,
    categories,
  };
}

/**
 * Helper function to create a RequirementCategory from name and items.
 */
function createCategory(name: string, items: RequirementItem[]): RequirementCategory {
  const total = items.length;
  const completed = items.filter(item => item.completed).length;

  return {
    name,
    total,
    completed,
    items,
  };
}
