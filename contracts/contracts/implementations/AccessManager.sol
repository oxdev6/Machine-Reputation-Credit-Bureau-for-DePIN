// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AccessManager
 * @notice Defines who can write (update scores, attest, register). Single owner sets writers/attesters.
 */
contract AccessManager {
    address public owner;
    mapping(address => bool) public writers;
    mapping(address => bool) public attesters;

    event OwnerTransferred(address indexed previousOwner, address indexed newOwner);
    event WriterSet(address indexed account, bool allowed);
    event AttesterSet(address indexed account, bool allowed);

    error NotOwner();
    error ZeroAddress();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setOwner(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        address previousOwner = owner;
        owner = newOwner;
        emit OwnerTransferred(previousOwner, newOwner);
    }

    function setWriter(address account, bool allowed) external onlyOwner {
        writers[account] = allowed;
        emit WriterSet(account, allowed);
    }

    function setAttester(address account, bool allowed) external onlyOwner {
        attesters[account] = allowed;
        emit AttesterSet(account, allowed);
    }

    function isWriter(address account) external view returns (bool) {
        return writers[account] || account == owner;
    }

    function isAttester(address account) external view returns (bool) {
        return attesters[account] || account == owner;
    }
}
