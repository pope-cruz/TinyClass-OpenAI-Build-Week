"use client";

import { WarningCircle } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { StudentActivity } from "@/components/student-activity";
import { decodeActivity } from "@/lib/share";
import type { Activity } from "@/lib/schemas";

export function SharedStudentPage() {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const hash = window.location.hash;
        const params = new URLSearchParams(
          hash.startsWith("#") ? hash.slice(1) : hash,
        );
        const payload = params.get("activity");
        if (!payload)
          throw new Error("This student link does not contain an activity.");
        setActivity(decodeActivity(payload));
      } catch {
        setError(
          "This activity link is invalid, incomplete, or no longer readable. Ask your teacher for a new link.",
        );
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <>
      <AppHeader mode="student" />{" "}
      <main className="shared-student-shell">
        {error ? (
          <section className="invalid-share" role="alert">
            <WarningCircle size={40} weight="fill" aria-hidden="true" />
            <h1>We could not open this activity.</h1>
            <p>{error}</p>
            <Link className="secondary-button" href="/">
              Return to TinyClass
            </Link>
          </section>
        ) : activity ? (
          <StudentActivity activity={activity} />
        ) : (
          <section className="loading-share" aria-live="polite">
            <p>Opening your activity...</p>
          </section>
        )}
      </main>
    </>
  );
}
