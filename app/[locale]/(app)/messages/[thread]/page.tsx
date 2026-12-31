import { notFound } from "next/navigation";
import { MessagesPage } from "@/components/account/messages-page";
import { getAuthMode } from "@/lib/auth/auth-mode";
import { resolvePreviewThread } from "@/lib/listings/offer-thread";
import { uuidSchema } from "@/lib/validation/messaging";
import { Suspense } from "react";
import Loading from "../../loading";
async function ThreadContent({ params }: PageProps<"/[locale]/messages/[thread]">) {
  const { thread } = await params;
  // Sample / preview threads in every mode; real conversation ids (UUIDs) only with real sign-in.
  const real = getAuthMode() === "real" && uuidSchema.safeParse(thread).success;
  if (!real && !resolvePreviewThread(thread)) notFound();
  return <MessagesPage threadId={thread} />;
}
export default function Page(props: PageProps<"/[locale]/messages/[thread]">) {
  return (
    <Suspense fallback={<Loading />}>
      <ThreadContent {...props} />
    </Suspense>
  );
}
