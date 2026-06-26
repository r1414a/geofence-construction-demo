import { createFileRoute } from "@tanstack/react-router";

export const Route =
  createFileRoute("/unauthorized")({
    component: UnauthorizedPage,
  });

function UnauthorizedPage() {
  return (
    <div className="p-10">
      <h1>403 Unauthorized</h1>
      <p>You do not have permission.</p>
    </div>
  );
}