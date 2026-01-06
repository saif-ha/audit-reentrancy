import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("ReentrancyDeploy", (m) => {
  // Déployer la banque vulnérable
  const bank = m.contract("VulnerableBank");

  // Déployer l'attaquant avec l'adresse de la banque vulnérable
  const attacker = m.contract("Attacker", [bank], { id: "AttackerVulnerable" });

  // Déployer la banque sécurisée
  const secureBank = m.contract("SecureBank");

  // Déployer un attaquant pointant vers la banque sécurisée (pour tester)
  const secureAttacker = m.contract("Attacker", [secureBank], { id: "AttackerSecure" });

  return { bank, attacker, secureBank, secureAttacker };
});
