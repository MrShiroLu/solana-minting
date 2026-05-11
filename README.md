# Turbine Week 2 — Assignment 2

Solana devnet üzerinde SPL token mint etme ve MPL Core ile NFT oluşturma.

## Proje Yapısı

```
.
├── mintSPL.ts     # @solana/spl-token kullanarak SPL token mint eder
├── mintNFT.ts     # @metaplex-foundation/mpl-core ile NFT mint eder (Attributes plugin)
├── index.ts       # Giriş noktası — spl / nft argümanlarına göre yönlendirir
├── .env           # PRIVATE_KEY ortam değişkeni (wallet.json da desteklenir)
├── package.json
└── tsconfig.json
```

---

## Kurulum

```bash
npm install
```

**Cüzdan ayarı** — aşağıdakilerden birini yap:

| Yöntem | Nasıl |
|---|---|
| `.env` dosyası | `PRIVATE_KEY=[1,2,3,...]` satırını ekle |
| `wallet.json` | `solana-keygen new --outfile ./wallet.json` ile oluştur |
| CLI varsayılanı | Script otomatik olarak `~/.config/solana/` içindeki keypair'e bakar |

Devnet SOL için: **https://faucet.solana.com**

---

## Çalıştırma

```bash
# Sadece SPL Token mint et
npm run spl

# Sadece NFT mint et
npm run nft

# Her ikisini sırayla çalıştır
npm start
```

---

## Task 1 — SPL Token Mint

**Kullanılan kütüphane:** `@solana/spl-token`

**Mint edildi:**
- Mint Adresi: [`DT7xTDaC5U1RL8i4f2C9xYYkdThjcGXVasg99dtVuqpW`](https://explorer.solana.com/address/DT7xTDaC5U1RL8i4f2C9xYYkdThjcGXVasg99dtVuqpW?cluster=devnet)
- Token Account: `GHFeW7TzZpXUvzFiAA5jvASByMHzbN9vnvpYAYi9fCmX`
- Supply: **1000 token** (6 decimal)

**Tasarım kararları:**

- `freezeAuthority = null` → Kimse tokenları donduramamalı; merkezi kontrol mekanizması yok.
- `decimals = 6` → USDC ile aynı hassasiyet; küçük miktarlar anlamlı şekilde ifade edilebilir.
- `mintAuthority = payer` → Sadece cüzdan sahibi yeni token basabilir.

**Akış:**

```
1. Keypair yükle (.env veya wallet.json)
2. Bakiyeyi kontrol et
3. createMint() → Mint account aç
4. getOrCreateAssociatedTokenAccount() → ATA oluştur/al
5. mintTo() → 1_000_000_000 ham birim (= 1000 token) mint et
6. getAccount() → Bakiyeyi doğrula
```

---

## Task 2 — NFT Mint with MPL Core

**Kullanılan kütüphane:** `@metaplex-foundation/mpl-core`

**Mint edildi:**
- Asset Adresi: [`C1TakxgX7ui69cGpzKx1rMjU2eKFygSEb3MGb9oEF1tC`](https://explorer.solana.com/address/C1TakxgX7ui69cGpzKx1rMjU2eKFygSEb3MGb9oEF1tC?cluster=devnet)
- Owner: `9ddEUKvHDdfpM5ijAa7KJ1xzGPX5PPMmsdenSDfVrxSN`

**MPL Core neden eskisinden farklı?**

Token Metadata standardının aksine MPL Core, tüm veriyi (metadata, edition, plugin'ler) **tek bir account**'ta saklar. Bu hem daha ucuz hem de daha hızlıdır; ayrı `Metadata` veya `Edition` account'ı açılmaz.

**Kullanılan Plugin: `Attributes`**

Attributes plugin'i, NFT'ye **on-chain key-value çifti** eklemenizi sağlar. Veriler zincirde doğrudan saklandığı için harici bir metadata URI'ye bağımlı kalmadan okunabilir — oyun item'larının seviye, güç gibi değişen özelliklerini takip etmek için birebir.

| Key | Value |
|-----|-------|
| `type` | `Warrior` |
| `level` | `1` |
| `power` | `42` |
| `realm` | `Devnet` |

**Akış:**

```
1. UMI oluştur, mplCore() plugin'ini yükle
2. Keypair'i web3.js → UMI formatına çevir
3. Bakiyeyi kontrol et
4. generateSigner() → Asset keypair oluştur
5. pluginAuthorityPair() → Attributes plugin'i tanımla
6. createV1() → NFT'yi on-chain yaz
7. sendAndConfirm() → İşlemi devnet'e gönder
```

---

## Bağımlılıklar

```json
{
  "@solana/web3.js": "^1.98.4",
  "@solana/spl-token": "^0.4.14",
  "@metaplex-foundation/mpl-core": "^1.10.0",
  "@metaplex-foundation/umi": "^1.5.1",
  "@metaplex-foundation/umi-bundle-defaults": "^1.5.1",
  "dotenv": "^17.4.2"
}
```
