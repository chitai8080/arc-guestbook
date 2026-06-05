import { useCallback, useEffect, useMemo, useState } from "react";
import type { GetLogsReturnType } from "viem";
import { usePublicClient } from "wagmi";
import { appEnv, hasContractAddress } from "../lib/env";
import { guestbookAddress, messagePostedEvent } from "../lib/contract";
import type { GuestbookEntry } from "../types/guestbook";

export function useGuestbookLogs() {
  const publicClient = usePublicClient();
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const fetchLogs = useCallback(async () => {
    if (!publicClient || !hasContractAddress) {
      setEntries([]);
      return;
    }

    try {
      setIsLoading(true);
      setError("");

      const CHUNK_SIZE = 9_999n;
      const latestBlock = await publicClient.getBlockNumber();
      const startBlock =
        appEnv.contractDeployBlock > 0n ? appEnv.contractDeployBlock : latestBlock - CHUNK_SIZE;

      type LogItem = GetLogsReturnType<typeof messagePostedEvent>[number];
      const logs: LogItem[] = [];
      for (let from = startBlock; from <= latestBlock; from += CHUNK_SIZE + 1n) {
        const to = from + CHUNK_SIZE > latestBlock ? latestBlock : from + CHUNK_SIZE;
        const chunk = await publicClient.getLogs({
          address: guestbookAddress,
          event: messagePostedEvent,
          fromBlock: from,
          toBlock: to,
        });
        logs.push(...chunk);
      }

      const mapped: GuestbookEntry[] = logs
        .map((log) => ({
          blockNumber: log.blockNumber ?? 0n,
          txHash: log.transactionHash ?? "",
          user: log.args.user ?? "",
          message: log.args.message ?? "",
          timestamp: log.args.timestamp ?? 0n,
        }))
        .filter((item) => item.txHash && item.user && item.message)
        .sort((a, b) => Number(b.blockNumber - a.blockNumber));

      setEntries(mapped);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch logs.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [publicClient]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  return useMemo(
    () => ({
      entries,
      isLoading,
      error,
      refresh: fetchLogs,
      canRead: hasContractAddress,
    }),
    [entries, isLoading, error, fetchLogs],
  );
}
