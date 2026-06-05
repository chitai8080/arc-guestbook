import { useEffect, useRef, useState } from "react";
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
  const { switchChainAsync, isPending: isSwitchingChain } = useSwitchChain();
  const lastAutoSwitchAttemptRef = useRef<number | null>(null);
  const [networkHint, setNetworkHint] = useState("");
  const isCorrectChain = chainId === appChain.id;

  const post = usePostMessage();
  const logs = useGuestbookLogs();

  useEffect(() => {
    const trySwitch = async () => {
      if (!switchChainAsync) {
        return;
      }

      try {
        await switchChainAsync({ chainId: appChain.id });
        setNetworkHint("");
      } catch (error) {
        const details = String((error as { message?: string })?.message || error || "");

        if (details.includes("same RPC endpoint") && details.includes("0x13b2")) {
          setNetworkHint(
            "MetaMask already has Arc (5042) using this RPC URL. Remove that network or update its RPC, then reconnect so Arc Testnet (5042002) can be added."
          );
          return;
        }

        if (details.includes("Unrecognized chain ID") || details.includes("4902")) {
          setNetworkHint("Please approve Arc Testnet when MetaMask asks to add the network.");
          return;
        }

        setNetworkHint("Unable to switch network automatically. Please switch to Arc Testnet (5042002) manually.");
      }
    };

    if (!address || !chainId) {
      lastAutoSwitchAttemptRef.current = null;
      setNetworkHint("");
      return;
    }

    if (chainId === appChain.id) {
      lastAutoSwitchAttemptRef.current = null;
      setNetworkHint("");
      return;
    }

    if (!switchChainAsync || isSwitchingChain) {
      return;
    }

    // Avoid repeated auto-switch prompts for the same wrong chain.
    if (lastAutoSwitchAttemptRef.current === chainId) {
      return;
    }

    lastAutoSwitchAttemptRef.current = chainId;
    void trySwitch();
  }, [address, chainId, isSwitchingChain, switchChainAsync]);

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
        <WalletPanel networkHint={networkHint} />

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
