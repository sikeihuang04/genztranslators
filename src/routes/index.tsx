import { createFileRoute } from "@tanstack/react-router";
import { TwinApp } from "@/components/twin-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <TwinApp />;
}
