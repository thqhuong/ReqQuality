import { useState } from "react";
import { Download } from "lucide-react";
import { api, queryString } from "../lib/api";
import { useProject } from "../lib/session";
import { Button, ErrorBox, useToastState } from "./ui";

export function ExportButton({
  resource,
  filters = {},
}: {
  resource: "requirements" | "defects" | "traceability";
  filters?: Record<string, string | undefined>;
}) {
  const project = useProject();
  const { notify, mounted } = useToastState();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  return (
    <div className="export-action">
      <Button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError(null);
          try {
            const csv = await api<string>(
              `/projects/${project.id}/export${queryString({ ...filters, format: "csv", resource })}`,
            );
            const url = URL.createObjectURL(
              new Blob([csv], { type: "text/csv;charset=utf-8" }),
            );
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `${project.key}-${resource}.csv`;
            anchor.click();
            URL.revokeObjectURL(url);
            notify("Đã xuất báo cáo CSV.");
          } catch (cause) {
            if (mounted) {
              notify(
                cause instanceof Error ? cause.message : String(cause),
                "error",
              );
            } else {
              setError(cause);
            }
          } finally {
            setBusy(false);
          }
        }}
      >
        <Download size={15} />
        {busy ? "Đang xuất…" : "Xuất CSV"}
      </Button>
      {!mounted && <ErrorBox error={error} />}
    </div>
  );
}
