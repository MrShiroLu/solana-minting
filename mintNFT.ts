import "dotenv/config";
import * as fs from "fs";
import { Keypair } from "@solana/web3.js";
import {
  generateSigner,
  signerIdentity,
  createSignerFromKeypair,
} from "@metaplex-foundation/umi";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore, createV1, pluginAuthorityPair } from "@metaplex-foundation/mpl-core";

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

export async function mintNFT(): Promise<void> {
  const umi = createUmi("https://api.devnet.solana.com").use(mplCore());

  const web3Kp = loadKeypair();
  const umiKp = umi.eddsa.createKeypairFromSecretKey(web3Kp.secretKey);
  const owner = createSignerFromKeypair(umi, umiKp);
  umi.use(signerIdentity(owner));

  const balance = await umi.rpc.getBalance(owner.publicKey);
  if (balance.basisPoints < BigInt(50_000_000)) {
    console.log("Bakiye düşük, airdrop deneniyor...");
    await umi.rpc.airdrop(owner.publicKey, {
      basisPoints: BigInt(2_000_000_000),
      identifier: "SOL",
      decimals: 9,
    });
  }

  const asset = generateSigner(umi);

  // Attributes plugin'i: on-chain key-value çifti saklar.
  // Token Metadata'dan farklı olarak veriler harici URI yerine
  // doğrudan asset account'unda tutulur.
  const attributes = pluginAuthorityPair({
    type: "Attributes",
    data: {
      attributeList: [
        { key: "type",  value: "Warrior" },
        { key: "level", value: "1"       },
        { key: "power", value: "42"      },
        { key: "realm", value: "Devnet"  },
      ],
    },
  });

  const { signature } = await createV1(umi, {
    asset,
    name:    "Turbine Warrior #1",
    uri:     "https://arweave.net/turbine-warrior-metadata",
    plugins: [attributes],
  }).sendAndConfirm(umi);

  console.log(`asset: ${asset.publicKey}`);
  console.log(`owner: ${owner.publicKey}`);
  console.log(`sig:   ${Buffer.from(signature).toString("base64")}`);
  console.log(`https://explorer.solana.com/address/${asset.publicKey}?cluster=devnet`);
}
