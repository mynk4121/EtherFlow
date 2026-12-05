// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @dev Test helper: a recipient that refuses incoming ETH.
contract RejectsEther {
    receive() external payable {
        revert("no thanks");
    }
}
