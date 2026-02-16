// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title ReputationState
 * @notice Stores latest score and metadata for public verification.
 * @dev Only authorized updater (oracle/backend) can write. Computation off-chain.
 */
interface IReputationState {
    // riskCategory: 0 = Low, 1 = Medium, 2 = High, 3 = VeryHigh
    struct ScoreRecord {
        uint8 reliabilityScore;   // 0-100
        uint8 riskCategory;
        uint256 lastUpdate;
        bytes32 scoreHash;
        string algorithmVersion;
    }

    event ScoreUpdated(bytes32 indexed machineId, uint8 reliabilityScore, uint8 riskCategory, bytes32 scoreHash, string algorithmVersion);

    function updateScore(
        bytes32 machineId,
        uint8 reliabilityScore,
        uint8 riskCategory,
        bytes32 scoreHash,
        string calldata algorithmVersion
    ) external;

    function getScore(bytes32 machineId)
        external
        view
        returns (
            uint8 reliabilityScore,
            uint8 riskCategory,
            uint256 lastUpdate,
            bytes32 scoreHash,
            string memory algorithmVersion
        );

    function hasScore(bytes32 machineId) external view returns (bool);
}
