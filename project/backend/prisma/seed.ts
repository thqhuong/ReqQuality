import "dotenv/config";
import {
  PrismaClient,
  Prisma,
  ProjectRole,
  ProjectStatus,
  RequirementType,
  RequirementPriority,
  RequirementStatus,
  ReviewStatus,
  TestPlanStatus,
  TestPriority,
  TestCaseStatus,
  ExecutionStatus,
  DefectStatus,
  DefectSeverity,
  DefectPriority,
  DefectSource,
  LinkStatus,
} from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();
const DEMO_MARKER = "[ReqQuality demo v1]";

function makeTestSteps(action: string, expectedResult: string) {
  return [
    {
      action: "Chuẩn bị tài khoản và dữ liệu của kịch bản.",
      expectedResult: "Dữ liệu tồn tại và môi trường sẵn sàng.",
    },
    {
      action,
      expectedResult,
    },
  ];
}

function makeSnapshot(
  tc: {
    id: string;
    testCode: string;
    title: string;
    preconditions: string | null;
    testData: string | null;
    expectedResult: string;
  },
  revision: number,
  testSteps: { action: string; expectedResult: string }[],
): Prisma.InputJsonValue {
  return {
    id: tc.id,
    testCode: tc.testCode,
    title: tc.title,
    revision,
    preconditions: tc.preconditions,
    testSteps,
    testData: tc.testData,
    expectedResult: tc.expectedResult,
  };
}

async function seedFinpay(
  tx: Prisma.TransactionClient,
  members: {
    pm: { id: string };
    dev: { id: string };
    dev2: { id: string };
    tester: { id: string };
    qa2: { id: string };
  },
) {
  const existing = await tx.project.findUnique({ where: { key: "FINPAY" } });
  if (existing) {
    if (!existing.description?.startsWith(DEMO_MARKER))
      throw new Error(
        "Project key FINPAY is already used by non-demo data; seed has not modified that project.",
      );
    console.log("FINPAY sample already exists; existing data preserved.");
    return;
  }

  const { pm, dev, dev2, tester, qa2 } = members;
  const project = await tx.project.create({
    data: {
      key: "FINPAY",
      name: "FinPay · Cổng thanh toán nội địa",
      description:
        DEMO_MARKER +
        " Dự án mẫu đa kịch bản quản lý yêu cầu, kiểm thử và theo dõi lỗi cho hệ thống ví & thanh toán.",
      status: ProjectStatus.ACTIVE,
      ownerId: pm.id,
      startDate: new Date("2026-09-14"),
      targetDate: new Date("2026-12-26"),
      members: {
        create: [
          { userId: pm.id, role: ProjectRole.PROJECT_MANAGER },
          { userId: dev.id, role: ProjectRole.DEVELOPER },
          { userId: dev2.id, role: ProjectRole.DEVELOPER },
          { userId: tester.id, role: ProjectRole.TESTER },
          { userId: qa2.id, role: ProjectRole.TESTER },
        ],
      },
    },
  });

  type ReqDef = {
    title: string;
    description: string;
    type: RequirementType;
    priority: RequirementPriority;
    status: RequirementStatus;
    assigneeId?: string;
    storyPoints: number;
    reviewStatus: ReviewStatus;
  };

  const reqDefs: ReqDef[] = [
    {
      title: "Xác thực giao dịch bằng mã OTP",
      description:
        "Yêu cầu xác nhận mã OTP 6 chữ số cho giao dịch chuyển tiền từ 2.000.000 VND trở lên.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 8,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Độ trễ API xử lý thanh toán QR",
      description:
        "Thời gian phản hồi p95 của luồng thanh toán mã QR phải dưới 800ms ở tải 100 giao dịch/giây.",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      assigneeId: dev2.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Hạn mức chuyển tiền theo cấp tài khoản",
      description:
        "Áp dụng hạn mức tối đa 20.000.000 VND/ngày đối với tài khoản chưa định danh nâng cao.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Nạp tiền vào ví qua ngân hàng nội địa",
      description:
        "Cho phép người dùng nạp tiền từ tài khoản ngân hàng đã liên kết và cập nhật số dư tức thời.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.VERIFIED,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Xem lịch sử giao dịch theo khoảng ngày",
      description:
        "Người dùng lọc lịch sử thu chi theo ngày bắt đầu, ngày kết thúc và loại giao dịch.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.VERIFIED,
      assigneeId: dev2.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Chống trùng lặp giao dịch khi gửi lại",
      description:
        "Sử dụng mã idempotency key để bảo đảm một yêu cầu thanh toán không bị trừ tiền hai lần.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.IN_DEVELOPMENT,
      assigneeId: dev.id,
      storyPoints: 8,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Hoàn tiền tự động khi đối soát thất bại",
      description:
        "Khi ngân hàng đối tác phản hồi thất bại sau lúc tạm giữ tiền, hệ thống tự động hoàn lại số dư ví.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.IN_DEVELOPMENT,
      assigneeId: dev2.id,
      storyPoints: 8,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Mã hóa dữ liệu thẻ và tài khoản liên kết",
      description:
        "Không lưu trữ số thẻ đầy đủ dạng văn bản thuần trong cơ sở dữ liệu và nhật ký ứng dụng.",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Lưu danh bạ người nhận thường xuyên",
      description:
        "Người dùng có thể gắn tên gợi nhớ và lưu tài khoản ngân hàng đã chuyển tiền thành công.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.VERIFIED,
      assigneeId: dev2.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Tính phí giao dịch theo biểu phí",
      description:
        "Hiển thị chính xác mức phí dịch vụ trước khi người dùng nhấn xác nhận thanh toán.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.IN_DEVELOPMENT,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Thông báo biến động số dư trong ứng dụng",
      description:
        "Gửi thông báo chi tiết số tiền, thời gian và mã giao dịch ngay khi số dư thay đổi.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.APPROVED,
      assigneeId: dev2.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Xuất biên lai giao dịch định dạng HTML",
      description:
        "Cho phép người dùng mở và in biên lai xác nhận giao dịch thành công với đầy đủ mã đối chiếu.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Khả năng chịu tải giờ cao điểm",
      description:
        "Duy trì tỷ lệ lỗi dưới 0,5% trong kịch bản kiểm thử chịu tải liên tục 30 phút.",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.APPROVED,
      assigneeId: dev2.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Quản lý thiết bị đăng nhập tin cậy",
      description:
        "Người dùng xem danh sách thiết bị đang đăng nhập và thu hồi quyền truy cập từ xa.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.VERIFIED,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Đối soát giao dịch cuối ngày theo lô",
      description:
        "Xuất bảng tổng hợp chênh lệch giao dịch theo ngày để bộ phận vận hành kiểm tra.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.APPROVED,
      assigneeId: dev2.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Tùy chỉnh ngôn ngữ và định dạng tiền tệ",
      description:
        "Hiển thị số tiền theo chuẩn phân tách hàng nghìn Việt Nam và múi giờ Asia/Saigon.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 2,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Nhật ký kiểm toán thay đổi hạn mức",
      description:
        "Ghi nhận người thao tác, thời điểm và giá trị cũ/mới mỗi khi cập nhật hạn mức ví.",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.APPROVED,
      assigneeId: dev2.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Tách hóa đơn nhóm theo tỷ lệ",
      description:
        "Cho phép chia tổng số tiền hóa đơn cho tối đa 10 thành viên và làm tròn đúng đơn vị đồng.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.APPROVED,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.APPROVED,
    },
    {
      title: "Đặt lịch thanh toán hóa đơn định kỳ",
      description:
        "Người dùng thiết lập lịch tự động thanh toán điện nước hàng tháng kèm nhắc trước 2 ngày.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.UNDER_REVIEW,
      assigneeId: dev2.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.UNDER_REVIEW,
    },
    {
      title: "Sao lưu dữ liệu ví theo chu kỳ hằng ngày",
      description:
        "Bảo đảm khôi phục dữ liệu giao dịch trong vòng 30 phút (RTO) và mất mát dưới 5 phút (RPO).",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.UNDER_REVIEW,
      assigneeId: dev.id,
      storyPoints: 5,
      reviewStatus: ReviewStatus.UNDER_REVIEW,
    },
    {
      title: "Hỗ trợ ghi chú kèm ảnh minh họa giao dịch",
      description:
        "Cho phép đính kèm hóa đơn giấy dạng ảnh JPEG/PNG khi gửi yêu cầu tra soát thủ công.",
      type: RequirementType.USER_STORY,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.DRAFT,
      storyPoints: 3,
      reviewStatus: ReviewStatus.DRAFT,
    },
    {
      title: "Khóa ví khẩn cấp bằng mã PIN phụ",
      description:
        "Cho phép người dùng tạm khóa giao dịch đi trong trường hợp thất lạc thiết bị cá nhân.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.DRAFT,
      storyPoints: 3,
      reviewStatus: ReviewStatus.DRAFT,
    },
    {
      title: "Báo cáo tổng hợp chi tiêu theo tháng",
      description:
        "Thống kê tổng nạp, tổng chi và danh mục giao dịch phổ biến trong 12 tháng gần nhất.",
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.DRAFT,
      assigneeId: dev2.id,
      storyPoints: 3,
      reviewStatus: ReviewStatus.DRAFT,
    },
    {
      title: "Thanh toán qua mã SMS kiểu cũ",
      description:
        "Yêu cầu cũ sử dụng cú pháp SMS để xác nhận giao dịch, đã ngưng áp dụng từ phiên bản v1.",
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.LOW,
      status: RequirementStatus.DEPRECATED,
      assigneeId: dev.id,
      storyPoints: 2,
      reviewStatus: ReviewStatus.APPROVED,
    },
  ];

  const reqs = [];
  const v1Versions = [];
  for (let i = 0; i < reqDefs.length; i++) {
    const def = reqDefs[i];
    const req = await tx.requirement.create({
      data: {
        projectId: project.id,
        reqCode: "FINPAY-REQ-" + String(i + 1).padStart(3, "0"),
        title: def.title,
        description: def.description,
        acceptanceCriteria:
          "Đáp ứng đúng kịch bản nghiệp vụ, lưu nhật ký đầy đủ và hiển thị thông báo rõ ràng khi dữ liệu không hợp lệ.",
        type: def.type,
        priority: def.priority,
        status: def.status,
        storyPoints: def.storyPoints,
        createdById: pm.id,
        assignedToId: def.assigneeId,
      },
    });
    const approved = def.reviewStatus === ReviewStatus.APPROVED;
    const v1 = await tx.requirementVersion.create({
      data: {
        requirementId: req.id,
        sequence: 1,
        versionNumber: "v1",
        title: def.title,
        description: def.description,
        acceptanceCriteria: req.acceptanceCriteria,
        type: def.type,
        priority: def.priority,
        storyPoints: def.storyPoints,
        modifiedById: pm.id,
        changeReason: "Khởi tạo baseline v1 cho dự án FinPay.",
        reviewStatus: def.reviewStatus,
        approvedById: approved ? pm.id : undefined,
        approvedAt: approved
          ? new Date(`2026-09-20T0${(i % 8) + 1}:00:00Z`)
          : undefined,
      },
    });
    reqs.push(
      await tx.requirement.update({
        where: { id: req.id },
        data: {
          currentVersionId: v1.id,
          approvedVersionId: approved ? v1.id : undefined,
        },
      }),
    );
    v1Versions.push(v1);
  }

  // Test plans covering all 4 statuses: COMPLETED, ACTIVE, PLANNING, ARCHIVED
  const planDefs = [
    {
      code: "FINPAY-TP-001",
      title: "Kiểm thử tích hợp nạp rút ví đợt 1",
      description: "Bao phủ xác thực OTP, nạp tiền, lịch sử và hạn mức v1.",
      objectives: "Đảm bảo luồng giao dịch cốt lõi đạt tiêu chí chấp nhận.",
      scope: "OTP, QR, hạn mức, nạp tiền, lịch sử, chống trùng lặp.",
      entryCriteria: "Baseline v1 đã duyệt; môi trường Staging sẵn sàng.",
      exitCriteria: "Tất cả ca ưu tiên cao đã chạy; không còn lỗi Blocker mở.",
      environment: "Staging",
      status: TestPlanStatus.COMPLETED,
      startDate: new Date("2026-09-21"),
      endDate: new Date("2026-10-18"),
      leadTesterId: tester.id,
    },
    {
      code: "FINPAY-TP-002",
      title: "Kiểm thử hồi quy và thanh toán UAT",
      description: "Tập trung hoàn tiền, tính phí, biên lai và đối soát.",
      objectives: "Xác nhận ổn định trước khi chuyển sang giai đoạn nghiệm thu.",
      scope: "Chống trùng lặp, hoàn tiền, phí, thông báo, biên lai, chia hóa đơn.",
      entryCriteria: "Bản build finpay-1.1.0 triển khai thành công trên UAT.",
      exitCriteria: "Tỷ lệ pass >= 80%; lỗi Critical đã có kế hoạch xử lý.",
      environment: "UAT",
      status: TestPlanStatus.ACTIVE,
      startDate: new Date("2026-10-19"),
      endDate: new Date("2026-12-20"),
      leadTesterId: qa2.id,
    },
    {
      code: "FINPAY-TP-003",
      title: "Kế hoạch kiểm thử hiệu năng và bảo mật",
      description: "Chuẩn bị dữ liệu tải lớn và kiểm tra rà soát hạn mức mới.",
      objectives: "Đánh giá độ trễ p95 và khả năng chịu tải giờ cao điểm.",
      scope: "QR latency, chịu tải 30 phút, mã hóa dữ liệu thẻ, nhật ký.",
      entryCriteria: "Kịch bản tải và tài khoản sandbox hoàn tất.",
      exitCriteria: "p95 < 800ms và tỷ lệ lỗi < 0,5% trong 30 phút.",
      environment: "Sandbox",
      status: TestPlanStatus.PLANNING,
      startDate: new Date("2026-12-01"),
      endDate: new Date("2026-12-26"),
      leadTesterId: tester.id,
    },
    {
      code: "FINPAY-TP-004",
      title: "Kiểm thử khói phiên bản thử nghiệm đầu tiên",
      description: "Bộ kiểm thử khói ban đầu dùng nội bộ khi dựng môi trường.",
      objectives: "Xác minh kết nối cơ sở dữ liệu và API thanh toán cơ bản.",
      scope: "Nạp tiền và hiển thị số dư mẫu.",
      entryCriteria: "Môi trường Local demo khởi động thành công.",
      exitCriteria: "Chuyển tiếp sang kế hoạch tích hợp TP-001.",
      environment: "Local",
      status: TestPlanStatus.ARCHIVED,
      startDate: new Date("2026-09-14"),
      endDate: new Date("2026-09-20"),
      leadTesterId: qa2.id,
    },
  ];
  const plans = [];
  for (const p of planDefs) {
    plans.push(
      await tx.testPlan.create({
        data: {
          projectId: project.id,
          planCode: p.code,
          title: p.title,
          description: p.description,
          objectives: p.objectives,
          scope: p.scope,
          entryCriteria: p.entryCriteria,
          exitCriteria: p.exitCriteria,
          environment: p.environment,
          status: p.status,
          startDate: p.startDate,
          endDate: p.endDate,
          leadTesterId: p.leadTesterId,
        },
      }),
    );
  }

  type CaseDef = {
    title: string;
    reqIndices: number[];
    planIndices: number[];
    priority: TestPriority;
    status: TestCaseStatus;
    authorId: string;
    execStatus?: ExecutionStatus;
    env: string;
    build: string;
    executedById: string;
    executedAt: string;
    actual?: string;
    revisedToV2?: boolean;
    v2ExecStatus?: ExecutionStatus;
    v2Actual?: string;
    v2ExecutedAt?: string;
  };

  const caseDefs: CaseDef[] = [
    {
      title: "Xác nhận OTP hợp lệ cho giao dịch trên 2 triệu",
      reqIndices: [0, 3],
      planIndices: [0, 1],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "Staging",
      build: "finpay-1.0.0",
      executedById: tester.id,
      executedAt: "2026-09-25T02:00:00Z",
      actual: "Mã OTP hợp lệ được chấp nhận và giao dịch hoàn tất ở bản v1.",
      revisedToV2: true,
      v2ExecStatus: ExecutionStatus.PASSED,
      v2Actual: "Kiểm thử bổ sung nhập sai OTP 3 lần: hệ thống khóa tạm 15 phút đúng mong đợi.",
      v2ExecutedAt: "2026-11-05T08:00:00Z",
    },
    {
      title: "Đo thời gian phản hồi p95 luồng quét QR",
      reqIndices: [1, 4],
      planIndices: [0, 2],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.FAILED,
      env: "Staging",
      build: "finpay-1.0.0",
      executedById: qa2.id,
      executedAt: "2026-09-26T03:00:00Z",
      actual: "Ở bản 1.0.0 p95 đạt 1.150ms vượt ngưỡng 800ms.",
      revisedToV2: true,
      v2ExecStatus: ExecutionStatus.PASSED,
      v2Actual: "Sau khi bổ sung bước đo ấm bộ nhớ đệm, p95 đạt 620ms.",
      v2ExecutedAt: "2026-11-06T09:30:00Z",
    },
    {
      title: "Chặn chuyển tiền vượt hạn mức 20 triệu/ngày",
      reqIndices: [2],
      planIndices: [0, 1],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "Staging",
      build: "finpay-1.0.0",
      executedById: tester.id,
      executedAt: "2026-09-27T04:00:00Z",
      actual: "Giao dịch 21.000.000 VND bị từ chối với thông báo hạn mức rõ ràng.",
    },
    {
      title: "Cho phép chuyển tiền đúng bằng hạn mức ngày",
      reqIndices: [2],
      planIndices: [0],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.PASSED,
      env: "Staging",
      build: "finpay-1.0.0",
      executedById: qa2.id,
      executedAt: "2026-09-28T04:30:00Z",
      actual: "Giao dịch 20.000.000 VND thành công và hạn mức còn lại về 0.",
    },
    {
      title: "Nạp tiền từ ngân hàng liên kết cập nhật số dư",
      reqIndices: [3],
      planIndices: [0, 3],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "Staging",
      build: "finpay-1.0.0",
      executedById: tester.id,
      executedAt: "2026-09-29T02:15:00Z",
      actual: "Số dư tăng đúng số tiền nạp sau khi ngân hàng phản hồi.",
    },
    {
      title: "Gửi lặp cùng idempotency key không trừ tiền hai lần",
      reqIndices: [5],
      planIndices: [0, 1],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.1.0",
      executedById: tester.id,
      executedAt: "2026-10-22T03:00:00Z",
      actual: "Gửi đồng thời 2 yêu cầu tạo ra 2 bản ghi trừ tiền riêng biệt.",
    },
    {
      title: "Tự động hoàn tiền khi đối tác báo lỗi timeout",
      reqIndices: [6],
      planIndices: [1],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.1.0",
      executedById: qa2.id,
      executedAt: "2026-10-23T04:00:00Z",
      actual: "Tiền tạm giữ không được hoàn lại sau 5 phút khi đối tác trả lỗi 504.",
    },
    {
      title: "Kiểm tra không lộ số thẻ đầy đủ trong nhật ký",
      reqIndices: [7],
      planIndices: [2],
      priority: TestPriority.HIGH,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.BLOCKED,
      env: "Sandbox",
      build: "finpay-1.1.0",
      executedById: tester.id,
      executedAt: "2026-10-24T05:00:00Z",
      actual: "Chưa được cấp quyền đọc nhật ký tập trung trên môi trường Sandbox.",
    },
    {
      title: "Lưu người nhận mới vào danh bạ thành công",
      reqIndices: [8],
      planIndices: [0, 1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.0.0",
      executedById: qa2.id,
      executedAt: "2026-10-05T02:00:00Z",
      actual: "Tên gợi nhớ có dấu tiếng Việt bị lỗi mã hóa khi lưu lần đầu.",
    },
    {
      title: "Tính phí giao dịch ngoại mạng đúng biểu phí",
      reqIndices: [9],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.1.0",
      executedById: tester.id,
      executedAt: "2026-10-25T03:30:00Z",
      actual: "Phí giao dịch hiển thị 0đ cho khoản chuyển trên 5 triệu đồng.",
    },
    {
      title: "Gửi thông báo biến động số dư ngay sau nạp tiền",
      reqIndices: [10],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.1.0",
      executedById: qa2.id,
      executedAt: "2026-10-26T04:15:00Z",
      actual: "Thông báo hiển thị thiếu mã đối chiếu giao dịch.",
    },
    {
      title: "Xuất biên lai giao dịch hiển thị đúng thông tin",
      reqIndices: [11],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.1.0",
      executedById: tester.id,
      executedAt: "2026-10-27T02:30:00Z",
      actual: "Biên lai HTML mở được và hiển thị đủ ngày giờ, mã giao dịch.",
    },
    {
      title: "Chịu tải 30 phút với 100 giao dịch/giây",
      reqIndices: [12],
      planIndices: [2],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.FAILED,
      env: "Sandbox",
      build: "finpay-1.1.0",
      executedById: qa2.id,
      executedAt: "2026-10-28T06:00:00Z",
      actual: "Tỷ lệ lỗi đạt 1,8% tại phút thứ 22 do nghẽn kết nối.",
    },
    {
      title: "Thu hồi phiên đăng nhập của thiết bị cũ",
      reqIndices: [13],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.FAILED,
      env: "UAT",
      build: "finpay-1.0.0",
      executedById: tester.id,
      executedAt: "2026-10-08T03:00:00Z",
      actual: "Thiết bị đã thu hồi vẫn gọi được API trong 5 phút tiếp theo.",
    },
    {
      title: "Xuất bảng đối soát cuối ngày đúng tổng tiền",
      reqIndices: [14],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: qa2.id,
      executedAt: "2026-11-02T03:00:00Z",
      actual: "Tổng tiền khớp với số liệu giao dịch trong ngày.",
    },
    {
      title: "Hiển thị định dạng tiền tệ VND và múi giờ chuẩn",
      reqIndices: [15],
      planIndices: [1],
      priority: TestPriority.LOW,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.SKIPPED,
      env: "Local",
      build: "finpay-1.2.0",
      executedById: tester.id,
      executedAt: "2026-11-03T02:00:00Z",
      actual: "Tạm hoãn chờ rà soát danh sách thiết bị màn hình nhỏ.",
    },
    {
      title: "Ghi nhật ký khi thay đổi hạn mức ví",
      reqIndices: [16],
      planIndices: [2],
      priority: TestPriority.LOW,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: qa2.id,
      executedAt: "2026-11-03T04:00:00Z",
      actual: "Nhật ký lưu đúng người thực hiện, giá trị cũ và mới.",
    },
    {
      title: "Chia hóa đơn cho 3 người có số dư lẻ",
      reqIndices: [17],
      planIndices: [1],
      priority: TestPriority.LOW,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: tester.id,
      executedAt: "2026-11-04T02:00:00Z",
      actual: "Tổng tiền sau khi làm tròn khớp hóa đơn gốc.",
    },
    {
      title: "Lọc lịch sử giao dịch theo khoảng ngày hợp lệ",
      reqIndices: [3, 4],
      planIndices: [0, 1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: qa2.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: qa2.id,
      executedAt: "2026-11-04T05:00:00Z",
      actual: "Danh sách trả đúng các giao dịch nằm trong khoảng ngày đã chọn.",
    },
    {
      title: "Thử nghiệm luồng tra soát chưa liên kết yêu cầu",
      reqIndices: [],
      planIndices: [2],
      priority: TestPriority.LOW,
      status: TestCaseStatus.DRAFT,
      authorId: tester.id,
      env: "Sandbox",
      build: "finpay-1.2.0",
      executedById: tester.id,
      executedAt: "2026-11-04T06:00:00Z",
    },
    {
      title: "Kiểm tra thông báo khi bảo trì ngân hàng đối tác",
      reqIndices: [],
      planIndices: [2],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.DRAFT,
      authorId: qa2.id,
      env: "Sandbox",
      build: "finpay-1.2.0",
      executedById: qa2.id,
      executedAt: "2026-11-04T07:00:00Z",
    },
    {
      title: "Kiểm tra tốc độ tải trang trợ giúp người dùng",
      reqIndices: [],
      planIndices: [2],
      priority: TestPriority.LOW,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: tester.id,
      executedAt: "2026-11-04T08:00:00Z",
      actual: "Trang trợ giúp hiển thị đầy đủ trong 300ms.",
    },
    {
      title: "Kiểm thử xác nhận qua SMS cú pháp cũ",
      reqIndices: [],
      planIndices: [3],
      priority: TestPriority.LOW,
      status: TestCaseStatus.DEPRECATED,
      authorId: qa2.id,
      env: "Local",
      build: "finpay-0.9.0",
      executedById: qa2.id,
      executedAt: "2026-09-18T02:00:00Z",
    },
    {
      title: "Đồng bộ danh bạ và thiết bị tin cậy sau đăng nhập lại",
      reqIndices: [8, 13],
      planIndices: [1],
      priority: TestPriority.MEDIUM,
      status: TestCaseStatus.READY,
      authorId: tester.id,
      execStatus: ExecutionStatus.PASSED,
      env: "UAT",
      build: "finpay-1.2.0",
      executedById: tester.id,
      executedAt: "2026-11-05T03:00:00Z",
      actual: "Danh bạ và danh sách thiết bị được giữ nguyên sau đăng nhập lại.",
    },
  ];

  const cases = [];
  const executions: Array<{
    id: string;
    testCaseSnapshot: Prisma.JsonValue;
  }> = [];
  for (let i = 0; i < caseDefs.length; i++) {
    const c = caseDefs[i];
    const v1Steps = makeTestSteps(
      c.title,
      "Kết quả tuân theo tiêu chí chấp nhận của yêu cầu đã liên kết.",
    );
    const tc = await tx.testCase.create({
      data: {
        projectId: project.id,
        testCode: "FINPAY-TC-" + String(i + 1).padStart(3, "0"),
        title: c.title,
        preconditions:
          "Dự án FinPay đang hoạt động; tài khoản ví mẫu có số dư 10.000.000 VND.",
        testSteps: v1Steps,
        testData: "Tài khoản thử nghiệm; mã giao dịch giả lập FINPAY-DEMO.",
        expectedResult:
          "Hệ thống xử lý chính xác, không phát sinh lỗi ngoài dự kiến.",
        priority: c.priority,
        status: c.status,
        revision: 1,
        authorId: c.authorId,
        planMemberships: {
          create: c.planIndices.map((pi) => ({ testPlanId: plans[pi].id })),
        },
        requirementLinks: {
          create: c.reqIndices.map((ri) => ({
            projectId: project.id,
            requirementId: reqs[ri].id,
            reviewedVersionId: v1Versions[ri].id,
            reviewedById: c.authorId,
          })),
        },
      },
    });
    const v1Snap = makeSnapshot(tc, 1, v1Steps);
    let latestExec = { id: "", testCaseSnapshot: v1Snap as Prisma.JsonValue };
    if (c.execStatus) {
      const exec = await tx.testExecution.create({
        data: {
          projectId: project.id,
          testCaseId: tc.id,
          testPlanId: plans[c.planIndices[0]].id,
          testCaseRevision: 1,
          testCaseSnapshot: v1Snap,
          executedById: c.executedById,
          status: c.execStatus,
          actualResult: c.actual || "Kết quả thực thi ghi nhận thành công.",
          environment: c.env,
          buildVersion: c.build,
          executedAt: new Date(c.executedAt),
          requirementVersions: {
            create: c.reqIndices.map((ri) => ({
              requirementVersionId: v1Versions[ri].id,
            })),
          },
        },
      });
      latestExec = exec;
    }
    if (c.revisedToV2 && c.v2ExecStatus && c.v2ExecutedAt) {
      const v2Steps = [
        ...v1Steps,
        {
          action: "Kiểm tra lại điều kiện biên và nhật ký hệ thống sau xử lý.",
          expectedResult: "Nhật ký đầy đủ, không phát sinh trạng thái bất thường.",
        },
      ];
      const updated = await tx.testCase.update({
        where: { id: tc.id },
        data: {
          revision: 2,
          testSteps: v2Steps,
          expectedResult:
            "Đáp ứng tiêu chí chấp nhận và bổ sung kiểm chứng điều kiện biên ở revision 2.",
        },
      });
      const v2Snap = makeSnapshot(updated, 2, v2Steps);
      latestExec = await tx.testExecution.create({
        data: {
          projectId: project.id,
          testCaseId: tc.id,
          testPlanId: plans[c.planIndices[1] ?? c.planIndices[0]].id,
          testCaseRevision: 2,
          testCaseSnapshot: v2Snap,
          executedById: c.executedById,
          status: c.v2ExecStatus,
          actualResult: c.v2Actual || "Kết quả revision 2 đạt yêu cầu.",
          environment: "UAT",
          buildVersion: "finpay-1.2.0",
          executedAt: new Date(c.v2ExecutedAt),
          requirementVersions: {
            create: c.reqIndices.map((ri) => ({
              requirementVersionId: v1Versions[ri].id,
            })),
          },
        },
      });
      cases.push(updated);
    } else {
      cases.push(tc);
    }
    executions.push(latestExec);
  }

  // 10 defects covering all 5 severities, all 3 priorities, all 8 statuses, both sources
  const bugDefs: Array<{
    title: string;
    caseIndex: number;
    status: DefectStatus;
    severity: DefectSeverity;
    priority: DefectPriority;
    source: DefectSource;
    assigneeId?: string;
    reporterId: string;
    createdAt: string;
    attachVerificationTarget?: boolean;
    resolvedAt?: string;
    closedAt?: string;
    resolutionNotes?: string;
    retestStatus?: ExecutionStatus;
    retestAt?: string;
    retestActual?: string;
  }> = [
    {
      title: "Gợi ý làm tròn chưa giải thích rõ khi chia hóa đơn 3 người",
      caseIndex: 17,
      status: DefectStatus.NEW,
      severity: DefectSeverity.MINOR,
      priority: DefectPriority.LOW,
      source: DefectSource.MANUAL,
      reporterId: tester.id,
      createdAt: "2026-11-05T02:00:00Z",
    },
    {
      title: "Hoàn tiền tự động chậm quá 5 phút khi đối tác lỗi 504",
      caseIndex: 6,
      status: DefectStatus.ASSIGNED,
      severity: DefectSeverity.CRITICAL,
      priority: DefectPriority.HIGH,
      source: DefectSource.EXECUTION,
      assigneeId: dev.id,
      reporterId: qa2.id,
      createdAt: "2026-10-23T05:00:00Z",
    },
    {
      title: "Gửi lặp yêu cầu thanh toán gây trừ tiền hai lần",
      caseIndex: 5,
      status: DefectStatus.IN_PROGRESS,
      severity: DefectSeverity.BLOCKER,
      priority: DefectPriority.HIGH,
      source: DefectSource.EXECUTION,
      assigneeId: dev2.id,
      reporterId: tester.id,
      createdAt: "2026-10-22T04:00:00Z",
    },
    {
      title: "Tiêu đề biên lai HTML thiếu tên dự án khi in PDF",
      caseIndex: 11,
      status: DefectStatus.RESOLVED,
      severity: DefectSeverity.MAJOR,
      priority: DefectPriority.MEDIUM,
      source: DefectSource.MANUAL,
      assigneeId: dev.id,
      reporterId: qa2.id,
      createdAt: "2026-10-27T04:00:00Z",
      resolvedAt: "2026-10-28T02:00:00Z",
      resolutionNotes:
        "Đã bổ sung tiêu đề dự án vào mẫu biên lai; chờ Tester chọn ca xác minh để kiểm tra lại.",
      attachVerificationTarget: false,
    },
    {
      title: "Thông báo biến động số dư thiếu mã đối chiếu giao dịch",
      caseIndex: 10,
      status: DefectStatus.RESOLVED,
      severity: DefectSeverity.MAJOR,
      priority: DefectPriority.HIGH,
      source: DefectSource.EXECUTION,
      assigneeId: dev2.id,
      reporterId: qa2.id,
      createdAt: "2026-10-26T05:00:00Z",
      resolvedAt: "2026-10-27T05:00:00Z",
      resolutionNotes: "Đã kèm mã đối chiếu giao dịch vào nội dung thông báo.",
      attachVerificationTarget: true,
    },
    {
      title: "Tỷ lệ lỗi vượt 1,8% khi chịu tải 100 giao dịch/giây",
      caseIndex: 12,
      status: DefectStatus.RETEST,
      severity: DefectSeverity.CRITICAL,
      priority: DefectPriority.HIGH,
      source: DefectSource.EXECUTION,
      assigneeId: dev.id,
      reporterId: qa2.id,
      createdAt: "2026-10-28T07:00:00Z",
      resolvedAt: "2026-10-30T07:00:00Z",
      resolutionNotes: "Đã tăng kích thước pool kết nối và tối ưu truy vấn tổng hợp.",
      attachVerificationTarget: true,
    },
    {
      title: "Tên gợi nhớ tiếng Việt trong danh bạ bị lỗi mã hóa",
      caseIndex: 8,
      status: DefectStatus.CLOSED,
      severity: DefectSeverity.MAJOR,
      priority: DefectPriority.MEDIUM,
      source: DefectSource.EXECUTION,
      assigneeId: dev.id,
      reporterId: qa2.id,
      createdAt: "2026-10-05T03:00:00Z",
      resolvedAt: "2026-10-05T21:00:00Z",
      closedAt: "2026-10-06T03:00:00Z",
      resolutionNotes: "Đã chuẩn hóa UTF-8 khi lưu và hiển thị danh bạ.",
      attachVerificationTarget: true,
      retestStatus: ExecutionStatus.PASSED,
      retestAt: "2026-10-06T03:00:00Z",
      retestActual: "Lưu và hiển thị chính xác tên tiếng Việt có dấu.",
    },
    {
      title: "Biểu tượng thiết bị cũ chưa tự ẩn sau khi thu hồi phiên",
      caseIndex: 13,
      status: DefectStatus.CLOSED,
      severity: DefectSeverity.TRIVIAL,
      priority: DefectPriority.LOW,
      source: DefectSource.EXECUTION,
      assigneeId: dev2.id,
      reporterId: tester.id,
      createdAt: "2026-10-08T04:00:00Z",
      resolvedAt: "2026-10-08T10:00:00Z",
      closedAt: "2026-10-08T14:00:00Z",
      resolutionNotes: "Đã làm mới danh sách thiết bị và thu hồi token tức thời.",
      attachVerificationTarget: true,
      retestStatus: ExecutionStatus.PASSED,
      retestAt: "2026-10-08T14:00:00Z",
      retestActual: "Thiết bị đã thu hồi bị đăng xuất ngay và ẩn khỏi danh sách.",
    },
    {
      title: "Phí giao dịch ngoại mạng vẫn hiển thị 0đ trên 5 triệu",
      caseIndex: 9,
      status: DefectStatus.REOPENED,
      severity: DefectSeverity.CRITICAL,
      priority: DefectPriority.HIGH,
      source: DefectSource.EXECUTION,
      assigneeId: dev.id,
      reporterId: tester.id,
      createdAt: "2026-10-25T04:00:00Z",
      resolvedAt: "2026-10-26T04:00:00Z",
      resolutionNotes: "Đã cập nhật điều kiện bậc phí cho giao dịch từ 5 triệu.",
      attachVerificationTarget: true,
      retestStatus: ExecutionStatus.FAILED,
      retestAt: "2026-10-27T08:00:00Z",
      retestActual: "Với giao dịch đúng 5.000.000 VND phí vẫn tính 0đ; mở lại lỗi.",
    },
    {
      title: "Đề nghị đổi màu tiêu đề bảng đối soát cuối ngày",
      caseIndex: 14,
      status: DefectStatus.REJECTED,
      severity: DefectSeverity.TRIVIAL,
      priority: DefectPriority.LOW,
      source: DefectSource.MANUAL,
      assigneeId: dev2.id,
      reporterId: qa2.id,
      createdAt: "2026-11-02T05:00:00Z",
    },
  ];

  const defects = [];
  for (let i = 0; i < bugDefs.length; i++) {
    const d = bugDefs[i];
    const tc = cases[d.caseIndex];
    const versionIds = caseDefs[d.caseIndex].reqIndices.map(
      (ri) => v1Versions[ri].id,
    );
    const hasVerification = Boolean(d.attachVerificationTarget);
    const defect = await tx.defect.create({
      data: {
        projectId: project.id,
        defectCode: "FINPAY-BUG-" + String(i + 1).padStart(3, "0"),
        source: d.source,
        testExecutionId:
          d.source === DefectSource.MANUAL
            ? undefined
            : executions[d.caseIndex].id,
        title: d.title,
        description:
          "Lỗi được ghi nhận trong kịch bản demo FinPay phục vụ minh họa quy trình theo dõi và xác minh lỗi.",
        stepsToReproduce:
          "1. Mở dự án FINPAY trên môi trường UAT. 2. Thực hiện: " +
          tc.title +
          ". 3. Quan sát kết quả sai khác so với tiêu chí chấp nhận.",
        severity: d.severity,
        priority: d.priority,
        status: d.status,
        reporterId: d.reporterId,
        assigneeId: d.assigneeId,
        createdAt: new Date(d.createdAt),
        resolutionNotes: d.resolutionNotes,
        resolvedAt: d.resolvedAt ? new Date(d.resolvedAt) : undefined,
        closedAt: d.closedAt ? new Date(d.closedAt) : undefined,
        verificationTestCaseId: hasVerification ? tc.id : undefined,
        verificationTestCaseRevision: hasVerification ? tc.revision : undefined,
        verificationVersionIds: hasVerification ? versionIds : [],
        verificationNote: hasVerification
          ? "Gắn ca kiểm thử tương ứng để thực hiện kiểm tra lại."
          : undefined,
        requirementVersions: {
          create: versionIds.map((requirementVersionId) => ({
            requirementVersionId,
          })),
        },
        history: {
          create: {
            toStatus: DefectStatus.NEW,
            actorId: d.reporterId,
            note: "Ghi nhận lỗi ban đầu.",
            createdAt: new Date(d.createdAt),
          },
        },
      },
    });
    const baseMs = new Date(d.createdAt).getTime();
    if (d.status !== DefectStatus.NEW) {
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.NEW,
          toStatus: DefectStatus.ASSIGNED,
          actorId: pm.id,
          note: "Phân công lập trình viên xử lý.",
          createdAt: new Date(baseMs + 30 * 60000),
        },
      });
    }
    if (d.status === DefectStatus.REJECTED) {
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.ASSIGNED,
          toStatus: DefectStatus.REJECTED,
          actorId: pm.id,
          note: "Yêu cầu thẩm mỹ nằm ngoài phạm vi lỗi chức năng.",
          createdAt: new Date(baseMs + 90 * 60000),
        },
      });
    }
    if (
      (
        [
          DefectStatus.IN_PROGRESS,
          DefectStatus.RESOLVED,
          DefectStatus.RETEST,
          DefectStatus.CLOSED,
          DefectStatus.REOPENED,
        ] as DefectStatus[]
      ).includes(d.status)
    ) {
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.ASSIGNED,
          toStatus: DefectStatus.IN_PROGRESS,
          actorId: d.assigneeId || dev.id,
          note: "Đang tái hiện và sửa lỗi.",
          createdAt: new Date(baseMs + 60 * 60000),
        },
      });
    }
    if (
      d.resolvedAt &&
      (
        [
          DefectStatus.RESOLVED,
          DefectStatus.RETEST,
          DefectStatus.CLOSED,
          DefectStatus.REOPENED,
        ] as DefectStatus[]
      ).includes(d.status)
    ) {
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.IN_PROGRESS,
          toStatus: DefectStatus.RESOLVED,
          actorId: d.assigneeId || dev.id,
          note: d.resolutionNotes || "Đã sửa lỗi, chờ kiểm tra lại.",
          createdAt: new Date(d.resolvedAt),
        },
      });
    }
    if (
      (
        [
          DefectStatus.RETEST,
          DefectStatus.CLOSED,
          DefectStatus.REOPENED,
        ] as DefectStatus[]
      ).includes(d.status) &&
      d.resolvedAt
    ) {
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.RESOLVED,
          toStatus: DefectStatus.RETEST,
          actorId: d.reporterId,
          note: "Bắt đầu kiểm tra lại bản sửa.",
          createdAt: new Date(new Date(d.resolvedAt).getTime() + 60 * 60000),
        },
      });
    }
    if (
      d.retestStatus &&
      d.retestAt &&
      (d.status === DefectStatus.CLOSED || d.status === DefectStatus.REOPENED)
    ) {
      const retestExec = await tx.testExecution.create({
        data: {
          projectId: project.id,
          testCaseId: tc.id,
          testPlanId: plans[caseDefs[d.caseIndex].planIndices[0]].id,
          testCaseRevision: tc.revision,
          testCaseSnapshot: executions[d.caseIndex]
            .testCaseSnapshot as Prisma.InputJsonValue,
          executedById: d.reporterId,
          status: d.retestStatus,
          actualResult: d.retestActual || "Kết quả kiểm tra lại đã ghi nhận.",
          environment: "UAT",
          buildVersion: "finpay-1.2.0",
          executedAt: new Date(d.retestAt),
          requirementVersions: {
            create: versionIds.map((requirementVersionId) => ({
              requirementVersionId,
            })),
          },
        },
      });
      await tx.defectStatusHistory.create({
        data: {
          defectId: defect.id,
          fromStatus: DefectStatus.RETEST,
          toStatus: d.status,
          actorId: d.reporterId,
          testExecutionId: retestExec.id,
          note: d.retestActual,
          createdAt: new Date(d.retestAt),
        },
      });
    }
    defects.push(defect);
  }

  // Requirement versioning scenarios:
  // 1) FINPAY-REQ-001: approved v1 + pending UNDER_REVIEW v2 (currentVersionId !== approvedVersionId)
  const req1V2 = await tx.requirementVersion.create({
    data: {
      requirementId: reqs[0].id,
      sequence: 2,
      versionNumber: "v2",
      title: v1Versions[0].title,
      description:
        v1Versions[0].description +
        " Giảm ngưỡng bắt buộc OTP xuống 1.000.000 VND và khóa tạm 15 phút nếu nhập sai 3 lần.",
      acceptanceCriteria:
        v1Versions[0].acceptanceCriteria +
        " Hệ thống phải ghi nhận số lần nhập sai và hiển thị thời gian mở khóa còn lại.",
      type: v1Versions[0].type,
      priority: v1Versions[0].priority,
      storyPoints: v1Versions[0].storyPoints,
      modifiedById: pm.id,
      reviewStatus: ReviewStatus.UNDER_REVIEW,
      changeReason: "Siết chặt chính sách xác thực theo góp ý bảo mật.",
    },
  });
  await tx.requirement.update({
    where: { id: reqs[0].id },
    data: {
      currentVersionId: req1V2.id,
      currentVersion: "v2",
      revision: 2,
    },
  });

  // 2) FINPAY-REQ-002: approved v1 + pending DRAFT v2 (currentVersionId !== approvedVersionId)
  const req2V2 = await tx.requirementVersion.create({
    data: {
      requirementId: reqs[1].id,
      sequence: 2,
      versionNumber: "v2",
      title: v1Versions[1].title,
      description:
        v1Versions[1].description +
        " Mục tiêu nâng tải lên 200 giao dịch/giây với p95 dưới 600ms.",
      acceptanceCriteria:
        v1Versions[1].acceptanceCriteria +
        " Xác minh bằng kịch bản tải hỗn hợp thanh toán QR và kiểm tra số dư.",
      type: v1Versions[1].type,
      priority: v1Versions[1].priority,
      storyPoints: 8,
      modifiedById: pm.id,
      reviewStatus: ReviewStatus.DRAFT,
      changeReason: "Bản nháp mục tiêu hiệu năng cho đợt mở rộng cuối năm.",
    },
  });
  await tx.requirement.update({
    where: { id: reqs[1].id },
    data: {
      currentVersionId: req2V2.id,
      currentVersion: "v2",
      revision: 2,
    },
  });

  // 3) FINPAY-REQ-003: approved v2 baseline -> mark existing v1 test links NEEDS_REVIEW
  const req3V2 = await tx.requirementVersion.create({
    data: {
      requirementId: reqs[2].id,
      sequence: 2,
      versionNumber: "v2",
      title: v1Versions[2].title,
      description:
        "Điều chỉnh hạn mức tài khoản chưa định danh nâng cao xuống 15.000.000 VND/ngày và tối đa 5.000.000 VND/lần.",
      acceptanceCriteria:
        "Từ chối giao dịch vượt hạn mức ngày hoặc hạn mức lần; hiển thị rõ giá trị còn lại.",
      type: v1Versions[2].type,
      priority: v1Versions[2].priority,
      storyPoints: v1Versions[2].storyPoints,
      modifiedById: pm.id,
      reviewStatus: ReviewStatus.APPROVED,
      approvedById: pm.id,
      approvedAt: new Date("2026-11-01T07:00:00Z"),
      changeReason: "Cập nhật hạn mức theo quy định kiểm soát rủi ro mới.",
    },
  });
  await tx.requirement.update({
    where: { id: reqs[2].id },
    data: {
      currentVersionId: req3V2.id,
      approvedVersionId: req3V2.id,
      currentVersion: "v2",
      description: req3V2.description,
      acceptanceCriteria: req3V2.acceptanceCriteria,
      revision: 2,
    },
  });
  await tx.requirementTestCase.updateMany({
    where: { requirementId: reqs[2].id },
    data: {
      status: LinkStatus.NEEDS_REVIEW,
      reviewReason:
        "Baseline v2 giảm hạn mức xuống 15.000.000 VND/ngày; cần rà soát lại bộ test v1.",
    },
  });

  // Notifications for all 3 roles (unread + read)
  await tx.notification.createMany({
    data: [
      {
        projectId: project.id,
        userId: pm.id,
        type: "REQUIREMENT_SUBMITTED",
        title: "Yêu cầu chờ phê duyệt baseline",
        message:
          "FINPAY-REQ-019 (Đặt lịch thanh toán hóa đơn định kỳ) đang chờ duyệt.",
        entityType: "requirement",
        entityId: reqs[18].id,
        createdAt: new Date("2026-11-06T08:00:00Z"),
      },
      {
        projectId: project.id,
        userId: pm.id,
        type: "DEFECT_CREATED",
        title: "Lỗi Blocker đang được xử lý",
        message:
          "FINPAY-BUG-003 (Gửi lặp yêu cầu thanh toán gây trừ tiền hai lần) cần theo dõi sát.",
        entityType: "defect",
        entityId: defects[2].id,
        createdAt: new Date("2026-11-06T09:00:00Z"),
      },
      {
        projectId: project.id,
        userId: pm.id,
        type: "DEFECT_CLOSED",
        title: "Lỗi đã đóng sau kiểm tra lại",
        message:
          "FINPAY-BUG-007 đã được xác minh đạt và đóng thành công.",
        entityType: "defect",
        entityId: defects[6].id,
        createdAt: new Date("2026-10-06T03:05:00Z"),
        readAt: new Date("2026-10-06T04:00:00Z"),
      },
      {
        projectId: project.id,
        userId: dev.id,
        type: "DEFECT_ASSIGNED",
        title: "Lỗi Critical được phân công cho bạn",
        message:
          "FINPAY-BUG-002 (Hoàn tiền tự động chậm quá 5 phút) đang chờ điều tra.",
        entityType: "defect",
        entityId: defects[1].id,
        createdAt: new Date("2026-11-06T07:30:00Z"),
      },
      {
        projectId: project.id,
        userId: dev.id,
        type: "DEFECT_REOPENED",
        title: "Lỗi bị mở lại sau kiểm tra lại",
        message:
          "FINPAY-BUG-009 (Phí giao dịch ngoại mạng) vẫn tính 0đ ở mốc 5.000.000 VND.",
        entityType: "defect",
        entityId: defects[8].id,
        createdAt: new Date("2026-11-06T09:30:00Z"),
      },
      {
        projectId: project.id,
        userId: dev.id,
        type: "BASELINE_CHANGED",
        title: "Baseline FINPAY-REQ-003 đã cập nhật v2",
        message: "Hạn mức tài khoản chưa định danh đã đổi sang 15.000.000 VND/ngày.",
        entityType: "requirement",
        entityId: reqs[2].id,
        createdAt: new Date("2026-11-01T07:05:00Z"),
        readAt: new Date("2026-11-01T08:00:00Z"),
      },
      {
        projectId: project.id,
        userId: dev2.id,
        type: "DEFECT_ASSIGNED",
        title: "Lỗi Blocker được giao cho bạn",
        message:
          "FINPAY-BUG-003 (Gửi lặp yêu cầu thanh toán) đang chờ hoàn tất bản sửa.",
        entityType: "defect",
        entityId: defects[2].id,
        createdAt: new Date("2026-11-06T08:30:00Z"),
      },
      {
        projectId: project.id,
        userId: dev2.id,
        type: "BASELINE_CHANGED",
        title: "Baseline FINPAY-REQ-003 đã duyệt v2",
        message: "Kiểm tra lại tác động đối với các ca kiểm thử đã liên kết.",
        entityType: "requirement",
        entityId: reqs[2].id,
        createdAt: new Date("2026-11-01T07:06:00Z"),
        readAt: new Date("2026-11-01T09:00:00Z"),
      },
      {
        projectId: project.id,
        userId: tester.id,
        type: "BASELINE_CHANGED",
        title: "Rà soát test cho FINPAY-REQ-003 v2",
        message:
          "Baseline v2 giảm hạn mức xuống 15.000.000 VND/ngày; 2 ca kiểm thử cần rà soát.",
        entityType: "requirement",
        entityId: reqs[2].id,
        createdAt: new Date("2026-11-01T07:10:00Z"),
      },
      {
        projectId: project.id,
        userId: tester.id,
        type: "DEFECT_RESOLVED",
        title: "Lỗi đã sửa, cần chọn ca xác minh",
        message:
          "FINPAY-BUG-004 (Tiêu đề biên lai HTML) đang ở trạng thái RESOLVED chưa gắn ca kiểm thử.",
        entityType: "defect",
        entityId: defects[3].id,
        createdAt: new Date("2026-11-06T10:00:00Z"),
      },
      {
        projectId: project.id,
        userId: tester.id,
        type: "DEFECT_RETEST",
        title: "Lỗi sẵn sàng kiểm tra lại",
        message: "FINPAY-BUG-006 (Chịu tải 100 giao dịch/giây) đã vào trạng thái RETEST.",
        entityType: "defect",
        entityId: defects[5].id,
        createdAt: new Date("2026-10-30T08:00:00Z"),
        readAt: new Date("2026-10-30T09:00:00Z"),
      },
      {
        projectId: project.id,
        userId: qa2.id,
        type: "BASELINE_CHANGED",
        title: "Rà soát ca kiểm thử FINPAY-REQ-003 v2",
        message: "Liên kết của FINPAY-TC-004 đã chuyển sang trạng thái cần rà soát.",
        entityType: "requirement",
        entityId: reqs[2].id,
        createdAt: new Date("2026-11-01T07:12:00Z"),
      },
      {
        projectId: project.id,
        userId: qa2.id,
        type: "DEFECT_RESOLVED",
        title: "FINPAY-BUG-005 đã hoàn tất sửa lỗi",
        message: "Đã kèm mã đối chiếu giao dịch; sẵn sàng kiểm tra lại.",
        entityType: "defect",
        entityId: defects[4].id,
        createdAt: new Date("2026-10-27T05:05:00Z"),
        readAt: new Date("2026-10-27T06:00:00Z"),
      },
    ],
  });

  console.log(
    "Created FINPAY: 24 requirements, 4 plans, 24 test cases, 10 defects, notifications for all roles.",
  );
}

async function seedLegacy(
  tx: Prisma.TransactionClient,
  members: { pm: { id: string }; dev: { id: string }; tester: { id: string } },
) {
  const existing = await tx.project.findUnique({ where: { key: "LEGACY" } });
  if (existing) {
    if (!existing.description?.startsWith(DEMO_MARKER))
      throw new Error(
        "Project key LEGACY is already used by non-demo data; seed has not modified that project.",
      );
    console.log("LEGACY sample already exists; existing data preserved.");
    return;
  }

  const { pm, dev, tester } = members;
  const project = await tx.project.create({
    data: {
      key: "LEGACY",
      name: "Legacy · Hệ thống lưu trữ cũ",
      description:
        DEMO_MARKER +
        " Dự án mẫu đã lưu trữ để trình diễn chế độ chỉ đọc và khóa thao tác ghi.",
      status: ProjectStatus.ARCHIVED,
      ownerId: pm.id,
      startDate: new Date("2026-01-10"),
      targetDate: new Date("2026-06-30"),
      members: {
        create: [
          { userId: pm.id, role: ProjectRole.PROJECT_MANAGER },
          { userId: dev.id, role: ProjectRole.DEVELOPER },
          { userId: tester.id, role: ProjectRole.TESTER },
        ],
      },
    },
  });

  const legacyReqs = [];
  const legacyVersions = [];
  const defs = [
    {
      code: "LEGACY-REQ-001",
      title: "Tra cứu hồ sơ lưu trữ theo mã văn bản",
      description: "Cho phép tìm kiếm nhanh hồ sơ cũ trong kho lưu trữ đã chốt.",
      status: RequirementStatus.VERIFIED,
    },
    {
      code: "LEGACY-REQ-002",
      title: "Xuất báo cáo định kỳ dạng bảng tĩnh",
      description: "Báo cáo tổng kết quý phục vụ đối chiếu lịch sử dự án cũ.",
      status: RequirementStatus.DEPRECATED,
    },
  ];
  for (const d of defs) {
    const req = await tx.requirement.create({
      data: {
        projectId: project.id,
        reqCode: d.code,
        title: d.title,
        description: d.description,
        acceptanceCriteria: "Dữ liệu lịch sử hiển thị chính xác ở chế độ chỉ đọc.",
        type: RequirementType.FUNCTIONAL,
        priority: RequirementPriority.MEDIUM,
        status: d.status,
        storyPoints: 3,
        createdById: pm.id,
        assignedToId: dev.id,
      },
    });
    const v1 = await tx.requirementVersion.create({
      data: {
        requirementId: req.id,
        sequence: 1,
        versionNumber: "v1",
        title: d.title,
        description: d.description,
        acceptanceCriteria: req.acceptanceCriteria,
        type: req.type,
        priority: req.priority,
        storyPoints: req.storyPoints,
        modifiedById: pm.id,
        reviewStatus: ReviewStatus.APPROVED,
        approvedById: pm.id,
        approvedAt: new Date("2026-02-01T02:00:00Z"),
        changeReason: "Baseline cuối cùng trước khi lưu trữ dự án.",
      },
    });
    legacyReqs.push(
      await tx.requirement.update({
        where: { id: req.id },
        data: { currentVersionId: v1.id, approvedVersionId: v1.id },
      }),
    );
    legacyVersions.push(v1);
  }

  const plan = await tx.testPlan.create({
    data: {
      projectId: project.id,
      planCode: "LEGACY-TP-001",
      title: "Kiểm thử chốt lưu trữ giai đoạn cuối",
      description: "Xác nhận dữ liệu hồ sơ cũ toàn vẹn trước khi lưu trữ.",
      objectives: "Đảm bảo không thất thoát dữ liệu lịch sử.",
      scope: "Tra cứu hồ sơ và xuất bảng tổng kết.",
      entryCriteria: "Đã đóng băng phạm vi hệ thống cũ.",
      exitCriteria: "Toàn bộ ca kiểm thử đều đạt và đã đóng lỗi.",
      environment: "Production Snapshot",
      status: TestPlanStatus.ARCHIVED,
      startDate: new Date("2026-06-01"),
      endDate: new Date("2026-06-25"),
      leadTesterId: tester.id,
    },
  });

  const legacyCases = [];
  for (let i = 0; i < 2; i++) {
    const title =
      i === 0
        ? "Tìm đúng hồ sơ theo mã văn bản cũ"
        : "Xuất bảng tổng kết lịch sử đúng định dạng";
    const steps = makeTestSteps(title, "Dữ liệu hiển thị đầy đủ và khớp bản lưu.");
    const tc = await tx.testCase.create({
      data: {
        projectId: project.id,
        testCode: "LEGACY-TC-" + String(i + 1).padStart(3, "0"),
        title,
        preconditions: "Môi trường lưu trữ chỉ đọc đã sẵn sàng.",
        testSteps: steps,
        expectedResult: "Kết quả đúng với dữ liệu trước khi đóng dự án.",
        priority: TestPriority.MEDIUM,
        status: TestCaseStatus.READY,
        authorId: tester.id,
        planMemberships: { create: { testPlanId: plan.id } },
        requirementLinks: {
          create: {
            projectId: project.id,
            requirementId: legacyReqs[i].id,
            reviewedVersionId: legacyVersions[i].id,
            reviewedById: tester.id,
          },
        },
      },
    });
    const exec = await tx.testExecution.create({
      data: {
        projectId: project.id,
        testCaseId: tc.id,
        testPlanId: plan.id,
        testCaseRevision: 1,
        testCaseSnapshot: makeSnapshot(tc, 1, steps),
        executedById: tester.id,
        status: ExecutionStatus.PASSED,
        actualResult: "Kiểm tra đạt trước khi lưu trữ dự án.",
        environment: "Production Snapshot",
        buildVersion: "legacy-final",
        executedAt: new Date(`2026-06-15T0${i + 2}:00:00Z`),
        requirementVersions: {
          create: { requirementVersionId: legacyVersions[i].id },
        },
      },
    });
    legacyCases.push({ tc, exec });
  }

  await tx.defect.create({
    data: {
      projectId: project.id,
      defectCode: "LEGACY-BUG-001",
      source: DefectSource.MANUAL,
      title: "Chậm tải trang đầu tiên khi mở danh sách hồ sơ 2025",
      description: "Lỗi nhỏ đã được khắc phục hoàn tất trước ngày đóng dự án.",
      stepsToReproduce: "1. Mở trang tra cứu lưu trữ. 2. Lọc toàn bộ hồ sơ năm 2025.",
      severity: DefectSeverity.MINOR,
      priority: DefectPriority.LOW,
      status: DefectStatus.CLOSED,
      reporterId: tester.id,
      assigneeId: dev.id,
      createdAt: new Date("2026-06-10T02:00:00Z"),
      resolvedAt: new Date("2026-06-12T04:00:00Z"),
      closedAt: new Date("2026-06-15T04:00:00Z"),
      resolutionNotes: "Đã bổ sung phân trang cho truy vấn lịch sử.",
      verificationTestCaseId: legacyCases[0].tc.id,
      verificationTestCaseRevision: 1,
      verificationVersionIds: [legacyVersions[0].id],
      verificationNote: "Đã xác minh trước khi chuyển dự án sang ARCHIVED.",
      requirementVersions: {
        create: { requirementVersionId: legacyVersions[0].id },
      },
      history: {
        create: [
          {
            toStatus: DefectStatus.NEW,
            actorId: tester.id,
            note: "Ghi nhận trong đợt kiểm thử chốt lưu trữ.",
            createdAt: new Date("2026-06-10T02:00:00Z"),
          },
          {
            fromStatus: DefectStatus.NEW,
            toStatus: DefectStatus.ASSIGNED,
            actorId: pm.id,
            createdAt: new Date("2026-06-10T03:00:00Z"),
          },
          {
            fromStatus: DefectStatus.ASSIGNED,
            toStatus: DefectStatus.IN_PROGRESS,
            actorId: dev.id,
            createdAt: new Date("2026-06-11T02:00:00Z"),
          },
          {
            fromStatus: DefectStatus.IN_PROGRESS,
            toStatus: DefectStatus.RESOLVED,
            actorId: dev.id,
            note: "Đã bổ sung phân trang.",
            createdAt: new Date("2026-06-12T04:00:00Z"),
          },
          {
            fromStatus: DefectStatus.RESOLVED,
            toStatus: DefectStatus.CLOSED,
            actorId: tester.id,
            testExecutionId: legacyCases[0].exec.id,
            note: "Xác nhận đạt trước khi lưu trữ.",
            createdAt: new Date("2026-06-15T04:00:00Z"),
          },
        ],
      },
    },
  });

  console.log(
    "Created LEGACY (ARCHIVED): 2 requirements, 1 plan, 2 test cases, 1 closed defect.",
  );
}

async function main() {
  const passwordHash = await bcrypt.hash(
    process.env.DEMO_PASSWORD || "ReqQuality123!",
    12,
  );
  const accounts = [
    {
      email: "pm@reqquality.local",
      fullName: "Quốc Hướng · Project Manager",
      role: ProjectRole.PROJECT_MANAGER,
    },
    {
      email: "dev@reqquality.local",
      fullName: "Developer Demo",
      role: ProjectRole.DEVELOPER,
    },
    {
      email: "tester@reqquality.local",
      fullName: "Đức Huy · Tester",
      role: ProjectRole.TESTER,
    },
  ];
  const extraAccounts = [
    {
      email: "dev2@reqquality.local",
      fullName: "Minh Khôi · Developer",
      role: ProjectRole.DEVELOPER,
    },
    {
      email: "qa2@reqquality.local",
      fullName: "Lan Anh · Tester",
      role: ProjectRole.TESTER,
    },
  ];
  await prisma.$transaction(
    async (tx) => {
      const users = [];
      for (const account of accounts)
        users.push(
          await tx.user.upsert({
            where: { email: account.email },
            update: {},
            create: {
              email: account.email,
              fullName: account.fullName,
              passwordHash,
            },
          }),
        );
      const extraUsers = [];
      for (const account of extraAccounts)
        extraUsers.push(
          await tx.user.upsert({
            where: { email: account.email },
            update: {},
            create: {
              email: account.email,
              fullName: account.fullName,
              passwordHash,
            },
          }),
        );
      const [pm, dev, tester] = users;
      const [dev2, qa2] = extraUsers;
      const existing = await tx.project.findUnique({ where: { key: "ECOMM" } });
      if (existing) {
        if (!existing.description?.startsWith(DEMO_MARKER))
          throw new Error(
            "Project key ECOMM is already used by non-demo data; seed has not modified that project.",
          );
        console.log("ECOMM sample already exists; existing data preserved.");
      } else {
        const project = await tx.project.create({
          data: {
            key: "ECOMM",
            name: "Commerce · Quản lý bán hàng",
            description:
              DEMO_MARKER + " Dự án mẫu kiểm thử yêu cầu, phiên bản và lỗi.",
            ownerId: pm.id,
            startDate: new Date("2026-09-07"),
            targetDate: new Date("2026-12-26"),
            members: {
              create: users.map((u, i) => ({
                userId: u.id,
                role: accounts[i].role,
              })),
            },
          },
        });
        const definitions = [
          [
            "Đăng nhập và bảo vệ phiên người dùng",
            "Cho phép đăng nhập bằng email/mật khẩu hợp lệ, từ chối mật khẩu sai và bảo vệ màn hình riêng tư.",
            RequirementType.FUNCTIONAL,
          ],
          [
            "Giỏ hàng kiểm tra tồn kho",
            "Chỉ cho phép thêm số lượng sản phẩm dương và không vượt số lượng tồn kho.",
            RequirementType.FUNCTIONAL,
          ],
          [
            "Áp dụng mã giảm giá",
            "Người mua áp dụng voucher hợp lệ, xem số tiền giảm và thông báo khi voucher hết hạn.",
            RequirementType.USER_STORY,
          ],
          [
            "Thanh toán và tổng tiền",
            "Tính tổng đơn hàng chính xác bao gồm phí giao hàng và giảm giá.",
            RequirementType.FUNCTIONAL,
          ],
          [
            "Danh mục sản phẩm phản hồi ổn định",
            "Danh mục trả về trong 500ms với bộ dữ liệu demo 100 sản phẩm; hiển thị trạng thái lỗi mạng rõ ràng.",
            RequirementType.NON_FUNCTIONAL,
          ],
          [
            "Theo dõi đơn hàng",
            "Người mua theo dõi lịch sử và trạng thái đơn hàng của mình.",
            RequirementType.USER_STORY,
          ],
        ] as const;
        const reqs = [];
        const versions = [];
        for (let i = 0; i < definitions.length; i++) {
          const [title, description, type] = definitions[i];
          const req = await tx.requirement.create({
            data: {
              projectId: project.id,
              reqCode: "ECOMM-REQ-" + String(i + 1).padStart(3, "0"),
              title,
              description,
              type,
              priority: i < 2 ? "HIGH" : "MEDIUM",
              acceptanceCriteria:
                "Kết quả đúng với mô tả và có thông báo lỗi cụ thể cho đầu vào không hợp lệ.",
              storyPoints: i < 2 ? 5 : 3,
              createdById: pm.id,
              assignedToId: dev.id,
              status: i === 5 ? "DRAFT" : "APPROVED",
            },
          });
          const version = await tx.requirementVersion.create({
            data: {
              requirementId: req.id,
              sequence: 1,
              versionNumber: "v1",
              title,
              description,
              type,
              priority: req.priority,
              acceptanceCriteria: req.acceptanceCriteria,
              storyPoints: req.storyPoints,
              modifiedById: pm.id,
              changeReason: "Initial case study baseline",
              reviewStatus: i === 5 ? "DRAFT" : "APPROVED",
              approvedById: i === 5 ? undefined : pm.id,
              approvedAt:
                i === 5 ? undefined : new Date("2026-09-21T01:00:00Z"),
            },
          });
          reqs.push(
            await tx.requirement.update({
              where: { id: req.id },
              data: {
                currentVersionId: version.id,
                approvedVersionId: i === 5 ? undefined : version.id,
              },
            }),
          );
          versions.push(version);
        }
        const plan = await tx.testPlan.create({
          data: {
            projectId: project.id,
            planCode: "ECOMM-TP-001",
            title: "Kiểm thử chức năng mua hàng Sprint 2",
            description: "Từ đăng nhập đến kiểm tra đơn hàng.",
            objectives: "Kiểm tra luồng lõi và các trường hợp biên.",
            scope: "Đăng nhập, giỏ hàng, voucher, thanh toán, danh mục.",
            entryCriteria:
              "Baseline yêu cầu đã duyệt; dữ liệu tồn kho và voucher sẵn sàng.",
            exitCriteria:
              "Đã thực thi toàn bộ test; không còn lỗi Blocker/Critical mở.",
            environment: "Local demo",
            leadTesterId: tester.id,
          },
        });
        const caseDefinitions = [
          ["Đăng nhập bằng thông tin hợp lệ", [0], "PASSED"],
          ["Từ chối mật khẩu sai", [0], "PASSED"],
          ["Chặn số lượng vượt tồn kho", [1], "FAILED"],
          ["Chặn số lượng bằng không", [1], "FAILED"],
          ["Voucher hợp lệ giảm đúng số tiền", [2], "PASSED"],
          ["Voucher hết hạn bị từ chối", [2], "BLOCKED"],
          ["Tổng tiền bao gồm phí giao hàng", [3], "PASSED"],
          ["Không thu tiền hai lần khi gửi lặp", [3], "SKIPPED"],
          ["Danh mục phản hồi trong thời gian cho phép", [4], "PASSED"],
          ["Hiển thị thông báo khi lỗi mạng", [4], "FAILED"],
          ["Giỏ hàng được giữ sau khi đăng nhập", [0, 1], "PASSED"],
          ["Danh mục rỗng có hướng dẫn rõ ràng", [4], "PASSED"],
        ] as const;
        const cases = [];
        const executions = [];
        for (let i = 0; i < caseDefinitions.length; i++) {
          const [title, requirements, status] = caseDefinitions[i];
          const steps = [
            {
              action: "Chuẩn bị tài khoản và dữ liệu của kịch bản.",
              expectedResult: "Dữ liệu tồn tại và môi trường sẵn sàng.",
            },
            {
              action: title,
              expectedResult:
                "Kết quả tuân theo tiêu chí yêu cầu được liên kết.",
            },
          ];
          const tc = await tx.testCase.create({
            data: {
              projectId: project.id,
              testCode: "ECOMM-TC-" + String(i + 1).padStart(3, "0"),
              title,
              preconditions:
                "Dự án demo đang hoạt động; sử dụng tài khoản thử nghiệm.",
              testSteps: steps,
              expectedResult:
                "Ứng dụng phản hồi đúng theo tiêu chí chấp nhận, không phát sinh lỗi ngoài dự kiến.",
              testData: "Tài khoản demo; sản phẩm A tồn kho 5; voucher DEMO10.",
              priority: i < 4 ? "HIGH" : "MEDIUM",
              authorId: tester.id,
              planMemberships: { create: { testPlanId: plan.id } },
              requirementLinks: {
                create: requirements.map((ri) => ({
                  projectId: project.id,
                  requirementId: reqs[ri].id,
                  reviewedVersionId: versions[ri].id,
                  reviewedById: tester.id,
                })),
              },
            },
          });
          const execution = await tx.testExecution.create({
            data: {
              projectId: project.id,
              testCaseId: tc.id,
              testPlanId: plan.id,
              testCaseRevision: 1,
              testCaseSnapshot: {
                id: tc.id,
                testCode: tc.testCode,
                title: tc.title,
                revision: 1,
                preconditions: tc.preconditions,
                testSteps: steps,
                testData: tc.testData,
                expectedResult: tc.expectedResult,
              },
              executedById: tester.id,
              status: status as ExecutionStatus,
              actualResult:
                status === "PASSED"
                  ? "Kết quả quan sát đúng mong đợi."
                  : status === "FAILED"
                    ? "Kết quả khác mong đợi; cần ghi nhận và xử lý lỗi."
                    : status === "BLOCKED"
                      ? "Dữ liệu dịch vụ voucher chưa sẵn sàng."
                      : "Chưa kiểm thử gửi lặp trên môi trường demo.",
              environment: "Local",
              buildVersion: "demo-1",
              executedAt: new Date(
                "2026-09-21T02:" + String(i).padStart(2, "0") + ":00Z",
              ),
              requirementVersions: {
                create: requirements.map((ri) => ({
                  requirementVersionId: versions[ri].id,
                })),
              },
            },
          });
          cases.push(tc);
          executions.push(execution);
        }
        const bugDefs = [
          {
            title: "Giỏ hàng chấp nhận số lượng vượt tồn kho",
            caseIndex: 2,
            status: "ASSIGNED" as DefectStatus,
            severity: "CRITICAL" as DefectSeverity,
          },
          {
            title: "Không giải thích rõ voucher hết hạn",
            caseIndex: 4,
            status: "NEW" as DefectStatus,
            severity: "MINOR" as DefectSeverity,
            manual: true,
          },
          {
            title: "Giỏ hàng chấp nhận số lượng bằng không",
            caseIndex: 3,
            status: "RESOLVED" as DefectStatus,
            severity: "MAJOR" as DefectSeverity,
          },
          {
            title: "Thông báo lỗi mạng không có nút thử lại",
            caseIndex: 9,
            status: "CLOSED" as DefectStatus,
            severity: "MINOR" as DefectSeverity,
          },
        ];
        for (let i = 0; i < bugDefs.length; i++) {
          const d = bugDefs[i];
          const tc = cases[d.caseIndex];
          const versionIds = caseDefinitions[d.caseIndex][1].map(
            (ri) => versions[ri].id,
          );
          const defect = await tx.defect.create({
            data: {
              projectId: project.id,
              defectCode: "ECOMM-BUG-" + String(i + 1).padStart(3, "0"),
              source: d.manual ? "MANUAL" : "EXECUTION",
              testExecutionId: d.manual
                ? undefined
                : executions[d.caseIndex].id,
              title: d.title,
              description:
                "Lỗi được ghi nhận trong case study thương mại điện tử. Xem các bước tái hiện để xác minh.",
              stepsToReproduce:
                "1. Chuẩn bị dữ liệu mẫu. 2. " +
                tc.title +
                ". 3. Quan sát kết quả không đúng tiêu chí.",
              severity: d.severity,
              priority: i === 0 ? "HIGH" : "MEDIUM",
              status: d.status,
              reporterId: tester.id,
              assigneeId: d.status === "NEW" ? undefined : dev.id,
              createdAt: new Date("2026-09-21T03:00:00Z"),
              resolutionNotes: ["RESOLVED", "CLOSED"].includes(d.status)
                ? "Đã bổ sung validation và thông báo hướng dẫn."
                : undefined,
              resolvedAt: ["RESOLVED", "CLOSED"].includes(d.status)
                ? new Date("2026-09-21T05:00:00Z")
                : undefined,
              closedAt:
                d.status === "CLOSED"
                  ? new Date("2026-09-21T06:00:00Z")
                  : undefined,
              verificationTestCaseId: ["RESOLVED", "CLOSED"].includes(d.status)
                ? tc.id
                : undefined,
              verificationTestCaseRevision: ["RESOLVED", "CLOSED"].includes(
                d.status,
              )
                ? 1
                : undefined,
              verificationVersionIds: ["RESOLVED", "CLOSED"].includes(d.status)
                ? versionIds
                : [],
              verificationNote: ["RESOLVED", "CLOSED"].includes(d.status)
                ? "Ca kiểm thử tái hiện đúng điều kiện lỗi."
                : undefined,
              requirementVersions: {
                create: versionIds.map((requirementVersionId) => ({
                  requirementVersionId,
                })),
              },
              history: {
                create: {
                  toStatus: "NEW",
                  actorId: tester.id,
                  note: "Initial report",
                  createdAt: new Date("2026-09-21T03:00:00Z"),
                },
              },
            },
          });
          if (d.status !== "NEW")
            await tx.defectStatusHistory.create({
              data: {
                defectId: defect.id,
                fromStatus: "NEW",
                toStatus: "ASSIGNED",
                actorId: pm.id,
                note: "Assigned for investigation",
                createdAt: new Date("2026-09-21T03:30:00Z"),
              },
            });
          if (["RESOLVED", "CLOSED"].includes(d.status)) {
            await tx.defectStatusHistory.createMany({
              data: [
                {
                  defectId: defect.id,
                  fromStatus: "ASSIGNED",
                  toStatus: "IN_PROGRESS",
                  actorId: dev.id,
                  createdAt: new Date("2026-09-21T04:00:00Z"),
                },
                {
                  defectId: defect.id,
                  fromStatus: "IN_PROGRESS",
                  toStatus: "RESOLVED",
                  actorId: dev.id,
                  note: "Fix ready for verification",
                  createdAt: new Date("2026-09-21T05:00:00Z"),
                },
              ],
            });
          }
          if (d.status === "CLOSED") {
            const pass = await tx.testExecution.create({
              data: {
                projectId: project.id,
                testCaseId: tc.id,
                testCaseRevision: 1,
                testCaseSnapshot: executions[d.caseIndex]
                  .testCaseSnapshot as Prisma.InputJsonValue,
                executedById: tester.id,
                status: "PASSED",
                actualResult:
                  "Nút thử lại xuất hiện và tải lại danh mục thành công.",
                executedAt: new Date("2026-09-21T06:00:00Z"),
                requirementVersions: {
                  create: versionIds.map((requirementVersionId) => ({
                    requirementVersionId,
                  })),
                },
              },
            });
            await tx.defectStatusHistory.create({
              data: {
                defectId: defect.id,
                fromStatus: "RESOLVED",
                toStatus: "CLOSED",
                actorId: tester.id,
                testExecutionId: pass.id,
                note: "Retest passed",
                createdAt: new Date("2026-09-21T06:00:00Z"),
              },
            });
          }
        }
        const original = versions[0];
        const v2 = await tx.requirementVersion.create({
          data: {
            requirementId: reqs[0].id,
            sequence: 2,
            versionNumber: "v2",
            title: original.title,
            description:
              original.description +
              " Phiên đăng nhập hết hạn sau 30 phút không hoạt động.",
            type: original.type,
            priority: original.priority,
            acceptanceCriteria: original.acceptanceCriteria,
            modifiedById: pm.id,
            reviewStatus: "APPROVED",
            approvedById: pm.id,
            approvedAt: new Date("2026-09-21T07:00:00Z"),
            changeReason:
              "Bổ sung thời gian hết hạn phiên để cần rà soát kiểm thử.",
          },
        });
        await tx.requirement.update({
          where: { id: reqs[0].id },
          data: {
            currentVersionId: v2.id,
            approvedVersionId: v2.id,
            currentVersion: "v2",
            description: v2.description,
            revision: 2,
          },
        });
        await tx.requirementTestCase.updateMany({
          where: { requirementId: reqs[0].id },
          data: {
            status: "NEEDS_REVIEW",
            reviewReason:
              "Baseline v2 bổ sung hết hạn phiên; kết quả cũ thuộc v1.",
          },
        });
        await tx.notification.create({
          data: {
            projectId: project.id,
            userId: tester.id,
            type: "BASELINE_CHANGED",
            title: "Rà soát test cho baseline mới",
            message:
              "ECOMM-REQ-001 đã duyệt v2; các kết quả v1 vẫn được giữ trong lịch sử.",
            entityType: "requirement",
            entityId: reqs[0].id,
          },
        });
        console.log(
          "Created ECOMM: 6 requirements, 12 cases, 4 defects, immutable execution/version evidence.",
        );
      }
      const privateExisting = await tx.project.findUnique({
        where: { key: "PRIVATE" },
      });
      if (!privateExisting)
        await tx.project.create({
          data: {
            key: "PRIVATE",
            name: "Dự án kiểm tra phân quyền",
            description:
              DEMO_MARKER +
              " Chỉ PM là thành viên. Developer và Tester bị từ chối truy cập.",
            ownerId: pm.id,
            members: {
              create: { userId: pm.id, role: ProjectRole.PROJECT_MANAGER },
            },
          },
        });
      else if (!privateExisting.description?.startsWith(DEMO_MARKER))
        throw new Error(
          "Project key PRIVATE belongs to non-demo data; no changes were made.",
        );
      await seedFinpay(tx, { pm, dev, dev2, tester, qa2 });
      await seedLegacy(tx, { pm, dev, tester });
    },
    {
      maxWait: 10000,
      timeout: 60000,
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    },
  );
  console.log(
    "Safe seed complete. Re-running preserves all existing records and passwords.",
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
