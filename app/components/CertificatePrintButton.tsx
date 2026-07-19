"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CertificatePrintButton() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Button
      onClick={handlePrint}
      variant="outline"
      size="sm"
      className="mt-2 h-9 border-amber-500/25 bg-amber-500/5 hover:bg-amber-500/10 text-amber-500 hover:text-amber-400 font-semibold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
    >
      <Printer className="w-3.5 h-3.5" />
      Print Certificate
    </Button>
  );
}
