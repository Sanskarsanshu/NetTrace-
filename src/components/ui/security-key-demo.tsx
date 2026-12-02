import "react-isokit/styles.css";
import SecurityKey from "@/components/ui/security-key";

export default function SecurityKeyDemo() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f2f1ef] p-8 dark:bg-[#111113]">
      <div className="w-full max-w-md">
        <SecurityKey />
      </div>
    </div>
  );
}
