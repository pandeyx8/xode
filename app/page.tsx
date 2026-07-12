import Image from "next/image";
import { Button } from "@/components/ui/button";
import UserButton from "@/modules/auth/components/user-button";

export default function Home() {

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-100">
      <h1>Home</h1>
      <Button>Click me</Button>
      <UserButton />
    </div>
  );
}
