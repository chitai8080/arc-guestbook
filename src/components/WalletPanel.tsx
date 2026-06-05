import { appChain } from "../lib/chain";
import { shortenAddress } from "../lib/format";
import { useAccount, useChainId, useConnect, useDisconnect } from "wagmi";

type WalletPanelProps = {
  networkHint?: string;
};

export function WalletPanel({ networkHint }: WalletPanelProps) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { connect, connectors, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  const wrongNetwork = isConnected && chainId !== appChain.id;

  return (
    <section className="card">
      <h2>Wallet</h2>
      {!isConnected ? (
        <button
          type="button"
          className="button primary"
          onClick={() => connect({ connector: connectors[0] })}
          disabled={isPending}
        >
          {isPending ? "Connecting..." : "Connect Wallet"}
        </button>
      ) : (
        <div className="wallet-info">
          <p>
            Connected: <strong>{shortenAddress(address || "")}</strong>
          </p>
          <p>
            Network: <strong>{chainId}</strong>
          </p>
          {wrongNetwork && (
            <p className="status error">Please switch your wallet to Arc Testnet.</p>
          )}
          {wrongNetwork && !!networkHint && <p className="status info">{networkHint}</p>}
          <button type="button" className="button ghost" onClick={() => disconnect()}>
            Disconnect
          </button>
        </div>
      )}
    </section>
  );
}
