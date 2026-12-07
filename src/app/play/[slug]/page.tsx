import GamePlayer from "@/components/GamePlayer";
import { GuestGate } from "@/components/PlayerViews";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function PlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getCurrentUser();
  if (!user) return <GuestGate slug={slug} />;
  return <GamePlayer slug={slug} />;
}
