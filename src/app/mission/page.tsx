import { permanentRedirect } from "next/navigation";

// The mission now lives on the About page. Old links still work.
export default function MissionPage() {
  permanentRedirect("/about");
}
