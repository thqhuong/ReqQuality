# Hợp đồng API nền tảng — Issue #5

**Document ID:** SE121-API-FOUNDATION-05 · **Version:** 1.0 · **Ngày:** 12/11/2026.  
**Phụ trách theo kế hoạch:** Đức Huy; **review chéo:** Quốc Hướng. Tài liệu mô tả implementation được kiểm chứng, không tự xác nhận hai thành viên đã nghiệm thu. Bằng chứng và mapping AC tại [biên bản issue #5](../sqa/ISSUE_5_FOUNDATION_ACCEPTANCE.md).

Base URL `/api/v1`. Request/response dùng JSON. Endpoint bảo vệ yêu cầu `Authorization: Bearer <accessToken>`. JWT nhận diện user; role được đọc từ membership trong từng project ở mỗi request. Cùng token có thể có quyền khác nhau ở hai project; đổi/gỡ membership có hiệu lực với token hiện có.

## Xác thực

| Endpoint | Request | Response thành công |
| --- | --- | --- |
| `POST /auth/register` | `{email,password,fullName}` | `201 {accessToken,user:{id,email,fullName}}` |
| `POST /auth/login` | `{email,password}` | `200 {accessToken,user:{id,email,fullName}}` |
| `GET /auth/me` | JWT | `200 {id,email,fullName}` |
| `GET /health` | Không cần JWT | `200 {status:"ok"}` khi truy vấn DB thành công; `503` nếu DB không sẵn sàng |

Email được trim/lowercase. Register: họ tên trim, 2–100 ký tự; password 10–72 ký tự và tối đa 72 byte UTF-8. Login nhận password không rỗng, tối đa 72 ký tự và kiểm giới hạn byte trước bcrypt. Hash dùng bcrypt cost 12. Token có hạn 8 giờ, HS256, issuer `reqquality`, audience `reqquality-web`; chưa có refresh token/logout server. Tài khoản inactive không được login hoặc tiếp tục dùng token. Không trả password hash hoặc role toàn cục trong user/session.

Lỗi: `400` dữ liệu không hợp lệ/trường dư; `401` sai mật khẩu, JWT sai/hết hạn/sai issuer/audience hoặc user inactive; `409` email đã đăng ký. Auth có throttle theo IP; không thay throttle trong issue #5.

## Dự án

| Endpoint | Quyền | Request/response chính |
| --- | --- | --- |
| `GET /projects` | Người đã đăng nhập | Query `page=1&pageSize=25&search=`; `200 {items,total,page,pageSize}`, chỉ project có membership |
| `POST /projects` | Người đã đăng nhập | `{key,name,description?,startDate?,targetDate?}`; `201` project và `role:PROJECT_MANAGER`; project/membership tạo nguyên tử |
| `GET /projects/:projectId` | Thành viên của project | `200` project, `_count` và `role` của caller |
| `PATCH /projects/:projectId` | PM của project | `{name?,description?,status?,startDate?,targetDate?}`; `200` project và role; không nhận thay `key` hoặc `ownerId` |

`key` được trim/uppercase, 2–10 ký tự, bắt đầu bằng A–Z, phần còn lại A–Z/0–9 và unique toàn hệ thống. `name` trim, 2–120 ký tự; description tối đa 5000. Ngày ISO 8601, ngày kết thúc không trước ngày bắt đầu; PATCH date=null dùng để xóa ngày. `page>=1`, `1<=pageSize<=100`. ID đường dẫn phải là UUID.

Không có endpoint DELETE project. PATCH project hiện chưa dùng expectedRevision, không suy từ revision trên model rằng API có optimistic concurrency. Tham chiếu nghiệp vụ Requirement/Test/Defect ở [hợp đồng API còn lại](IMPLEMENTED_API.md).

## Thành viên

| Endpoint | Quyền | Response thành công |
| --- | --- | --- |
| `GET /projects/:projectId/members` | Thành viên | `200 {items,total,page,pageSize}`; query phân trang/tìm họ tên hoặc email |
| `POST /projects/:projectId/members` | PM | Body `{email,role}`; `201` membership với `user:{id,email,fullName}` |
| `PATCH /projects/:projectId/members/:memberId` | PM | Body `{role}`; `200` membership đã cập nhật |
| `DELETE /projects/:projectId/members/:memberId` | PM | `200 {deleted:true}` |

Role thuộc `PROJECT_MANAGER|DEVELOPER|TESTER`. Thêm thành viên là thêm tài khoản đã đăng ký và active, chưa gửi email mời. Email được chuẩn hóa. Cặp project/user là duy nhất; không được xóa/hạ quyền PM cuối cùng. Thay membership dùng transaction Serializable; xung đột đồng thời trả 409. Member ID phải thuộc project trên URL. Thông tin user chỉ có các trường công khai.

## Ma trận quyền và trạng thái

| Hành động | PM | Developer | Tester | Người ngoài project |
| --- | --- | --- | --- | --- |
| Đọc project/thành viên | Có | Có | Có | 403 |
| Đổi metadata/status project | Có | 403 | 403 | 403 |
| Thêm/đổi/gỡ membership khi project hoạt động | Có, giữ PM cuối | 403 | 403 | 403 |
| Thêm/đổi/gỡ membership khi ARCHIVED | 403 | 403 | 403 | 403 |
| Đọc project/thành viên khi ARCHIVED | Có | Có | Có | 403 |

**Ngoại lệ hiện có, chờ quyết định nhóm #3:** PM vẫn PATCH metadata/status của project ARCHIVED, gồm đổi tên và khôi phục. Kiểm thử xác nhận implementation này, không coi là nhóm đã chốt ngoại lệ. Chính sách PM tự approve requirement và vòng đời tiến độ requirement không được quyết định lại trong issue #5; retest còn theo #9.

## Lỗi và bảo toàn

Lỗi có dạng `{statusCode,message,path}`; `message` có thể là chuỗi hoặc mảng lỗi validation.

| HTTP | Trường hợp chính |
| --- | --- |
| 400 | UUID/body/query/enum/ngày sai, trường dư, FK không hợp lệ |
| 401 | Thiếu hoặc không chấp nhận JWT/identity; login sai |
| 403 | Không có membership/role cần thiết, membership write trên ARCHIVED |
| 404 | Member ID không có trong project; tài khoản mời không tồn tại/inactive |
| 409 | Email/key/membership trùng; PM cuối; serialization conflict |

Request bị từ chối không được ghi nửa project/membership. SQL migrations giữ unique keys, project scope và version ownership ngay tại DB. PostgreSQL CHECK/FK bổ sung cần được giữ khi sinh migration mới; không thay bằng `db push`.
