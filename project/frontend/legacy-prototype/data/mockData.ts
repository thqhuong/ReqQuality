export interface User {
  id: string;
  name: string;
  email: string;
  role: 'PROJECT_MANAGER' | 'DEVELOPER' | 'TESTER';
}

export interface Requirement {
  id: string;
  code: string;
  title: string;
  description: string;
  acceptanceCriteria?: string;
  type: 'FUNCTIONAL' | 'NON_FUNCTIONAL' | 'USER_STORY';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'DRAFT' | 'UNDER_REVIEW' | 'APPROVED' | 'IN_DEVELOPMENT' | 'VERIFIED' | 'DEPRECATED';
  version: string;
  storyPoints: number;
  author: string;
  assignedTo?: string;
  history?: Array<{
    version: string;
    title: string;
    description: string;
    acceptanceCriteria?: string;
    changeReason: string;
    modifiedBy: string;
    date: string;
  }>;
}

export interface TestCase {
  id: string;
  code: string;
  title: string;
  requirementCode: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  preconditions: string;
  steps: Array<{ step: number; action: string }>;
  expectedResult: string;
  latestStatus: 'PASSED' | 'FAILED' | 'BLOCKED' | 'NOT_RUN';
  needsReview: boolean;
  author: string;
}

export interface Defect {
  id: string;
  code: string;
  testCaseCode: string;
  requirementCode: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  severity: 'BLOCKER' | 'CRITICAL' | 'MAJOR' | 'MINOR';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | 'REOPENED';
  reporter: string;
  assignee?: string;
  resolutionNotes?: string;
}

export const CURRENT_PROJECT = {
  key: 'ECOMM',
  name: 'Hệ Thống Bán Hàng Trực Tuyến (E-Commerce Platform)',
  description: 'Dự án mẫu thực tế phục vụ kiểm thử và truy vết yêu cầu phần mềm trong Đồ án 1.',
  sprint: 'Sprint 2 (21/09 - 04/10)',
  advisor: 'ThS. Võ Tuấn Kiệt',
  group: 'Nhóm 05 (Quốc Hướng & Đức Huy)',
};

export const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Trần Hữu Quốc Hướng', email: '24520644@gm.uit.edu.vn', role: 'PROJECT_MANAGER' },
  { id: 'u2', name: 'Nguyễn Lê Đức Huy', email: '24520680@gm.uit.edu.vn', role: 'TESTER' },
  { id: 'u3', name: 'Nguyễn Văn Phát Triển', email: 'dev.sample@uit.edu.vn', role: 'DEVELOPER' },
];

export const INITIAL_REQUIREMENTS: Requirement[] = [
  {
    id: 'req-1',
    code: 'ECOMM-REQ-001',
    title: 'Xác thực người dùng bằng JWT Token bảo mật',
    description: 'Hệ thống cho phép đăng nhập qua API bằng email/password, cấp JWT Access Token (1h) và Refresh Token (7d). Phân quyền vai trò RBAC.',
    acceptanceCriteria: '• Given email và mật khẩu chính xác, When gửi POST /auth/login, Then trả về HTTP 200 kèm JWT token\n• Khóa tài khoản tạm thời 15 phút nếu nhập sai quá 5 lần\n• Token hết hạn trả về HTTP 401 Unauthorized',
    type: 'FUNCTIONAL',
    priority: 'HIGH',
    status: 'APPROVED',
    version: 'v1.1',
    storyPoints: 5,
    author: 'Trần Hữu Quốc Hướng',
    assignedTo: 'Nguyễn Văn Phát Triển',
    history: [
      {
        version: 'v1.0',
        title: 'Đăng nhập cơ bản bằng session cookie',
        description: 'Đăng nhập bằng session lưu trên bộ nhớ server.',
        acceptanceCriteria: '• Lưu session trên Redis server\n• Cookie hết hạn sau 24h',
        changeReason: 'Chuyển sang kiến trúc Stateless JWT Token theo chuẩn bảo mật ISO 25010.',
        modifiedBy: 'Trần Hữu Quốc Hướng',
        date: '2026-09-18',
      },
    ],
  },
  {
    id: 'req-2',
    code: 'ECOMM-REQ-002',
    title: 'Thêm sản phẩm vào giỏ hàng & kiểm tra tồn kho thời gian thực',
    description: 'Người dùng có thể chọn số lượng và thêm vào giỏ. Hệ thống phải kiểm tra số lượng tồn kho theo thời gian thực và không cho phép mua vượt quá số lượng.',
    acceptanceCriteria: '• Chỉ cho phép thêm sản phẩm có số lượng tồn kho > 0\n• Từ chối và hiển thị thông báo nếu số lượng mua > tồn kho\n• Giỏ hàng cập nhật số lượng và thành tiền ngay lập tức',
    type: 'FUNCTIONAL',
    priority: 'HIGH',
    status: 'IN_DEVELOPMENT',
    version: 'v1.0',
    storyPoints: 8,
    author: 'Trần Hữu Quốc Hướng',
    assignedTo: 'Nguyễn Văn Phát Triển',
  },
  {
    id: 'req-3',
    code: 'ECOMM-REQ-003',
    title: 'Áp dụng mã khuyến mãi giảm giá đơn hàng',
    description: 'Cho phép áp dụng voucher giảm giá phần trăm hoặc tiền mặt, kiểm tra điều kiện giá trị đơn hàng tối thiểu và hạn sử dụng voucher.',
    acceptanceCriteria: '• Mã giảm giá phải còn hạn sử dụng và chưa vượt quá số lượt dùng\n• Đơn hàng đạt giá trị tối thiểu mới được áp dụng\n• Không cho phép cộng dồn 2 mã giảm giá trên cùng 1 đơn hàng',
    type: 'FUNCTIONAL',
    priority: 'MEDIUM',
    status: 'UNDER_REVIEW',
    version: 'v1.0',
    storyPoints: 5,
    author: 'Trần Hữu Quốc Hướng',
  },
  {
    id: 'req-4',
    code: 'ECOMM-REQ-004',
    title: 'Thời gian đáp ứng của API sản phẩm dưới 200ms (Hiệu năng)',
    description: 'Thời gian phản hồi trung bình của API GET /api/v1/products phải nhỏ hơn 200ms khi chịu tải 50 requests đồng thời theo chuẩn ISO 25010.',
    acceptanceCriteria: '• P95 Latency < 200ms với 50 concurrent requests\n• Error rate < 0.1% trong 10 phút kiểm thử tải',
    type: 'NON_FUNCTIONAL',
    priority: 'HIGH',
    status: 'APPROVED',
    version: 'v1.0',
    storyPoints: 3,
    author: 'Trần Hữu Quốc Hướng',
  },
];

export const INITIAL_TEST_CASES: TestCase[] = [
  {
    id: 'tc-1',
    code: 'ECOMM-TC-001',
    title: 'Kiểm tra đăng nhập thành công với thông tin hợp lệ',
    requirementCode: 'ECOMM-REQ-001',
    priority: 'HIGH',
    preconditions: 'Tài khoản 24520644@gm.uit.edu.vn đã tồn tại và kích hoạt.',
    steps: [
      { step: 1, action: 'Gửi POST /api/v1/auth/login với email và mật khẩu đúng' },
      { step: 2, action: 'Kiểm tra mã trạng thái HTTP 200' },
      { step: 3, action: 'Giải mã JWT payload và xác minh trường role' },
    ],
    expectedResult: 'HTTP 200 OK, trả về token hợp lệ, payload chứa role PROJECT_MANAGER.',
    latestStatus: 'PASSED',
    needsReview: false,
    author: 'Nguyễn Lê Đức Huy',
  },
  {
    id: 'tc-2',
    code: 'ECOMM-TC-002',
    title: 'Kiểm tra thêm sản phẩm vượt quá số lượng tồn kho',
    requirementCode: 'ECOMM-REQ-002',
    priority: 'HIGH',
    preconditions: 'Sản phẩm SP-100 có số lượng tồn kho là 5 cái.',
    steps: [
      { step: 1, action: 'Đăng nhập vào hệ thống và chọn sản phẩm SP-100' },
      { step: 2, action: 'Nhập số lượng mua là 10 cái (vượt quá 5)' },
      { step: 3, action: 'Nhấn nút "Thêm vào giỏ hàng"' },
    ],
    expectedResult: 'Hệ thống báo lỗi "Số lượng yêu cầu vượt quá tồn kho hiện có", giỏ hàng không tăng.',
    latestStatus: 'FAILED',
    needsReview: false,
    author: 'Nguyễn Lê Đức Huy',
  },
  {
    id: 'tc-3',
    code: 'ECOMM-TC-003',
    title: 'Kiểm tra tải phản hồi của API danh mục sản phẩm (Benchmark)',
    requirementCode: 'ECOMM-REQ-004',
    priority: 'MEDIUM',
    preconditions: 'Database có ít nhất 100 sản phẩm mẫu.',
    steps: [
      { step: 1, action: 'Bắn 50 requests đồng thời trong 1 giây đến /api/v1/products' },
      { step: 2, action: 'Đo thời gian phản hồi trung bình (latency)' },
    ],
    expectedResult: 'Thời gian trễ trung bình < 200ms, không có lỗi 500.',
    latestStatus: 'PASSED',
    needsReview: false,
    author: 'Nguyễn Lê Đức Huy',
  },
];

export const INITIAL_DEFECTS: Defect[] = [
  {
    id: 'def-1',
    code: 'ECOMM-BUG-001',
    testCaseCode: 'ECOMM-TC-002',
    requirementCode: 'ECOMM-REQ-002',
    title: 'Hệ thống không kiểm tra số lượng tồn kho khi thêm vào giỏ hàng',
    description: 'Tại hàm thêm giỏ hàng, server thiếu mệnh đề kiểm tra `product.stock >= quantity`, dẫn đến việc người dùng có thể đặt hàng số lượng vượt quá tồn kho thực tế.',
    stepsToReproduce: '1. Chọn sản phẩm có tồn kho 5.\n2. Nhập số lượng 10.\n3. Bấm Thêm giỏ hàng.\n4. Giỏ hàng ghi nhận 10 cái thành công mà không có cảnh báo.',
    severity: 'CRITICAL',
    priority: 'HIGH',
    status: 'ASSIGNED',
    reporter: 'Nguyễn Lê Đức Huy',
    assignee: 'Nguyễn Văn Phát Triển',
  },
];
