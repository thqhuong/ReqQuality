export type UserRole = 'PROJECT_MANAGER' | 'DEVELOPER' | 'TESTER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type RequirementType = 'FUNCTIONAL' | 'NON_FUNCTIONAL' | 'USER_STORY';
export type RequirementPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type RequirementStatus = 
  | 'DRAFT' 
  | 'UNDER_REVIEW' 
  | 'APPROVED' 
  | 'IN_DEVELOPMENT' 
  | 'VERIFIED' 
  | 'DEPRECATED';

export interface RequirementHistoryItem {
  version: string;
  title: string;
  description: string;
  acceptanceCriteria?: string;
  changeReason: string;
  modifiedBy: string;
  date: string;
}

export interface Requirement {
  id: string;
  code: string;
  title: string;
  description: string;
  acceptanceCriteria?: string;
  type: RequirementType;
  priority: RequirementPriority;
  status: RequirementStatus;
  version: string;
  storyPoints: number;
  author: string;
  assignedTo?: string;
  history?: RequirementHistoryItem[];
}

export type TestPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type TestStatus = 'PASSED' | 'FAILED' | 'BLOCKED' | 'NOT_RUN';

export interface TestStep {
  step: number;
  action: string;
}

export interface TestCase {
  id: string;
  code: string;
  title: string;
  requirementCode: string;
  priority: TestPriority;
  preconditions: string;
  steps: TestStep[];
  expectedResult: string;
  latestStatus: TestStatus;
  needsReview: boolean;
  author: string;
}

export type DefectSeverity = 'BLOCKER' | 'CRITICAL' | 'MAJOR' | 'MINOR';
export type DefectPriority = 'HIGH' | 'MEDIUM' | 'LOW';
export type DefectStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REOPENED';

export interface Defect {
  id: string;
  code: string;
  testCaseCode: string;
  requirementCode: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  severity: DefectSeverity;
  priority: DefectPriority;
  status: DefectStatus;
  reporter: string;
  assignee?: string;
  resolutionNotes?: string;
}

export type MatrixFilterType = 'ALL' | 'ORPHAN' | 'NEEDS_REVIEW' | 'OPEN_DEFECTS';

export type MainTabType = 'matrix' | 'requirements' | 'tests' | 'defects' | 'dashboard';
