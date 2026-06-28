import { useState, useEffect } from "react";
import { fetchJson } from "./fetchHelper";

export interface Capabilities {
  treasury_read?: string;
  treasury_summary?: string;
  marketplace_read?: string;
  agent_dispatch?: string;
  withdrawal_authorize?: string;
  withdrawal_execute?: string;
  marketplace_write?: string;
  user_credit?: string;
  ledger_read?: string;
  agent_registry_read?: string;
  [key: string]: string | undefined;
}

export function useCapabilities() {
  const [capabilities, setCapabilities] = useState<Capabilities>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCaps = async () => {
      try {
        const data = await fetchJson<Capabilities>("/api/capabilities");
        if (data) {
          setCapabilities(data);
        }
      } catch (err) {
        console.error("Failed to fetch capabilities", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCaps();
  }, []);

  const isAvailable = (key: keyof Capabilities) => {
    return (
      capabilities[key] === "available" || capabilities[key] === "reachable"
    );
  };

  const isLocked = (key: keyof Capabilities) => {
    return capabilities[key] === "locked";
  };

  const isDisabled = (key: keyof Capabilities) => {
    return capabilities[key] === "disabled" || !capabilities[key];
  };

  return { capabilities, loading, isAvailable, isLocked, isDisabled };
}
