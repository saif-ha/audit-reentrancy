import hre from "hardhat";
const { ethers } = hre;
import { readFile } from "fs/promises";

async function main() {
  const raw = await readFile(new URL("../ignition/deployments/chain-31337/deployed_addresses.json", import.meta.url), "utf8");
  const deployment = JSON.parse(raw);

  const vulnerableAddr = deployment["ReentrancyDeploy#VulnerableBank"];
  const attackerVAddr = deployment["ReentrancyDeploy#AttackerVulnerable"];
  const secureAddr = deployment["ReentrancyDeploy#SecureBank"];
  const attackerSAddr = deployment["ReentrancyDeploy#AttackerSecure"];

  const [deployer] = await ethers.getSigners();

  console.log("Using account:", deployer.address);

  const vuln = await ethers.getContractAt("VulnerableBank", vulnerableAddr);
  const atkV = await ethers.getContractAt("Attacker", attackerVAddr);
  const secure = await ethers.getContractAt("SecureBank", secureAddr);
  const atkS = await ethers.getContractAt("Attacker", attackerSAddr);

  const format = (bn) => ethers.utils.formatEther(bn) + " ETH";

  console.log("Initial balances:");
  console.log("VulnerableBank:", format(await ethers.provider.getBalance(vulnerableAddr)));
  console.log("SecureBank    :", format(await ethers.provider.getBalance(secureAddr)));

  // Deposit 1 ETH into each bank (from deployer)
  console.log("\nDepositing 1 ETH into each bank...");
  await deployer.sendTransaction({ to: vulnerableAddr, value: ethers.utils.parseEther("1") });
  await deployer.sendTransaction({ to: secureAddr, value: ethers.utils.parseEther("1") });

  console.log("Balances after deposit:");
  console.log("VulnerableBank:", format(await ethers.provider.getBalance(vulnerableAddr)));
  console.log("SecureBank    :", format(await ethers.provider.getBalance(secureAddr)));

  // Launch attack on vulnerable
  console.log("\nLaunching attack on VulnerableBank via attacker...");
  await atkV.connect(deployer).attack({ value: ethers.utils.parseEther("1") });
  console.log("After attack on vulnerable:");
  console.log("VulnerableBank:", format(await ethers.provider.getBalance(vulnerableAddr)));

  // Launch attack on secure
  console.log("\nLaunching attack on SecureBank via attacker (should fail to drain)...");
  try {
    const tx = await atkS.connect(deployer).attack({ value: ethers.utils.parseEther("1") });
    await tx.wait();
    console.log("Attack tx confirmed (secure attacker executed)");
  } catch (e) {
    console.log("Attack on secure bank failed as expected:", e.message.split('\n')[0]);
  }

  console.log("Final balances:");
  console.log("VulnerableBank:", format(await ethers.provider.getBalance(vulnerableAddr)));
  console.log("SecureBank    :", format(await ethers.provider.getBalance(secureAddr)));
}

main().catch((e) => { console.error(e); process.exit(1); });