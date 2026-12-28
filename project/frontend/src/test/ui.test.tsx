import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Badge,
  Button,
  Dialog,
  Empty,
  ErrorBox,
  Field,
  FormDialog,
  Loading,
  Notice,
  PageHead,
  Pagination,
  Panel,
  ProgressSummary,
  QuickFilterBar,
  SearchBox,
  Select,
  ToastProvider,
  useToast,
} from "../workspace/ui";
import { ExportButton } from "../workspace/export";
import { ProjectContext } from "../lib/session";
import { Project } from "../lib/domain";

beforeEach(() => {
  jest.clearAllMocks();
  window.confirm = jest.fn(() => true);
});
test("form preserves input and reports a failed save instead of closing", async () => {
  const close = jest.fn();
  const submit = jest.fn().mockRejectedValue(new Error("Baseline đã thay đổi"));
  render(
    <FormDialog
      title="Chỉnh sửa"
      fields={[
        { name: "title", label: "Tiêu đề", required: true },
        { name: "notes", label: "Ghi chú", type: "textarea" },
      ]}
      onClose={close}
      onSubmit={submit}
    />,
  );
  await userEvent.type(screen.getByLabelText("Tiêu đề *"), "Yêu cầu mới");
  await userEvent.type(screen.getByLabelText("Ghi chú"), "Bằng chứng");
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Baseline đã thay đổi",
  );
  expect(close).not.toHaveBeenCalled();
  expect(screen.getByLabelText("Tiêu đề *")).toHaveValue("Yêu cầu mới");
  expect(submit).toHaveBeenCalledWith({
    title: "Yêu cầu mới",
    notes: "Bằng chứng",
  });
});
test("form handles choice, multi-choice, number and date fields before saving once", async () => {
  const submit = jest.fn().mockResolvedValue(undefined);
  const close = jest.fn();
  render(
    <FormDialog
      title="Tạo"
      fields={[
        {
          name: "role",
          label: "Vai trò",
          type: "select",
          options: [{ value: "TESTER", label: "Tester" }],
          required: true,
        },
        {
          name: "ids",
          label: "Ca test",
          type: "multiselect",
          options: [
            { value: "1", label: "Một" },
            { value: "2", label: "Hai" },
          ],
        },
        { name: "count", label: "Số điểm", type: "number", min: 0 },
        { name: "date", label: "Ngày", type: "date" },
        {
          name: "secret",
          label: "Mật khẩu",
          type: "password",
          hint: "Riêng tư",
        },
      ]}
      onSubmit={submit}
      onClose={close}
    />,
  );
  await userEvent.selectOptions(screen.getByLabelText("Vai trò *"), "TESTER");
  const multiGroup = screen.getByRole("group", { name: "Ca test" });
  await userEvent.click(within(multiGroup).getByRole("checkbox", { name: "Một" }));
  await userEvent.click(within(multiGroup).getByRole("checkbox", { name: "Hai" }));
  await userEvent.type(screen.getByLabelText("Số điểm"), "5");
  fireEvent.change(screen.getByLabelText("Ngày"), {
    target: { value: "2026-09-23" },
  });
  await userEvent.type(screen.getByLabelText(/Mật khẩu/), "secret");
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  expect(submit).toHaveBeenCalledWith({
    role: "TESTER",
    ids: ["1", "2"],
    count: "5",
    date: "2026-09-23",
    secret: "secret",
  });
  expect(close).toHaveBeenCalledTimes(1);
});
test("pending saves disable submission and prevent duplicate requests", async () => {
  let finish!: () => void;
  const submit = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  render(
    <FormDialog
      title="Lưu"
      fields={[]}
      onClose={jest.fn()}
      onSubmit={submit}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  expect(screen.getByRole("button", { name: "Đang lưu…" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Đang lưu…" }));
  expect(submit).toHaveBeenCalledTimes(1);
  finish();
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Lưu thay đổi" })).toBeEnabled(),
  );
});
test("dirty dialog requires confirmation and Escape uses the same guard", async () => {
  const close = jest.fn();
  render(
    <Dialog title="Chưa lưu" dirty onClose={close}>
      <p>Nội dung</p>
    </Dialog>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Đóng hộp thoại" }));
  const keepEditing = await screen.findByRole("button", {
    name: "Tiếp tục chỉnh sửa",
  });
  await userEvent.click(keepEditing);
  expect(close).not.toHaveBeenCalled();
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { bubbles: true, cancelable: true }),
  );
  const discard = await screen.findByRole("button", { name: "Bỏ thay đổi" });
  await userEvent.click(discard);
  expect(close).toHaveBeenCalledTimes(1);
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
});

test("FormDialog validates required multiselect and supports Cancel button", async () => {
  const submit = jest.fn().mockResolvedValue(undefined);
  const close = jest.fn();
  render(
    <FormDialog
      title="Chọn nhiều"
      fields={[
        {
          name: "ids",
          label: "Mục liên quan",
          type: "multiselect",
          required: true,
          options: [
            { value: "a", label: "Mục Alpha" },
            { value: "b", label: "Mục Beta" },
          ],
        },
      ]}
      onSubmit={submit}
      onClose={close}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Mục liên quan");
  expect(submit).not.toHaveBeenCalled();

  const group = screen.getByRole("group", { name: "Mục liên quan *" });
  await userEvent.type(within(group).getByLabelText("Lọc Mục liên quan"), "Beta");
  expect(within(group).queryByText("Mục Alpha")).not.toBeInTheDocument();
  await userEvent.click(within(group).getByRole("button", { name: "Chọn tất cả" }));
  await userEvent.click(screen.getByRole("button", { name: "Hủy" }));
  expect(await screen.findByRole("button", { name: "Bỏ thay đổi" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Bỏ thay đổi" }));
  expect(close).toHaveBeenCalledTimes(1);
});
test("clean backdrop closes, inner content does not, focus returns to trigger", async () => {
  function Host() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Mở</button>
        {open && (
          <Dialog title="Dialog" onClose={() => setOpen(false)}>
            <button>Nội dung</button>
          </Dialog>
        )}
      </>
    );
  }
  render(<Host />);
  const trigger = screen.getByText("Mở");
  await userEvent.click(trigger);
  await userEvent.click(screen.getByText("Nội dung"));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("dialog"));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
});
test("pagination exposes bounds and requested page, not a fabricated page change", async () => {
  const onPage = jest.fn();
  const view = render(
    <Pagination
      data={{ items: [], total: 52, page: 1, pageSize: 25 }}
      onPage={onPage}
    />,
  );
  expect(screen.getByLabelText("Trang trước")).toBeDisabled();
  await userEvent.click(screen.getByLabelText("Trang sau"));
  expect(onPage).toHaveBeenCalledWith(2);
  view.rerender(
    <Pagination
      data={{ items: [], total: 52, page: 3, pageSize: 25 }}
      onPage={onPage}
    />,
  );
  expect(screen.getByLabelText("Trang sau")).toBeDisabled();
  await userEvent.click(screen.getByLabelText("Trang trước"));
  expect(onPage).toHaveBeenCalledWith(2);
  view.rerender(<Pagination onPage={onPage} />);
  expect(screen.queryByText(/bản ghi/)).not.toBeInTheDocument();
});
test("search debounces input, clears immediately, and filter passes exact selection", async () => {
  jest.useFakeTimers();
  try {
    const change = jest.fn();
    render(
      <>
        <SearchBox value="" onChange={change} />
        <Select value="" onChange={change} options={["DRAFT"]} ariaLabel="Lọc" />
      </>,
    );
    fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
      target: { value: "Đơn hàng" },
    });
    expect(change).not.toHaveBeenCalled();
    act(() => {
      jest.advanceTimersByTime(260);
    });
    expect(change).toHaveBeenCalledWith("Đơn hàng");
    change.mockClear();
    fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
      target: { value: "Thanh toán" },
    });
    expect(change).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByLabelText("Tìm kiếm"), { key: "Enter" });
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith("Thanh toán");
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(change).toHaveBeenCalledTimes(1);
    change.mockClear();
    fireEvent.change(screen.getByLabelText("Tìm kiếm"), {
      target: { value: "Giỏ hàng" },
    });
    expect(change).not.toHaveBeenCalled();
    fireEvent.blur(screen.getByLabelText("Tìm kiếm"));
    expect(change).toHaveBeenCalledTimes(1);
    expect(change).toHaveBeenCalledWith("Giỏ hàng");
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Xóa từ khóa tìm kiếm" }));
    expect(change).toHaveBeenCalledWith("");
    fireEvent.change(screen.getByLabelText("Lọc"), {
      target: { value: "DRAFT" },
    });
    expect(change).toHaveBeenCalledWith("DRAFT");
  } finally {
    jest.useRealTimers();
  }
});
test("status and feedback components retain accessible names and retry action", async () => {
  const retry = jest.fn();
  const view = render(
    <>
      <PageHead
        title="Yêu cầu"
        eyebrow="DỰ ÁN"
        description="Danh sách"
        actions={<Button kind="primary">Tạo</Button>}
      />
      <Panel title="Chi tiết" action={<Button>Xem</Button>}>
        <Field label="Tên" hint="Bắt buộc">
          <input />
        </Field>
        <Badge value="PASSED" />
        <Badge />
        <Notice>Chờ duyệt</Notice>
        <Loading />
        <Empty />
        <ErrorBox error="Lỗi kết nối" retry={retry} />
      </Panel>
    </>,
  );
  expect(screen.getByRole("heading", { name: "Yêu cầu" })).toBeInTheDocument();
  expect(screen.getByText("Đạt")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Đang tải dữ liệu");
  await userEvent.click(screen.getByText("Thử lại"));
  expect(retry).toHaveBeenCalled();
  view.rerender(<ErrorBox error={null} />);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});
test("CSV export preserves filters, creates a file only after successful fetch, and reports retryable failure", async () => {
  const project: Project = {
    id: "p1",
    name: "Store",
    key: "EC",
    status: "ACTIVE",
    role: "TESTER",
  };
  const click = jest
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(() => {});
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "text/csv" },
      text: async () => "csv-data",
    })
    .mockRejectedValueOnce(new Error("offline"));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProjectContext.Provider value={project}>
        <ExportButton
          resource="defects"
          filters={{ status: "NEW", search: "giỏ hàng" }}
        />
      </ProjectContext.Provider>
    </QueryClientProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Xuất CSV" }));
  await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
  expect(fetch).toHaveBeenCalledWith(
    expect.stringContaining(
      "status=NEW&search=gi%E1%BB%8F+h%C3%A0ng&format=csv&resource=defects",
    ),
    expect.anything(),
  );
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  await userEvent.click(screen.getByRole("button", { name: "Xuất CSV" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Không kết nối");
  expect(click).toHaveBeenCalledTimes(1);
  click.mockRestore();
});

test("ExportButton emits success and error toasts inside ToastProvider without inline ErrorBox", async () => {
  const project: Project = {
    id: "p1",
    name: "Store",
    key: "EC",
    status: "ACTIVE",
    role: "TESTER",
  };
  const click = jest
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(() => {});
  global.fetch = jest
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: { get: () => "text/csv" },
      text: async () => "csv-data",
    })
    .mockRejectedValueOnce(new Error("offline"));
  const { container } = render(
    <QueryClientProvider client={new QueryClient()}>
      <ProjectContext.Provider value={project}>
        <ToastProvider>
          <ExportButton resource="requirements" />
        </ToastProvider>
      </ProjectContext.Provider>
    </QueryClientProvider>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Xuất CSV" }));
  expect(await screen.findByRole("status")).toHaveTextContent("Đã xuất báo cáo CSV.");
  await userEvent.click(screen.getByRole("button", { name: "Xuất CSV" }));
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Không kết nối");
  expect(container.querySelector(".export-action .error-box")).toBeNull();
  click.mockRestore();
});

test("QuickFilterBar toggles active chip and keeps decorative counts out of accessible names", async () => {
  const onSelect = jest.fn();
  render(
    <QuickFilterBar
      label="Lọc nhanh trạng thái"
      items={[
        { key: "ALL", label: "Tất cả", count: 8, active: true, onClick: () => onSelect("ALL") },
        { key: "DRAFT", label: "Bản nháp", count: 3, active: false, onClick: () => onSelect("DRAFT") },
      ]}
    />,
  );
  expect(screen.getByRole("group", { name: "Lọc nhanh trạng thái" })).toBeInTheDocument();
  const allChip = screen.getByRole("button", { name: "Tất cả" });
  const draftChip = screen.getByRole("button", { name: "Bản nháp" });
  expect(allChip).toHaveAttribute("aria-pressed", "true");
  expect(draftChip).toHaveAttribute("aria-pressed", "false");
  await userEvent.click(draftChip);
  expect(onSelect).toHaveBeenCalledWith("DRAFT");
});

test("ProgressSummary renders percentage bar for valid data and honest empty state for null", () => {
  const view = render(
    <ProgressSummary
      label="Liên kết hợp lệ"
      value={75}
      detail="3/4 hợp lệ"
      hint="1 liên kết cần rà soát."
      tone="amber"
    />,
  );
  const bar = screen.getByRole("progressbar", { name: "Liên kết hợp lệ" });
  expect(bar).toHaveAttribute("aria-valuenow", "75");
  expect(screen.getByText("3/4 hợp lệ")).toBeInTheDocument();
  expect(screen.getByText("1 liên kết cần rà soát.")).toBeInTheDocument();

  view.rerender(<ProgressSummary label="Liên kết hợp lệ" value={null} />);
  expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  expect(screen.getByText("Chưa có dữ liệu")).toBeInTheDocument();
});

test("ToastProvider shows status feedback, supports manual dismiss and auto-dismisses", async () => {
  jest.useFakeTimers();
  try {
    function Trigger() {
      const notify = useToast();
      return (
        <>
          <button onClick={() => notify("Đã lưu thành công")}>Lưu</button>
          <button onClick={() => notify("Thông tin", "info")}>Thông tin</button>
          <button onClick={() => notify("Cảnh báo", "warning")}>Cảnh báo</button>
        </>
      );
    }
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText("Lưu"));
    expect(screen.getByRole("status")).toHaveTextContent("Đã lưu thành công");
    fireEvent.click(screen.getByRole("button", { name: "Đóng thông báo" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    fireEvent.click(screen.getByText("Thông tin"));
    fireEvent.click(screen.getByText("Cảnh báo"));
    expect(screen.getAllByRole("status")).toHaveLength(2);
    act(() => {
      jest.advanceTimersByTime(3600);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

test("FormDialog supports splitContent wide layout and triggers successMessage toast", async () => {
  const close = jest.fn();
  const submit = jest.fn().mockResolvedValue(undefined);
  render(
    <ToastProvider>
      <FormDialog
        title="Thực thi TC-001"
        fields={[{ name: "actualResult", label: "Kết quả thực tế", required: true }]}
        splitContent={<div>Kịch bản tham chiếu</div>}
        successMessage="Đã ghi nhận lượt thực thi."
        submitLabel="Ghi nhận kết quả"
        onClose={close}
        onSubmit={submit}
      />
    </ToastProvider>,
  );
  const dialog = screen.getByRole("dialog");
  expect(dialog).toHaveClass("wide");
  expect(screen.getByText("Kịch bản tham chiếu")).toBeInTheDocument();
  await userEvent.type(screen.getByLabelText("Kết quả thực tế *"), "Khớp kỳ vọng");
  await userEvent.click(screen.getByRole("button", { name: "Ghi nhận kết quả" }));
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
  expect(screen.getByRole("status")).toHaveTextContent("Đã ghi nhận lượt thực thi.");
});
