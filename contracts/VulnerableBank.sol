// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract VulnerableBank {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 _amount) external {
        require(balances[msg.sender] >= _amount, "Not enough balance");

        // ❌ Interaction externe AVANT mise à jour de l'état
        msg.sender.call{value: _amount}("");

        // ❌ Désactivation de la protection overflow (volontaire)
        unchecked {
            balances[msg.sender] -= _amount;
        }
    }
}
