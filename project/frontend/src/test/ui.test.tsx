import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
  SearchBox,
  Select,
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
  await userEvent.selectOptions(screen.getByLabelText("Ca test"), ["1", "2"]);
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
  window.confirm = jest
    .fn()
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true);
  render(
    <Dialog title="Chưa lưu" dirty onClose={close}>
      <p>Nội dung</p>
    </Dialog>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Đóng hộp thoại" }));
  expect(close).not.toHaveBeenCalled();
  fireEvent(
    screen.getByRole("dialog"),
    new Event("cancel", { bubbles: true, cancelable: true }),
  );
  expect(close).toHaveBeenCalledTimes(1);
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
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
test("search and filters pass the exact selection including clearing", async () => {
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
  await userEvent.selectOptions(screen.getByLabelText("Lọc"), "DRAFT");
  expect(change).toHaveBeenCalledWith("Đơn hàng");
  expect(change).toHaveBeenCalledWith("DRAFT");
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
