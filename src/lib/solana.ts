// Real Solana wallet support + devnet contribution records.
//
// DEVNET ONLY. Never mainnet in this phase. The memo sender is a
// devnet-only test keypair generated on the device and kept in
// localStorage. It holds devnet SOL from the faucet only, never real
// money. The secret key is never printed, never sent anywhere except
// to sign the memo transaction, and never committed (it lives only
// in the browser's localStorage, never in a file).
//
// A memo transaction is a public receipt, not a payment: it records
// that a member paid in a circle, on devnet, with a link anyone can
// check in the Solana Explorer. Money in circles is still demo.

import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  clusterApiUrl,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import type { Circle, Member } from "./circle";

export const DEVNET_RPC = clusterApiUrl("devnet");
export const MEMO_PROGRAM_ID = new PublicKey(
  "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr"
);

const SENDER_KEY = "ajo-devnet-sender-v1";
const RPC_TIMEOUT_MS = 25000;

let connection: Connection | null = null;

export function getConnection(): Connection {
  if (!connection) connection = new Connection(DEVNET_RPC, "confirmed");
  return connection;
}

export function explorerTxUrl(signature: string): string {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

/** Memo text for a contribution. Coin is part of the record. */
export function buildMemo(circle: Circle, member: Member, round?: number): string {
  const name = encodeURIComponent(member.name).slice(0, 40);
  return (
    `ajo:v1:circle=${circle.id}:round=${round ?? circle.currentRound}` +
    `:member=${name}:amount=${circle.amountCoin}:coin=${circle.saveCoin}`
  );
}

/** The devnet-only test keypair that signs memo transactions. */
export function getSenderKeypair(): Keypair {
  if (typeof window === "undefined") throw new Error("No browser storage.");
  try {
    const raw = window.localStorage.getItem(SENDER_KEY);
    if (raw) {
      const arr = JSON.parse(raw) as number[];
      if (Array.isArray(arr) && arr.length === 64) {
        return Keypair.fromSecretKey(Uint8Array.from(arr));
      }
    }
  } catch {
    // Corrupt entry. Fall through and generate a fresh one.
  }
  const kp = Keypair.generate();
  try {
    window.localStorage.setItem(
      SENDER_KEY,
      JSON.stringify(Array.from(kp.secretKey))
    );
  } catch {
    // Storage blocked. The keypair still works for this session.
  }
  return kp;
}

export function getSenderAddress(): string | null {
  try {
    return getSenderKeypair().publicKey.toBase58();
  } catch {
    return null;
  }
}

function withTimeout<T>(p: Promise<T>, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out.`)), RPC_TIMEOUT_MS)
    ),
  ]);
}

/** Make sure the memo sender can pay fees, with a devnet faucet airdrop. */
async function ensureFunds(conn: Connection, sender: Keypair): Promise<void> {
  const balance = await withTimeout(
    conn.getBalance(sender.publicKey),
    "Checking devnet balance"
  );
  if (balance >= 0.05 * LAMPORTS_PER_SOL) return;
  const sig = await withTimeout(
    conn.requestAirdrop(sender.publicKey, LAMPORTS_PER_SOL),
    "Devnet airdrop"
  );
  await withTimeout(
    conn.confirmTransaction(sig, "confirmed"),
    "Confirming airdrop"
  );
}

export type MemoResult = { signature: string; memo: string };

/**
 * Write one contribution record to Solana devnet as a memo.
 * Throws on any failure; the caller records the failure honestly
 * and never pretends the record exists.
 */
export async function sendContributionMemo(
  circle: Circle,
  member: Member,
  round?: number
): Promise<MemoResult> {
  const memo = buildMemo(circle, member, round);
  const conn = getConnection();
  const sender = getSenderKeypair();
  await ensureFunds(conn, sender);
  const tx = new Transaction().add(
    new TransactionInstruction({
      keys: [{ pubkey: sender.publicKey, isSigner: true, isWritable: false }],
      programId: MEMO_PROGRAM_ID,
      data: Buffer.from(memo, "utf-8"),
    })
  );
  tx.feePayer = sender.publicKey;
  const { blockhash } = await withTimeout(
    conn.getLatestBlockhash("confirmed"),
    "Getting devnet blockhash"
  );
  tx.recentBlockhash = blockhash;
  tx.sign(sender);
  const signature = await withTimeout(
    conn.sendRawTransaction(tx.serialize()),
    "Sending memo"
  );
  await withTimeout(
    conn.confirmTransaction(signature, "confirmed"),
    "Confirming memo"
  );
  return { signature, memo };
}

/** Short address for display, e.g. GCa6...mL5g. */
export function shortAddress(address: string): string {
  if (address.length <= 8) return address;
  return `${address.slice(0, 4)}...${address.slice(-4)}`;
}
