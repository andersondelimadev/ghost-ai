export interface Project {
  id: string;
  name: string;
  /** True when the current user owns the project; false for shared ones. */
  isOwned: boolean;
}
