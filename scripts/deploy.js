import hre from "hardhat";

async function main() {
  console.log("🚀 Déploiement des contrats (Hardhat v3 + viem)");

  // 1️⃣ Récupérer le client wallet
  const [deployer] = await hre.viem.getWalletClients();

  console.log("👤 Déployeur :", deployer.account.address);

  // 2️⃣ Déployer VulnerableBank
  const bank = await hre.viem.deployContract(
    "VulnerableBank",
    [],
    { walletClient: deployer }
  );

  console.log("✅ VulnerableBank déployé à :", bank.address);

  // 3️⃣ Déployer Attacker
  const attacker = await hre.viem.deployContract(
    "Attacker",
    [bank.address],
    { walletClient: deployer }
  );

  console.log("✅ Attacker déployé à :", attacker.address);

  console.log("🎯 Déploiement terminé");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
