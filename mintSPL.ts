import "dotenv/config";
import * as fs from "fs";
import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
  getAccount,
} from "@solana/spl-token";

function loadKeypair(): Keypair {
  if (process.env["PRIVATE_KEY"]) {
    return Keypair.fromSecretKey(
      Uint8Array.from(JSON.parse(process.env["PRIVATE_KEY"]))
    );
  }
  if (fs.existsSync("./wallet.json")) {
    return Keypair.fromSecretKey(
      Uint8Array.from(JSON.parse(fs.readFileSync("./wallet.json", "utf-8")))
    );
  }
  throw new Error(
    "Keypair bulunamadı. PRIVATE_KEY env değişkenini set et ya da wallet.json oluştur.\n" +
    "  solana-keygen new --outfile wallet.json"
  );
}

export async function mintSPLToken(): Promise<void> {
  const connection = new Connection("https://api.devnet.solana.com", "confirmed");
  const payer = loadKeypair();

  const balance = await connection.getBalance(payer.publicKey);
  if (balance < 0.1 * LAMPORTS_PER_SOL) {
    console.log("Bakiye düşük, airdrop deneniyor...");
    const sig = await connection.requestAirdrop(payer.publicKey, 2 * LAMPORTS_PER_SOL);
    await connection.confirmTransaction(sig, "confirmed");
  }

  // freeze authority yok — tokenları kimse donduramamalı
  const mint = await createMint(connection, payer, payer.publicKey, null, 6);

  const tokenAccount = await getOrCreateAssociatedTokenAccount(
    connection, payer, mint, payer.publicKey
  );

  // 1000 token (6 decimal → 1_000_000_000 raw)
  await mintTo(connection, payer, mint, tokenAccount.address, payer, 1_000_000_000n);

  const { amount } = await getAccount(connection, tokenAccount.address);
  console.log(`mint:    ${mint.toBase58()}`);
  console.log(`account: ${tokenAccount.address.toBase58()}`);
  console.log(`supply:  ${Number(amount) / 1e6} token`);
}
