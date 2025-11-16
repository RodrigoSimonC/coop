"use client";

import { Suspense } from "react";

function GlobalClientEffectsContent() {
  // Global client-side effects can be added here
  return null;
}

export default function GlobalClientEffects() {
  return (
    <Suspense fallback={null}>
      <GlobalClientEffectsContent />
    </Suspense>
  );
}

