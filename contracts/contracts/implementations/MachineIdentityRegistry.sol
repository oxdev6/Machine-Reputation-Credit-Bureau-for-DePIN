// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../MachineIdentityRegistry.sol";

/**
 * @title MachineIdentityRegistry
 * @notice Registers devices, binds operator, handles ownership transfers. Only owner can register/revoke.
 */
contract MachineIdentityRegistry is IMachineIdentityRegistry {
    address public owner;
    mapping(bytes32 => Machine) private _machines;

    error NotOwner();
    error NotOperator();
    error AlreadyRegistered();
    error NotRegistered();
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
        owner = newOwner;
    }

    function register(
        bytes32 machineId,
        address operator,
        string calldata manufacturer,
        string calldata model,
        string calldata capabilities,
        uint256 installDate
    ) external onlyOwner {
        if (operator == address(0)) revert ZeroAddress();
        if (_machines[machineId].installDate != 0) revert AlreadyRegistered();
        _machines[machineId] = Machine({
            operator: operator,
            manufacturer: manufacturer,
            model: model,
            capabilities: capabilities,
            installDate: installDate,
            status: 0
        });
        emit MachineRegistered(machineId, operator, manufacturer, model, installDate);
    }

    function transferOwnership(bytes32 machineId, address newOperator) external {
        Machine storage m = _machines[machineId];
        if (m.installDate == 0) revert NotRegistered();
        if (msg.sender != m.operator) revert NotOperator();
        if (newOperator == address(0)) revert ZeroAddress();
        address previousOperator = m.operator;
        m.operator = newOperator;
        emit OwnershipTransferred(machineId, previousOperator, newOperator);
    }

    function revoke(bytes32 machineId) external onlyOwner {
        if (_machines[machineId].installDate == 0) revert NotRegistered();
        _machines[machineId].status = 2;
        emit MachineRevoked(machineId);
    }

    function getMachine(bytes32 machineId)
        external
        view
        returns (
            address operator,
            string memory manufacturer,
            string memory model,
            string memory capabilities,
            uint256 installDate,
            uint8 status
        )
    {
        Machine storage m = _machines[machineId];
        if (m.installDate == 0) revert NotRegistered();
        return (m.operator, m.manufacturer, m.model, m.capabilities, m.installDate, m.status);
    }

    function isRegistered(bytes32 machineId) external view returns (bool) {
        return _machines[machineId].installDate != 0;
    }
}
