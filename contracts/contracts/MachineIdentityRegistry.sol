// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MachineIdentityRegistry
 * @notice Registers devices, binds operator, handles ownership transfers.
 * @dev For use on peaq (EVM) or equivalent. Keep storage minimal.
 */
interface IMachineIdentityRegistry {
    struct Machine {
        address operator;
        string manufacturer;
        string model;
        string capabilities; // e.g. comma-separated or JSON hash
        uint256 installDate;
        uint8 status; // 0 = active, 1 = inactive, 2 = revoked
    }

    event MachineRegistered(bytes32 indexed machineId, address operator, string manufacturer, string model, uint256 installDate);
    event OwnershipTransferred(bytes32 indexed machineId, address previousOperator, address newOperator);
    event MachineRevoked(bytes32 indexed machineId);

    function register(
        bytes32 machineId,
        address operator,
        string calldata manufacturer,
        string calldata model,
        string calldata capabilities,
        uint256 installDate
    ) external;

    function transferOwnership(bytes32 machineId, address newOperator) external;

    function revoke(bytes32 machineId) external;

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
        );

    function isRegistered(bytes32 machineId) external view returns (bool);
}
