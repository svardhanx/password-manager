import { createFileRoute } from "@tanstack/react-router";
import dayjs from "dayjs";

export const Route = createFileRoute("/api/manual/health-check")({
  server: {
    handlers: {
      GET: () => {
        return Response.json({
          success: true,
          health: "OK",
          timestamp: Date.now(),
          date: dayjs().format("DD-MM-YYYY"),
        });
      },
    },
  },
});
