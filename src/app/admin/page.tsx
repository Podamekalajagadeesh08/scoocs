import { Suspense } from "react";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="form-wrap"><div className="container"><p className="muted">Loading…</p></div></div>}>
      <AdminClient />
    </Suspense>
  );
}
