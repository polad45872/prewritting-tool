import { Link } from "wouter";
import { Feather } from "lucide-react";
import { Button } from "@/components/literary-ui";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-6 max-w-md">
        <div className="flex justify-center text-muted-foreground/30 mb-8">
          <Feather className="w-24 h-24" strokeWidth={1} />
        </div>
        <h1 className="text-4xl font-serif font-bold text-foreground tracking-widest">
          墨迹未干
        </h1>
        <p className="text-lg text-muted-foreground font-serif tracking-widest">
          你寻找的页面似乎飘散在了风中。
        </p>
        <div className="pt-8">
          <Link href="/" className="inline-block">
            <Button variant="outline">
              返回首页
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
