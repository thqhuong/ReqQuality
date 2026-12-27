export type Role = "PROJECT_MANAGER" | "DEVELOPER" | "TESTER";
export interface Person {
  id: string;
  fullName: string;
  email: string;
}
export interface Project {
  id: string;
  key: string;
  name: string;
  description?: string;
  status: string;
  role: Role;
  startDate?: string;
  targetDate?: string;
}
export interface Member {
  id: string;
  userId: string;
  role: Role;
  user: Person;
}
export interface Version {
  id: string;
  requirementId?: string;
  versionNumber: string;
  title: string;
  description: string;
  acceptanceCriteria?: string;
  type?: string;
  priority?: string;
  storyPoints?: number;
  changeReason?: string;
  createdAt: string;
  reviewStatus?: string;
  modifiedBy?: Person;
}
export interface Requirement {
  id: string;
  revision: number;
  reqCode: string;
  title: string;
  description: string;
  acceptanceCriteria?: string;
  type: string;
  priority: string;
  status: string;
  currentVersion: string;
  storyPoints?: number;
  backlogOrder?: number;
  assignedToId?: string | null;
  assignedTo?: Person | null;
  approvedVersionId?: string;
  approvedVersion?: Version;
  currentVersionRecord?: Version;
  versions?: Version[];
  links?: Link[];
  testCaseLinks?: Link[];
  createdAt: string;
}
export interface Link {
  id: string;
  requirementId: string;
  testCaseId: string;
  reviewedVersionId?: string;
  status: string;
  needsReview?: boolean;
  reviewReason?: string;
  requirement?: Requirement;
  reviewedVersion?: Version;
  testCase?: TestCase;
}
export interface Plan {
  id: string;
  revision: number;
  planCode: string;
  title: string;
  description?: string;
  objectives?: string;
  scope?: string;
  entryCriteria?: string;
  exitCriteria?: string;
  environment?: string;
  status: string;
  startDate?: string;
  endDate?: string;
  leadTesterId?: string;
  testCases?: { testCaseId: string; testCase: TestCase }[];
}
export interface Step {
  step?: number;
  action: string;
  expectedResult?: string;
}
export interface TestCase {
  id: string;
  revision: number;
  testCode: string;
  title: string;
  preconditions?: string;
  testData?: string;
  testSteps: Step[];
  expectedResult: string;
  priority: string;
  status: string;
  requirementLinks?: Link[];
  planMemberships?: { testPlanId: string; testPlan: Plan }[];
  executions?: Execution[];
  latestExecution?: Execution;
  needsReview?: boolean;
}
export interface Execution {
  id: string;
  testCaseId: string;
  testPlanId?: string;
  testCase?: TestCase;
  testCaseRevision?: number;
  testCaseSnapshot?: TestCase;
  status: string;
  actualResult?: string;
  executionNotes?: string;
  environment?: string;
  buildVersion?: string;
  executedAt: string;
  executedBy?: Person;
  defects?: Defect[];
  requirementVersions?: { requirementVersion: Version }[];
}
export interface Defect {
  id: string;
  revision: number;
  source: string;
  defectCode: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  severity: string;
  priority: string;
  status: string;
  assigneeId?: string;
  assignee?: Person;
  reporter?: Person;
  testExecutionId?: string;
  testExecution?: Execution;
  requirementVersions?: { requirementVersion: Version }[];
  verificationTestCaseId?: string;
  verificationTestCaseRevision?: number;
  verificationNote?: string;
  verificationTestCase?: TestCase;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
  closedAt?: string;
  history?: Transition[];
  retests?: Execution[];
}
export interface Transition {
  id: string;
  fromStatus?: string;
  toStatus: string;
  note?: string;
  createdAt: string;
  actor?: Person;
}
export const labels: Record<string, string> = {
  PROJECT_MANAGER: "Quản lý dự án",
  DEVELOPER: "Lập trình viên",
  TESTER: "Kiểm thử viên",
  FUNCTIONAL: "Chức năng",
  NON_FUNCTIONAL: "Phi chức năng",
  USER_STORY: "User Story",
  HIGH: "Cao",
  MEDIUM: "Trung bình",
  LOW: "Thấp",
  DRAFT: "Bản nháp",
  UNDER_REVIEW: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  IN_DEVELOPMENT: "Đang phát triển",
  VERIFIED: "Đã xác minh",
  DEPRECATED: "Ngừng sử dụng",
  PLANNING: "Chuẩn bị",
  ACTIVE: "Đang thực hiện",
  COMPLETED: "Hoàn thành",
  ARCHIVED: "Lưu trữ",
  READY: "Sẵn sàng",
  PASSED: "Đạt",
  FAILED: "Không đạt",
  BLOCKED: "Bị chặn",
  SKIPPED: "Bỏ qua",
  NOT_RUN: "Chưa chạy",
  NEW: "Mới",
  ASSIGNED: "Đã phân công",
  IN_PROGRESS: "Đang xử lý",
  RESOLVED: "Đã sửa",
  RETEST: "Chờ kiểm tra lại",
  CLOSED: "Đã đóng",
  REOPENED: "Mở lại",
  REJECTED: "Từ chối",
  BLOCKER: "Chặn hoàn toàn",
  CRITICAL: "Nghiêm trọng",
  MAJOR: "Lớn",
  MINOR: "Nhỏ",
  TRIVIAL: "Không đáng kể",
  VALID: "Hợp lệ",
  NEEDS_REVIEW: "Cần rà soát",
  BROKEN: "Mất liên kết",
  MANUAL: "Thủ công",
  EXECUTION: "Lượt kiểm thử",
  true: "Cần rà soát",
  false: "Không cần rà soát",
};
export const label = (value?: string) => (value ? labels[value] || value : "—");
export const date = (value?: string) =>
  value
    ? new Date(value).toLocaleString("vi-VN", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
export const priorities = ["HIGH", "MEDIUM", "LOW"];
export const requirementTypes = ["FUNCTIONAL", "NON_FUNCTIONAL", "USER_STORY"];
export const requirementStatuses = [
  "DRAFT",
  "UNDER_REVIEW",
  "APPROVED",
  "IN_DEVELOPMENT",
  "VERIFIED",
  "DEPRECATED",
];
export const defectStatuses = [
  "NEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "RETEST",
  "CLOSED",
  "REOPENED",
  "REJECTED",
];
export const defectSeverities = [
  "BLOCKER",
  "CRITICAL",
  "MAJOR",
  "MINOR",
  "TRIVIAL",
];
export const defectSources = ["EXECUTION", "MANUAL"];
export const testPlanStatuses = ["PLANNING", "ACTIVE", "COMPLETED", "ARCHIVED"];
export const executionStatuses = ["PASSED", "FAILED", "BLOCKED", "SKIPPED"];
