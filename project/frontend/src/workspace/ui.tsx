import {
  ButtonHTMLAttributes,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Inbox,
  Info,
  LoaderCircle,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { label } from "../lib/domain";
import { Page } from "../lib/api";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    try {
      const saved = typeof localStorage !== "undefined" ? localStorage.getItem("reqquality.theme") : null;
      if (saved === "dark" || saved === "light") return saved;
      if (typeof window.matchMedia === "function") {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
    } catch {
      // safe fallback
    }
    return "light";
  });

  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem("reqquality.theme", theme);
      }
    } catch {
      // safe fallback
    }
  }, [theme]);

  const toggle = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggle}
      aria-label={theme === "dark" ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
      title={theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
    >
      {theme === "dark" ? (
        <Sun size={17} className="theme-icon sun" />
      ) : (
        <Moon size={17} className="theme-icon moon" />
      )}
    </button>
  );
}

export function Button({
  children,
  className = "",
  kind = "secondary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: "primary" | "secondary" | "ghost" | "danger";
}) {
  return (
    <button {...props} className={`button ${kind} ${className}`}>
      {children}
    </button>
  );
}
export function Badge({ value }: { value?: string }) {
  return (
    <span className={`badge badge-${value?.toLowerCase() || "none"}`}>
      <span className="status-dot" />
      {label(value)}
    </span>
  );
}
export function ErrorBox({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return error ? (
    <div role="alert" className="error-box">
      <AlertCircle size={17} />
      <div>
        {error instanceof Error ? error.message : String(error)}
        {retry && <Button onClick={retry}>Thử lại</Button>}
      </div>
    </div>
  ) : null;
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle size={20} className="spin" />
      <span>Đang tải dữ liệu…</span>
    </div>
  );
}
export function Empty({
  title = "Chưa có dữ liệu",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty">
      <Inbox size={28} />
      <h3>{title}</h3>
      <p>{children || "Thử thay đổi bộ lọc hoặc thêm bản ghi đầu tiên."}</p>
    </div>
  );
}
export function PageHead({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      <div className="actions">{actions}</div>
    </header>
  );
}
export function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-title">
        <h2>{title}</h2>
        {action}
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}
export function Field({
  label: text,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{text}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function Select({
  value,
  onChange,
  options,
  placeholder = "Tất cả",
  ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  ariaLabel: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {label(o)}
        </option>
      ))}
    </select>
  );
}
export function SearchBox({
  value,
  onChange,
  placeholder = "Tìm theo mã hoặc tên…",
  debounceMs = 250,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
}) {
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const flush = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (pending.current !== null) {
      const next = pending.current;
      pending.current = null;
      onChangeRef.current(next);
    }
  };

  const update = (next: string) => {
    setDraft(next);
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (!next || debounceMs <= 0) {
      pending.current = null;
      onChangeRef.current(next);
      return;
    }
    pending.current = next;
    timer.current = setTimeout(() => {
      timer.current = null;
      pending.current = null;
      onChangeRef.current(next);
    }, debounceMs);
  };

  return (
    <div className="search">
      <Search size={16} />
      <input
        aria-label="Tìm kiếm"
        placeholder={placeholder}
        value={draft}
        onChange={(e) => update(e.target.value)}
        onBlur={flush}
        onKeyDown={(e) => {
          if (e.key === "Enter") flush();
        }}
      />
      {draft && (
        <button
          type="button"
          className="search-clear"
          aria-label="Xóa từ khóa tìm kiếm"
          onClick={() => update("")}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
export function Pagination({
  data,
  onPage,
}: {
  data?: Page<unknown>;
  onPage: (page: number) => void;
}) {
  if (!data) return null;
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  return (
    <div className="pagination">
      <span>
        {data.total} bản ghi · Trang {data.page}/{pages}
      </span>
      <div className="actions">
        <Button
          aria-label="Trang trước"
          disabled={data.page <= 1}
          onClick={() => onPage(data.page - 1)}
        >
          <ArrowLeft size={15} />
        </Button>
        <Button
          aria-label="Trang sau"
          disabled={data.page >= pages}
          onClick={() => onPage(data.page + 1)}
        >
          <ArrowRight size={15} />
        </Button>
      </div>
    </div>
  );
}
export function Notice({ children }: { children: ReactNode }) {
  return (
    <div className="notice">
      <AlertCircle size={16} />
      <span>{children}</span>
    </div>
  );
}

type ToastTone = "success" | "info" | "warning" | "error";
interface ToastEntry {
  id: number;
  message: string;
  tone: ToastTone;
}
interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void;
  mounted: boolean;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
  mounted: false,
});

export function useToast() {
  return useContext(ToastContext).notify;
}

export function useToastState() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, tone: ToastTone = "success") => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      const delay = tone === "error" ? 5000 : 3500;
      const timer = setTimeout(() => dismiss(id), delay);
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const active = timers.current;
    return () => {
      active.forEach((timer) => clearTimeout(timer));
      active.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ notify, mounted: true }}>
      {children}
      {toasts.length > 0 && (
        <div
          className="toast-stack"
          aria-live="polite"
          aria-atomic="false"
        >
          {toasts.map((item) => (
            <div
              key={item.id}
              role={item.tone === "error" ? "alert" : "status"}
              className={`toast-item toast-${item.tone}`}
            >
              {item.tone === "success" ? (
                <CheckCircle2 size={16} className="toast-icon" />
              ) : item.tone === "warning" || item.tone === "error" ? (
                <AlertCircle size={16} className="toast-icon" />
              ) : (
                <Info size={16} className="toast-icon" />
              )}
              <span className="toast-message">{item.message}</span>
              <button
                type="button"
                className="toast-close"
                aria-label="Đóng thông báo"
                onClick={() => dismiss(item.id)}
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export interface QuickFilterOption {
  key: string;
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}

export function QuickFilterBar({
  label: groupLabel,
  items,
}: {
  label: string;
  items: QuickFilterOption[];
}) {
  return (
    <div className="quick-filters" role="group" aria-label={groupLabel}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={item.active ? "quick-chip active" : "quick-chip"}
          aria-pressed={item.active}
          onClick={item.onClick}
        >
          <span>{item.label}</span>
          {item.count != null && (
            <span className="quick-chip-count" aria-hidden="true">
              {item.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function ProgressSummary({
  label: title,
  value,
  detail,
  hint,
  tone = "blue",
}: {
  label: string;
  value: number | null;
  detail?: string;
  hint?: string;
  tone?: "blue" | "emerald" | "amber" | "rose";
}) {
  const pct =
    value == null ? null : Math.max(0, Math.min(100, Number(value.toFixed(1))));
  return (
    <div className="progress-summary">
      <div className="progress-summary-head">
        <span className="progress-summary-label">{title}</span>
        <strong className="progress-summary-value">
          {detail || (pct == null ? "Chưa có dữ liệu" : `${pct}%`)}
        </strong>
      </div>
      <div
        className="progress-track"
        role={pct == null ? undefined : "progressbar"}
        aria-label={pct == null ? undefined : title}
        aria-valuemin={pct == null ? undefined : 0}
        aria-valuemax={pct == null ? undefined : 100}
        aria-valuenow={pct == null ? undefined : Math.round(pct)}
      >
        <span
          className={`progress-fill tone-${tone}`}
          style={{ width: `${pct ?? 0}%` }}
        />
      </div>
      {hint && <p className="progress-summary-hint">{hint}</p>}
    </div>
  );
}

const DialogCloseContext = createContext<(() => void) | null>(null);

export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  tone = "primary",
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "danger";
  busy?: boolean;
  onConfirm: () => void | Promise<unknown>;
  onCancel: () => void;
}) {
  return (
    <Dialog title={title} onClose={onCancel}>
      <div className="dialog-body">
        <p className="prose">{message}</p>
      </div>
      <div className="dialog-footer">
        <span />
        <div className="actions">
          <Button type="button" kind="ghost" disabled={busy} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            kind={tone}
            disabled={busy}
            onClick={() => {
              void onConfirm();
            }}
          >
            {busy ? <LoaderCircle size={16} className="spin" /> : null}
            {busy ? "Đang xử lý…" : confirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function Dialog({
  title,
  children,
  onClose,
  dirty = false,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  dirty?: boolean;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const close = useCallback(() => {
    if (dirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  }, [dirty, onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previous?.focus();
    };
  }, []);
  useEffect(() => {
    const before = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", before);
    return () => window.removeEventListener("beforeunload", before);
  }, [dirty]);
  return (
    <DialogCloseContext.Provider value={close}>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className={`dialog ${wide ? "wide" : ""}`}
        onCancel={(event) => {
          event.preventDefault();
          event.stopPropagation();
          close();
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (e.target === ref.current) close();
        }}
      >
        <div className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <Button kind="ghost" aria-label="Đóng hộp thoại" onClick={close}>
            <X size={19} />
          </Button>
        </div>
        {children}
      </dialog>
      {confirmDiscard && (
        <ConfirmDialog
          title="Bỏ thay đổi chưa lưu?"
          message="Bạn có thay đổi chưa lưu. Bỏ thay đổi và đóng?"
          confirmLabel="Bỏ thay đổi"
          cancelLabel="Tiếp tục chỉnh sửa"
          tone="danger"
          onCancel={() => setConfirmDiscard(false)}
          onConfirm={() => {
            setConfirmDiscard(false);
            onClose();
          }}
        />
      )}
    </DialogCloseContext.Provider>
  );
}

function DialogCancelButton({ disabled }: { disabled?: boolean }) {
  const close = useContext(DialogCloseContext);
  return (
    <Button
      type="button"
      kind="ghost"
      disabled={disabled}
      onClick={() => close?.()}
    >
      Hủy
    </Button>
  );
}

export interface FormField {
  name: string;
  label: string;
  type?:
    | "text"
    | "textarea"
    | "email"
    | "password"
    | "number"
    | "date"
    | "select"
    | "multiselect";
  options?: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  emptyMessage?: string;
  min?: number;
  max?: number;
}
export type Values = Record<string, string | string[]>;
export const enumOptions = (values: string[]) =>
  values.map((value) => ({ value, label: label(value) }));

function MultiSelectField({
  field,
  value,
  onChange,
}: {
  field: FormField;
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [filter, setFilter] = useState("");
  const options = field.options || [];
  const filtered = filter.trim()
    ? options.filter((o) =>
        o.label.toLowerCase().includes(filter.trim().toLowerCase()),
      )
    : options;
  const allVisibleSelected =
    filtered.length > 0 && filtered.every((o) => value.includes(o.value));
  const toggleAll = () => {
    if (allVisibleSelected) {
      const visible = new Set(filtered.map((o) => o.value));
      onChange(value.filter((v) => !visible.has(v)));
    } else {
      const next = new Set(value);
      filtered.forEach((o) => next.add(o.value));
      onChange(Array.from(next));
    }
  };
  const toggleOne = (optionValue: string) => {
    if (value.includes(optionValue))
      onChange(value.filter((v) => v !== optionValue));
    else onChange([...value, optionValue]);
  };
  return (
    <fieldset className="field multiselect-field">
      <legend>
        {field.label}
        {field.required ? " *" : ""}
      </legend>
      <div className="multiselect">
        {options.length > 0 && (
          <div className="multiselect-head">
            <span className="text-small muted">
              Đã chọn {value.length}/{options.length}
            </span>
            <div className="actions">
              <button
                type="button"
                className="multiselect-toggle-all"
                onClick={toggleAll}
              >
                {allVisibleSelected ? "Bỏ chọn" : "Chọn tất cả"}
              </button>
            </div>
            <input
              type="search"
              className="multiselect-search"
              aria-label={`Lọc ${field.label}`}
              placeholder="Lọc nhanh…"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
        )}
        {options.length === 0 ? (
          <p className="multiselect-empty">
            {field.emptyMessage || "Chưa có tùy chọn phù hợp."}
          </p>
        ) : filtered.length === 0 ? (
          <p className="multiselect-empty">Không tìm thấy mục phù hợp.</p>
        ) : (
          <div className="multiselect-list">
            {filtered.map((option) => (
              <label key={option.value} className="multiselect-option">
                <input
                  type="checkbox"
                  checked={value.includes(option.value)}
                  onChange={() => toggleOne(option.value)}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
      {field.hint && <small>{field.hint}</small>}
    </fieldset>
  );
}

export function FormDialog({
  title,
  fields,
  initial = {},
  onSubmit,
  onClose,
  submitLabel = "Lưu thay đổi",
  splitContent,
  successMessage,
  children,
}: {
  title: string;
  fields: FormField[];
  initial?: Values;
  onSubmit: (values: Values) => Promise<unknown>;
  onClose: () => void;
  submitLabel?: string;
  splitContent?: ReactNode;
  successMessage?: string;
  children?: ReactNode;
}) {
  const [values, setValues] = useState<Values>(initial);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const notify = useToast();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const formFields = (
    <>
      {children}
      <ErrorBox error={error} />
      <div className="form-grid">
        {fields.map((field) =>
          field.type === "multiselect" ? (
            <MultiSelectField
              key={field.name}
              field={field}
              value={
                Array.isArray(values[field.name])
                  ? (values[field.name] as string[])
                  : []
              }
              onChange={(next) =>
                setValues((v) => ({ ...v, [field.name]: next }))
              }
            />
          ) : (
            <Field
              key={field.name}
              label={`${field.label}${field.required ? " *" : ""}`}
              hint={field.hint}
            >
              {field.type === "textarea" ? (
                <textarea
                  required={field.required}
                  rows={4}
                  value={String(values[field.name] || "")}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [field.name]: e.target.value }))
                  }
                />
              ) : field.type === "select" ? (
                <>
                  <select
                    required={field.required}
                    value={String(values[field.name] || "")}
                    onChange={(e) =>
                      setValues((v) => ({ ...v, [field.name]: e.target.value }))
                    }
                  >
                    <option value="">Chọn…</option>
                    {field.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  {(!field.options || field.options.length === 0) &&
                    field.emptyMessage && (
                      <small className="warning-text">
                        {field.emptyMessage}
                      </small>
                    )}
                </>
              ) : (
                <input
                  type={field.type || "text"}
                  required={field.required}
                  min={field.min}
                  max={field.max}
                  autoComplete={
                    field.type === "password" ? "new-password" : undefined
                  }
                  value={String(values[field.name] || "")}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [field.name]: e.target.value }))
                  }
                />
              )}
            </Field>
          ),
        )}
      </div>
    </>
  );
  return (
    <Dialog
      title={title}
      onClose={onClose}
      dirty={dirty}
      wide={Boolean(splitContent)}
    >
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          if (busy) return;
          const missingMulti = fields.find(
            (f) =>
              f.type === "multiselect" &&
              f.required &&
              (!Array.isArray(values[f.name]) ||
                (values[f.name] as string[]).length === 0),
          );
          if (missingMulti) {
            setError(
              new Error(
                `Vui lòng chọn ít nhất một mục cho "${missingMulti.label}".`,
              ),
            );
            return;
          }
          setBusy(true);
          setError(null);
          try {
            await onSubmit(values);
            if (successMessage) notify(successMessage);
            onClose();
          } catch (e) {
            setError(e);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="dialog-body">
          {splitContent ? (
            <div className="dialog-split">
              <div className="dialog-split-ref">{splitContent}</div>
              <div className="dialog-split-form">{formFields}</div>
            </div>
          ) : (
            formFields
          )}
        </div>
        <div className="dialog-footer">
          <span className="muted text-small">* Thông tin bắt buộc</span>
          <div className="actions">
            <DialogCancelButton disabled={busy} />
            <Button kind="primary" type="submit" disabled={busy}>
              {busy ? (
                <LoaderCircle size={16} className="spin" />
              ) : (
                <Check size={16} />
              )}
              {busy ? "Đang lưu…" : submitLabel}
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
