import { Suspense } from "react";
import MySpaceClient from "./MySpaceClient";

export const dynamic = "force-dynamic";

export default function MySpacePage() {
  return (
    <Suspense fallback={<div className="form-wrap"><div className="container"><p className="muted">Loading your space…</p></div></div>}>
      <MySpaceClient />
    </Suspense>
  );
}
