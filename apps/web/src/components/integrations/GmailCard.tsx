"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { GmailSVG } from "@/components/icons/gmail";
import { CheckCircle, Loader2 } from "lucide-react";

interface GmailStatus {
  connected: boolean;
  email?: string;
}

export function GmailCard({ sessionId }: { sessionId: string }) {
  const [status, setStatus] = useState<GmailStatus>({ connected: false });
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/auth/gmail/status?sessionId=${sessionId}`);
      const data = await res.json();
      setStatus(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  // Re-fetch when returning from OAuth2 redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("gmailConnected") === "true") {
      fetchStatus();
    }
  }, [fetchStatus]);

  const handleConnect = () => {
    if (!sessionId) return;
    setConnecting(true);
    window.location.href = `/api/auth/gmail?sessionId=${sessionId}`;
  };

  const handleDisconnect = async () => {
    if (!sessionId) return;
    setLoading(true);
    await fetch(`/api/auth/gmail/status?sessionId=${sessionId}`, {
      method: "DELETE",
    });
    setStatus({ connected: false });
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
      <div className="flex items-center gap-3">
        <GmailSVG width={32} height={32} />
        <div>
          <p className="font-medium text-sm">Gmail</p>
          {status.connected && status.email ? (
            <div className="flex items-center gap-1 text-xs text-green-600">
              <CheckCircle className="size-3" />
              <span>{status.email}</span>
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              Send and search emails via the agent
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <Loader2 className="size-4 animate-spin text-gray-400" />
      ) : status.connected ? (
        <Button variant="outline" size="sm" onClick={handleDisconnect}>
          Disconnect
        </Button>
      ) : (
        <Button
          size="sm"
          onClick={handleConnect}
          disabled={connecting || !sessionId}
        >
          {connecting ? (
            <>
              <Loader2 className="size-3 animate-spin" />
              Connecting...
            </>
          ) : (
            "Connect"
          )}
        </Button>
      )}
    </div>
  );
}
