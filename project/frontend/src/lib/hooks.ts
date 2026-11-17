import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, Page, queryString } from "./api";
import { useProject } from "./session";
export function useResource<T>(
  resource: string,
  params: Record<string, string | number | undefined> = {},
) {
  const project = useProject();
  const path = `/projects/${project.id}/${resource}${queryString(params)}`;
  return useQuery({
    queryKey: ["project", project.id, resource, params],
    queryFn: () => api<Page<T>>(path),
  });
}
export function useDetail<T>(resource: string, id?: string) {
  const project = useProject();
  return useQuery({
    queryKey: ["project", project.id, resource, id],
    queryFn: () => api<T>(`/projects/${project.id}/${resource}/${id}`),
    enabled: Boolean(id),
  });
}
export async function fetchAllPages<T>(path: string): Promise<Page<T>> {
  let page = 1;
  const all: T[] = [];
  let total = 0;
  do {
    const result = await api<Page<T>>(
      `${path}${path.includes("?") ? "&" : "?"}page=${page}&pageSize=100`,
    );
    all.push(...result.items);
    total = result.total;
    if (result.items.length === 0) break;
    page += 1;
  } while (all.length < total);
  return { items: all, total, page: 1, pageSize: Math.max(all.length, 1) };
}
export function useOptions<T>(resource: string) {
  const project = useProject();
  return useQuery({
    queryKey: ["project", project.id, resource, "options"],
    queryFn: () => fetchAllPages<T>(`/projects/${project.id}/${resource}`),
  });
}
export function useAction<T>(
  action: (data: T) => Promise<unknown>,
  onSuccess?: () => void,
) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async () => {
      await client.invalidateQueries();
      onSuccess?.();
    },
  });
}
