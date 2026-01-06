import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type AnalyzeRequest, type AnalyzeResponse } from "@shared/routes";

// Hook to submit a report for analysis
export function useAnalyzeReport() {
  return useMutation({
    mutationFn: async (data: AnalyzeRequest) => {
      // Validate input before sending using Zod
      const validated = api.reports.analyze.input.parse(data);
      
      const res = await fetch(api.reports.analyze.path, {
        method: api.reports.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        // Try to parse structured error
        try {
          const errorData = await res.json();
          // Map to validation schema if possible, or generic error
          if (res.status === 400) {
            const parsedError = api.reports.analyze.responses[400].parse(errorData);
            throw new Error(parsedError.message);
          }
        } catch (e) {
          // Fallback if JSON parse fails or other error
          if (e instanceof Error) throw e;
        }
        throw new Error("Failed to analyze report");
      }

      // Validate response
      const result = await res.json();
      return api.reports.analyze.responses[200].parse(result);
    },
  });
}

// Hook to fetch past reports (History)
export function useReports() {
  return useQuery({
    queryKey: [api.reports.list.path],
    queryFn: async () => {
      const res = await fetch(api.reports.list.path);
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.reports.list.responses[200].parse(await res.json());
    },
  });
}
