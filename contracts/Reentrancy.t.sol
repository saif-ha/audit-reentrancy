// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "./VulnerableBank.sol";
import "./Attacker.sol";

contract ReentrancyTest is Test {
    VulnerableBank bank;
    Attacker attacker;
    address attackerEOA = address(0xBEEF);

    function setUp() public {
        bank = new VulnerableBank();
        attacker = new Attacker(address(bank));

        // Mettre de l'ETH dans la banque
        vm.deal(address(this), 10 ether);
        bank.deposit{value: 5 ether}();

        // Donner de l'ETH à l'attaquant (EOA)
        vm.deal(attackerEOA, 1 ether);
    }

    function testReentrancyAttack() public {
        // Simuler l'appel depuis l'attaquant
        vm.prank(attackerEOA);

        attacker.attack{value: 1 ether}();

        // Vérifier que la banque est vidée
        assertEq(address(bank).balance, 0);
    }
}
