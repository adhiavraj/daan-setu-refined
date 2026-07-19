import Hero from "./components/Hero";
import NGOList from "./components/NGOList";
import { getNgos } from "@/lib/db";

// Make this route dynamic so it fetches the latest list from MongoDB
export const dynamic = "force-dynamic";

export default async function Home() {
  const ngos = await getNgos();

  return (
    <div className="flex flex-col min-h-screen bg-[#07080a]">
      <Hero />
      <NGOList ngos={ngos} />
    </div>
  );
}
