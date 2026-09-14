// Seed script for ReqQuality Database
// Populates realistic demonstration data for SE121 Capstone Project 1

import { PrismaClient, ProjectRole, RequirementType, RequirementPriority, RequirementStatus, TestPriority, TestCaseStatus, ExecutionStatus, DefectSeverity, DefectPriority, DefectStatus, LinkType, LinkStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding ReqQuality database with Group 05 sample data...');

  // 1. Clean existing records (in reverse dependency order)
  await prisma.traceabilityLink.deleteMany();
  await prisma.defect.deleteMany();
  await prisma.testExecution.deleteMany();
  await prisma.testCase.deleteMany();
  await prisma.testPlan.deleteMany();
  await prisma.requirementVersion.deleteMany();
  await prisma.requirement.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  const passwordHash = await bcrypt.hash('Uit@2026!Secure', 10);

  const huong = await prisma.user.create({
    data: {
      email: '24520644@gm.uit.edu.vn',
      fullName: 'Trần Hữu Quốc Hướng',
      passwordHash,
      isActive: true,
    },
  });

  const huy = await prisma.user.create({
    data: {
      email: '24520680@gm.uit.edu.vn',
      fullName: 'Nguyễn Lê Đức Huy',
      passwordHash,
      isActive: true,
    },
  });

  const devDemo = await prisma.user.create({
    data: {
      email: 'dev.sample@uit.edu.vn',
      fullName: 'Nguyễn Văn Phát Triển',
      passwordHash,
      isActive: true,
    },
  });

  console.log('Created Users:', { huong: huong.fullName, huy: huy.fullName, devDemo: devDemo.fullName });

  // 3. Create Project
  const project = await prisma.project.create({
    data: {
      key: 'ECOMM',
      name: 'Hệ Thống Bán Hàng Trực Tuyến E-Commerce',
      description: 'Dự án mẫu thực tế phục vụ kiểm thử và truy vết yêu cầu phần mềm trong Đồ án 1.',
      ownerId: huong.id,
      startDate: new Date('2026-09-07'),
      targetDate: new Date('2026-12-26'),
    },
  });

  // 4. Assign Project Members (RBAC)
  await prisma.projectMember.createMany({
    data: [
      { projectId: project.id, userId: huong.id, role: ProjectRole.PROJECT_MANAGER },
      { projectId: project.id, userId: huy.id, role: ProjectRole.TESTER },
      { projectId: project.id, userId: devDemo.id, role: ProjectRole.DEVELOPER },
    ],
  });

  console.log('Created Project & Members for:', project.key);

  // 5. Create Requirements
  const req1 = await prisma.requirement.create({
    data: {
      reqCode: 'ECOMM-REQ-001',
      projectId: project.id,
      title: 'Xác thực người dùng bằng JWT Token',
      description: 'Hệ thống cho phép người dùng đăng nhập bằng email/mật khẩu, cấp JWT token bảo mật và quản lý phiên làm việc.',
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      currentVersion: 'v1.1',
      storyPoints: 5,
      createdById: huong.id,
      assignedToId: devDemo.id,
    },
  });

  // Version snapshot for REQ-001 (v1.0)
  await prisma.requirementVersion.create({
    data: {
      requirementId: req1.id,
      versionNumber: 'v1.0',
      title: 'Đăng nhập cơ bản bằng session',
      description: 'Đăng nhập bằng email và mật khẩu lưu trong session cookie.',
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      changeReason: 'Chuyển sang cơ chế Stateless JWT theo tiêu chuẩn bảo mật ISO 25010.',
      modifiedById: huong.id,
    },
  });

  const req2 = await prisma.requirement.create({
    data: {
      reqCode: 'ECOMM-REQ-002',
      projectId: project.id,
      title: 'Thêm sản phẩm vào giỏ hàng và kiểm tra tồn kho',
      description: 'Người dùng có thể chọn số lượng và thêm mặt hàng vào giỏ. Hệ thống phải kiểm tra số lượng tồn kho theo thời gian thực.',
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.IN_DEVELOPMENT,
      currentVersion: 'v1.0',
      storyPoints: 8,
      createdById: huong.id,
      assignedToId: devDemo.id,
    },
  });

  const req3 = await prisma.requirement.create({
    data: {
      reqCode: 'ECOMM-REQ-003',
      projectId: project.id,
      title: 'Áp dụng mã khuyến mãi giảm giá đơn hàng',
      description: 'Cho phép áp dụng voucher giảm giá phần trăm hoặc tiền mặt, kiểm tra điều kiện giá trị đơn hàng tối thiểu.',
      type: RequirementType.FUNCTIONAL,
      priority: RequirementPriority.MEDIUM,
      status: RequirementStatus.UNDER_REVIEW,
      currentVersion: 'v1.0',
      storyPoints: 5,
      createdById: huong.id,
    },
  });

  const req4 = await prisma.requirement.create({
    data: {
      reqCode: 'ECOMM-REQ-004',
      projectId: project.id,
      title: 'Thời gian đáp ứng của API truy vấn sản phẩm dưới 200ms',
      description: 'Thời gian phản hồi trung bình của API GET /api/v1/products phải nhỏ hơn hoặc bằng 200ms với 50 người dùng đồng thời.',
      type: RequirementType.NON_FUNCTIONAL,
      priority: RequirementPriority.HIGH,
      status: RequirementStatus.APPROVED,
      currentVersion: 'v1.0',
      storyPoints: 3,
      createdById: huong.id,
    },
  });

  console.log('Created Requirements: REQ-001, REQ-002, REQ-003 (Orphan), REQ-004');

  // 6. Create Test Plan
  const testPlan = await prisma.testPlan.create({
    data: {
      planCode: 'ECOMM-TP-01',
      projectId: project.id,
      title: 'Kế Hoạch Kiểm Thử Tính Năng Cốt Lõi Sprint 2',
      description: 'Kiểm thử chức năng xác thực JWT, giỏ hàng tồn kho và hiệu năng API.',
      leadTesterId: huy.id,
      startDate: new Date('2026-09-21'),
      endDate: new Date('2026-10-04'),
    },
  });

  // 7. Create Test Cases
  const tc1 = await prisma.testCase.create({
    data: {
      testCode: 'ECOMM-TC-001',
      projectId: project.id,
      testPlanId: testPlan.id,
      title: 'Kiểm tra đăng nhập thành công với thông tin hợp lệ',
      preconditions: 'Tài khoản 24520644@gm.uit.edu.vn đã tồn tại trong CSDL.',
      testSteps: [
        { step: 1, action: 'Gửi POST request đến /api/v1/auth/login với email và mật khẩu đúng' },
        { step: 2, action: 'Kiểm tra mã trạng thái HTTP trả về' },
        { step: 3, action: 'Giải mã JWT payload và kiểm tra trường role' },
      ],
      expectedResult: 'HTTP 200 OK, trả về token hợp lệ chứa thông tin email và role PROJECT_MANAGER.',
      priority: TestPriority.HIGH,
      authorId: huy.id,
    },
  });

  const tc2 = await prisma.testCase.create({
    data: {
      testCode: 'ECOMM-TC-002',
      projectId: project.id,
      testPlanId: testPlan.id,
      title: 'Kiểm tra thêm sản phẩm vượt quá số lượng tồn kho',
      preconditions: 'Sản phẩm SP-100 có số lượng tồn kho là 5 cái.',
      testSteps: [
        { step: 1, action: 'Đăng nhập vào hệ thống và chọn sản phẩm SP-100' },
        { step: 2, action: 'Nhập số lượng mua là 10 cái (vượt quá 5)' },
        { step: 3, action: 'Nhấn nút "Thêm vào giỏ hàng"' },
      ],
      expectedResult: 'Hệ thống báo lỗi: "Số lượng yêu cầu vượt quá tồn kho hiện có (tối đa 5)".',
      priority: TestPriority.HIGH,
      authorId: huy.id,
    },
  });

  const tc3 = await prisma.testCase.create({
    data: {
      testCode: 'ECOMM-TC-003',
      projectId: project.id,
      testPlanId: testPlan.id,
      title: 'Kiểm tra tải phản hồi của API danh mục sản phẩm',
      preconditions: 'Database có ít nhất 100 sản phẩm mẫu.',
      testSteps: [
        { step: 1, action: 'Bắn 50 requests đồng thời trong 1 giây đến /api/v1/products' },
        { step: 2, action: 'Đo thời gian phản hồi trung bình (latency)' },
      ],
      expectedResult: '95% requests có độ trễ dưới 200ms, không có lỗi 5xx.',
      priority: TestPriority.MEDIUM,
      authorId: huy.id,
    },
  });

  console.log('Created Test Cases: TC-001, TC-002, TC-003');

  // 8. Test Executions
  const exec1 = await prisma.testExecution.create({
    data: {
      testCaseId: tc1.id,
      executedById: huy.id,
      status: ExecutionStatus.PASSED,
      actualResult: 'Hệ thống cấp token hợp lệ, giải mã thấy role đúng.',
      durationMs: 45,
    },
  });

  const exec2 = await prisma.testExecution.create({
    data: {
      testCaseId: tc2.id,
      executedById: huy.id,
      status: ExecutionStatus.FAILED,
      actualResult: 'Hệ thống vẫn cho phép thêm 10 sản phẩm vào giỏ và không hiển thị cảnh báo chặn.',
      durationMs: 120,
    },
  });

  const exec3 = await prisma.testExecution.create({
    data: {
      testCaseId: tc3.id,
      executedById: huy.id,
      status: ExecutionStatus.PASSED,
      actualResult: 'Thời gian đáp ứng trung bình đạt 112ms, kiểm thử đạt chuẩn ISO 25010.',
      durationMs: 112,
    },
  });

  console.log('Created Test Executions: TC-001 (PASS), TC-002 (FAIL), TC-003 (PASS)');

  // 9. Defect triggered from FAILED Test Execution (TC-002)
  const defect = await prisma.defect.create({
    data: {
      defectCode: 'ECOMM-BUG-001',
      projectId: project.id,
      testExecutionId: exec2.id,
      title: 'Không kiểm tra số lượng tồn kho khi thêm vào giỏ hàng',
      description: 'Lập trình viên thiếu điều kiện kiểm tra tồn kho tại controller giỏ hàng, dẫn đến việc người dùng có thể mua số lượng âm hoặc vượt quá tồn kho.',
      stepsToReproduce: '1. Chọn sản phẩm có tồn kho 5.\n2. Nhập số lượng 10.\n3. Nhấn Thêm giỏ hàng.\n4. Giỏ hàng ghi nhận 10 cái.',
      severity: DefectSeverity.CRITICAL,
      priority: DefectPriority.HIGH,
      status: DefectStatus.ASSIGNED,
      reporterId: huy.id,
      assigneeId: devDemo.id,
    },
  });

  console.log('Created Defect BUG-001 linked to TC-002');

  // 10. Traceability Links (The Core Highlight of Capstone 1)
  await prisma.traceabilityLink.createMany({
    data: [
      {
        projectId: project.id,
        requirementId: req1.id,
        testCaseId: tc1.id,
        linkType: LinkType.COVERS,
        status: LinkStatus.VALID,
      },
      {
        projectId: project.id,
        requirementId: req2.id,
        testCaseId: tc2.id,
        defectId: defect.id, // Full chain: Req -> TC -> Defect!
        linkType: LinkType.DEFECT_OF,
        status: LinkStatus.VALID,
      },
      {
        projectId: project.id,
        requirementId: req4.id,
        testCaseId: tc3.id,
        linkType: LinkType.COVERS,
        status: LinkStatus.VALID,
      },
    ],
  });

  console.log('Established Bi-directional Traceability Links (Req <-> TC <-> Bug)');
  console.log('Notice: REQ-003 has 0 test cases (Orphan Requirement detected!)');
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
