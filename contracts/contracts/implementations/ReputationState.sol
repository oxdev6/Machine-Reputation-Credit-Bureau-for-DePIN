// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "../ReputationState.sol";
import "./AccessManager.sol";

/**
 * @title ReputationState
 * @notice Stores latest score and metadata. Only writers (set in AccessManager) can update.
 */
contract ReputationState is IReputationState {
    AccessManager public accessManager;
    mapping(bytes32 => ScoreRecord) private _scores;

    error NotWriter();
    error ScoreOutOfRange();
    error RiskCategoryOutOfRange();

    modifier onlyWriter() {
        if (!accessManager.isWriter(msg.sender)) revert NotWriter();
        _;
    }

    constructor(address _accessManager) {
        accessManager = AccessManager(payable(_accessManager));
    }

    function updateScore(
        bytes32 machineId,
        uint8 reliabilityScore,
        uint8 riskCategory,
        bytes32 scoreHash,
        string calldata algorithmVersion
    ) external onlyWriter {
        if (reliabilityScore > 100) revert ScoreOutOfRange();
        if (riskCategory > 3) revert RiskCategoryOutOfRange();
        _scores[machineId] = ScoreRecord({
            reliabilityScore: reliabilityScore,
            riskCategory: riskCategory,
            lastUpdate: block.timestamp,
            scoreHash: scoreHash,
            algorithmVersion: algorithmVersion
        });
        emit ScoreUpdated(machineId, reliabilityScore, riskCategory, scoreHash, algorithmVersion);
    }

    function getScore(bytes32 machineId)
        external
        view
        returns (
            uint8 reliabilityScore,
            uint8 riskCategory,
            uint256 lastUpdate,
            bytes32 scoreHash,
            string memory algorithmVersion
        )
    {
        ScoreRecord storage s = _scores[machineId];
        return (s.reliabilityScore, s.riskCategory, s.lastUpdate, s.scoreHash, s.algorithmVersion);
    }

    function hasScore(bytes32 machineId) external view returns (bool) {
        return _scores[machineId].lastUpdate != 0;
    }
}
