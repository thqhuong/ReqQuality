import "dotenv/config";
import {
  PrismaClient,
  Prisma,
  ProjectRole,
  RequirementType,
  ExecutionStatus,
  DefectStatus,
  DefectSeverity,
} from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();
const DEMO_MARKER = "[ReqQuality demo v1]";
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
      const [pm, dev, tester] = users;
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
    },
    {
      timeout: 30000,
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
