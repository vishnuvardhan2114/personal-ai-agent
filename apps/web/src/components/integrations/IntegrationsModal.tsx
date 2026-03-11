"use client";

import { useState, useEffect } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "@/components/ui/button";
import { Puzzle, X } from "lucide-react";
import { GmailCard } from "./GmailCard";
import { getSessionId } from "@/lib/session";

export function IntegrationsModal() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState("");

  useEffect(() => {
    setSessionId(getSessionId());
  }, []);

  // Handle redirect back from Gmail OAuth2
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("gmailConnected") === "true") {
      setOpen(true);
      // Remove the query param without reloading
      const url = new URL(window.location.href);
      url.searchParams.delete("gmailConnected");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 text-sm">
          <Puzzle className="size-4" />
          Integrations
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-xl w-full max-w-lg p-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Dialog.Title className="text-lg font-semibold">
                Integrations
              </Dialog.Title>
              <Dialog.Description className="text-sm text-gray-500 mt-0.5">
                Connect your accounts to enable agent capabilities.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" className="size-8">
                <X className="size-4" />
              </Button>
            </Dialog.Close>
          </div>

          <div className="flex flex-col gap-3">
            <GmailCard sessionId={sessionId} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
