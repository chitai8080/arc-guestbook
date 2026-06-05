import { useEffect, useRef } from "react";
import { useAccount, useSwitchChain } from "wagmi";
import { HistoryList } from "./components/HistoryList";
import { MessageForm } from "./components/MessageForm";
import { WalletPanel } from "./components/WalletPanel";
import { useGuestbookLogs } from "./hooks/useGuestbookLogs";
import { usePostMessage } from "./hooks/usePostMessage";
import { appChain } from "./lib/chain";
import { appEnv } from "./lib/env";
import "./App.css";

function App() {
  const { address, chainId } = useAccount();
  const { switchChain, isPending: isSwitchingChain } = useSwitchChain();
  const lastAutoSwitchAttemptRef = useRef<number | null>(null);
  const isCorrectChain = chainId === appChain.id;

  const post = usePostMessage();
  const logs = useGuestbookLogs();

  useEffect(() => {
    if (!address || !chainId) {
      lastAutoSwitchAttemptRef.current = null;
      return;
    }

    if (chainId === appChain.id) {
      lastAutoSwitchAttemptRef.current = null;
      return;
    }

    if (!switchChain || isSwitchingChain) {
      return;
    }

    // Avoid repeated auto-switch prompts for the same wrong chain.
    if (lastAutoSwitchAttemptRef.current === chainId) {
      return;
    }

    lastAutoSwitchAttemptRef.current = chainId;
    void switchChain({ chainId: appChain.id });
  }, [address, chainId, isSwitchingChain, switchChain]);

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Arc Network Demo</p>
        <h1>Decentralized Guestbook</h1>
        <p className="subtitle">
          Connect your wallet, post an on-chain message, and read everyone&apos;s notes from contract events.
        </p>
      </header>

      <section className="grid">
        <WalletPanel />

        <MessageForm
          connectedAddress={address}
          canSubmit={post.canPost && isCorrectChain}
          isPending={post.isPending}
          isConfirming={post.isConfirming}
          isSuccess={post.isSuccess}
          isError={post.isError}
          statusText={post.statusText}
          errorMessage={post.errorMessage}
          txHash={post.txHash}
          onSubmitMessage={(message) => post.postMessage(message)}
          onSubmitted={() => {
            setTimeout(() => {
              void logs.refresh();
            }, 1500);
          }}
        />

        <HistoryList
          entries={logs.entries}
          isLoading={logs.isLoading}
          error={logs.error}
          canRead={logs.canRead}
          onRefresh={() => void logs.refresh()}
        />
      </section>

      <footer className="footer-note">
        <p>Chain ID: {appEnv.chainId}</p>
        <p>RPC: {appEnv.rpcUrl}</p>
      </footer>
    </main>
  );
}

export default App;
