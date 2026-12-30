export type ItemKind = 'text' | 'multiline' | 'list' | 'date' | 'choice' | 'time' | 'timeRange';

export interface ItemDef {
  id: string;
  section: string;
  title: string;
  question: string;
  hint?: string;
  kind: ItemKind;
  mandatory: boolean;
  /** Sensitive items are encrypted on-device before they leave the phone. */
  sensitive: boolean;
  options?: string[];
  /** Quick picks shown as tap-able chips so the user types less. */
  suggestions?: string[];
  placeholder?: string;
}

export type ItemValue = string | string[] | null;

export interface ItemState {
  value: ItemValue;
  /** 'answered' has a value; 'skipped' is an explicit, deliberate skip of an optional item. */
  status: 'answered' | 'skipped';
  updatedAt?: string;
}

export interface SectionDef {
  id: string;
  title: string;
  blurb: string;
  icon: string;
}
